// Cloudflare Worker API (D1 + Promo Multi-User + HMAC Token Auth) + Static Assets Handler

const ADMIN_EMAIL = 'ffebriyansyah1@gmail.com';

// Per-isolate fast rate-limit cache (avoids touching D1 during repeated brute-force bursts)
const memAttempts = new Map();
let authTableEnsured = false;

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
};

function withSecurityHeaders(response, extraHeaders = {}) {
  const headers = new Headers(response.headers);
  Object.entries(SECURITY_HEADERS).forEach(([k, v]) => headers.set(k, v));
  Object.entries(extraHeaders).forEach(([k, v]) => headers.set(k, v));
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function isBlockedAssetPath(pathname = '') {
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return true;
  }
  if (decoded.includes('..') || decoded.includes('\\') || decoded.includes('\0')) {
    return true;
  }
  // Block dotfiles & folders (.git, .env, .github, .vscode, .DS_Store, .gitkeep, etc.)
  if (/\/\.[^/]+/i.test(decoded)) {
    return true;
  }
  // Block internal directories & config files
  if (/^\/(src|scripts|worker|node_modules)(\/|$)/i.test(decoded)) {
    return true;
  }
  if (
    /^\/(wrangler\.(jsonc?|toml)|package(-lock)?\.json|schema\.sql|vite\.config\.[jt]s|README\.md)$/i.test(
      decoded
    )
  ) {
    return true;
  }
  // Block source maps, SQL/env dumps, and uncompiled source files
  if (/\.(map|sql|env|bak|old|orig|swp|log|jsx|tsx?|mjs|cjs|py|sh|php|aspx?)$/i.test(decoded)) {
    return true;
  }
  return false;
}

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'X-Robots-Tag': 'noindex, nofollow',
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

function randomInt(min, max) {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return min + (buf[0] % (max - min + 1));
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getClientIp(request) {
  return (
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

function computeRandomLockSeconds(failCount) {
  if (failCount <= 1) return randomInt(5, 12);
  if (failCount === 2) return randomInt(12, 28);
  if (failCount === 3) return randomInt(30, 75);
  return randomInt(90, 240);
}

async function ensureAuthAttemptsTable(db) {
  if (authTableEnsured) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS auth_attempts (
        bucket_key TEXT PRIMARY KEY,
        fail_count INTEGER NOT NULL DEFAULT 0,
        locked_until INTEGER NOT NULL DEFAULT 0,
        updated_at INTEGER NOT NULL DEFAULT 0
      )`
    )
    .run();
  authTableEnsured = true;
}

async function checkRateLimit(db, bucketKey) {
  const now = Date.now();
  const mem = memAttempts.get(bucketKey);
  if (mem && mem.lockedUntil > now) {
    const retryAfterSeconds = Math.max(1, Math.ceil((mem.lockedUntil - now) / 1000));
    return { blocked: true, retryAfterSeconds, lockedUntil: mem.lockedUntil, failCount: mem.failCount };
  }

  try {
    const row = await db
      .prepare('SELECT fail_count, locked_until FROM auth_attempts WHERE bucket_key = ?')
      .bind(bucketKey)
      .first();
    if (!row) return { blocked: false, failCount: 0 };
    memAttempts.set(bucketKey, { failCount: row.fail_count, lockedUntil: row.locked_until });
    if (row.locked_until > now) {
      const retryAfterSeconds = Math.max(1, Math.ceil((row.locked_until - now) / 1000));
      return { blocked: true, retryAfterSeconds, lockedUntil: row.locked_until, failCount: row.fail_count };
    }
    return { blocked: false, failCount: row.fail_count };
  } catch {
    await ensureAuthAttemptsTable(db);
    return { blocked: false, failCount: 0 };
  }
}

async function recordAuthFailure(db, bucketKey, prevFailCount = 0) {
  const now = Date.now();
  const nextFails = (prevFailCount || 0) + 1;
  const cooldownSec = computeRandomLockSeconds(nextFails);
  const lockedUntil = now + cooldownSec * 1000;
  memAttempts.set(bucketKey, { failCount: nextFails, lockedUntil });

  try {
    await db
      .prepare(
        `INSERT INTO auth_attempts (bucket_key, fail_count, locked_until, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(bucket_key) DO UPDATE SET
           fail_count = excluded.fail_count,
           locked_until = excluded.locked_until,
           updated_at = excluded.updated_at`
      )
      .bind(bucketKey, nextFails, lockedUntil, now)
      .run();
  } catch {
    await ensureAuthAttemptsTable(db);
    await db
      .prepare(
        `INSERT INTO auth_attempts (bucket_key, fail_count, locked_until, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(bucket_key) DO UPDATE SET
           fail_count = excluded.fail_count,
           locked_until = excluded.locked_until,
           updated_at = excluded.updated_at`
      )
      .bind(bucketKey, nextFails, lockedUntil, now)
      .run();
  }

  // Random server-side response delay to defeat automated scripts & timing attacks
  await sleep(randomInt(700, 1800));
  return { retryAfterSeconds: cooldownSec, lockedUntil, failCount: nextFails };
}

async function clearAuthFailures(db, bucketKey, hadFailures) {
  memAttempts.delete(bucketKey);
  if (!hadFailures) return;
  try {
    await db.prepare('DELETE FROM auth_attempts WHERE bucket_key = ?').bind(bucketKey).run();
  } catch {
    // Ignore if table doesn't exist
  }
}

async function timingSafeStringEqual(a = '', b = '') {
  const enc = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(String(a))),
    crypto.subtle.digest('SHA-256', enc.encode(String(b))),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i += 1) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

function normalizePhone(phone = '') {
  return String(phone).replace(/[^0-9]/g, '');
}

function generateLicenseKey(prefix = 'BS') {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part = (len) => {
    const buf = new Uint32Array(len);
    crypto.getRandomValues(buf);
    return Array.from(buf, (n) => chars[n % chars.length]).join('');
  };
  return `${prefix}-${part(4)}-${part(4)}`;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

async function signHmac(payloadObj, secret) {
  const payload = btoa(JSON.stringify(payloadObj));
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  const sig = btoa(String.fromCharCode(...new Uint8Array(sigBuf)));
  return `${payload}.${sig}`;
}

async function verifyHmac(token, secret) {
  try {
    const [payload, sig] = String(token || '').split('.');
    if (!payload || !sig) return null;
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const sigBytes = Uint8Array.from(atob(sig), (c) => c.charCodeAt(0));
    const ok = await crypto.subtle.verify('HMAC', key, sigBytes, new TextEncoder().encode(payload));
    if (!ok) return null;
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

function getAdminPassword(env) {
  return String(env?.ADMIN_PASSWORD || '');
}

function getTokenSecret(env) {
  return String(env?.TOKEN_SECRET || env?.ADMIN_PASSWORD || '');
}

async function isAdminAuthorized(request, env) {
  const secret = getTokenSecret(env);
  if (!secret) return false;
  const token = request.headers.get('X-Admin-Token') || '';
  const data = await verifyHmac(token, secret);
  return Boolean(data && data.role === 'admin' && data.exp > Date.now());
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (!url.pathname.startsWith('/api/')) {
      if (isBlockedAssetPath(url.pathname)) {
        return new Response('Not Found', {
          status: 404,
          headers: {
            ...SECURITY_HEADERS,
            'Cache-Control': 'no-store',
            'X-Robots-Tag': 'noindex, nofollow',
          },
        });
      }
      const assetRes = await env.ASSETS.fetch(request);
      const seoHeaders = {};
      if (url.pathname === '/robots.txt') {
        seoHeaders['Content-Type'] = 'text/plain; charset=utf-8';
        seoHeaders['Cache-Control'] = 'public, max-age=3600';
      } else if (url.pathname === '/sitemap.xml') {
        seoHeaders['Content-Type'] = 'application/xml; charset=utf-8';
        seoHeaders['Cache-Control'] = 'public, max-age=3600';
      } else if (url.pathname.startsWith('/assets/')) {
        seoHeaders['Cache-Control'] = 'public, max-age=31536000, immutable';
      }
      return withSecurityHeaders(assetRes, seoHeaders);
    }

    if (!env.DB) {
      return json({ error: 'Database belum terhubung.' }, 500);
    }

    const adminPassword = getAdminPassword(env);
    const tokenSecret = getTokenSecret(env);
    if (!adminPassword || !tokenSecret) {
      return json({ error: 'Konfigurasi keamanan server belum lengkap.' }, 503);
    }

    try {
      // 1. Activate license (Personal 1-device OR Multi-user Promo) with anti-brute-force lockout
      if (url.pathname === '/api/license/activate' && request.method === 'POST') {
        if (!request.headers.get('content-type')?.includes('application/json')) {
          return json({ valid: false, error: 'Permintaan tidak valid.' }, 400);
        }

        const bucketKey = `lic:${getClientIp(request)}`;
        const limit = await checkRateLimit(env.DB, bucketKey);
        if (limit.blocked) {
          await sleep(randomInt(400, 900));
          return json(
            {
              valid: false,
              error: `Terlalu banyak percobaan salah. Tunggu ${limit.retryAfterSeconds} detik sebelum mencoba lagi.`,
              retryAfterSeconds: limit.retryAfterSeconds,
              lockedUntil: limit.lockedUntil,
            },
            429,
            { 'Retry-After': String(limit.retryAfterSeconds) }
          );
        }

        const body = await request.json();
        const phone = normalizePhone(body.phone);
        const licenseKey = String(body.licenseKey || '').trim().toUpperCase();
        const deviceId = String(body.deviceId || '').trim();

        if (!phone || !licenseKey || !deviceId) {
          return json({ valid: false, error: 'Nomor HP dan License Key wajib diisi.' }, 400);
        }

        // First look up by key to check if it's a shared Promo License
        const row = await env.DB.prepare(
          'SELECT * FROM licenses WHERE UPPER(license_key) = ?'
        )
          .bind(licenseKey)
          .first();

        if (!row) {
          const penalty = await recordAuthFailure(env.DB, bucketKey, limit.failCount);
          return json(
            {
              valid: false,
              error: `License Key tidak ditemukan. Tunggu ${penalty.retryAfterSeconds} detik untuk coba lagi.`,
              retryAfterSeconds: penalty.retryAfterSeconds,
              lockedUntil: penalty.lockedUntil,
            },
            404
          );
        }
        if (!row.is_active) {
          const penalty = await recordAuthFailure(env.DB, bucketKey, limit.failCount);
          return json(
            {
              valid: false,
              error: `Lisensi ini sedang dinonaktifkan. Tunggu ${penalty.retryAfterSeconds} detik.`,
              retryAfterSeconds: penalty.retryAfterSeconds,
              lockedUntil: penalty.lockedUntil,
            },
            403
          );
        }

        const today = todayIso();
        if (today < row.start_date || today > row.end_date) {
          const penalty = await recordAuthFailure(env.DB, bucketKey, limit.failCount);
          return json(
            {
              valid: false,
              error: `Masa berlaku lisensi: ${row.start_date} s/d ${row.end_date}. Tunggu ${penalty.retryAfterSeconds} detik.`,
              retryAfterSeconds: penalty.retryAfterSeconds,
              lockedUntil: penalty.lockedUntil,
            },
            403
          );
        }

        if (row.is_promo === 1) {
          // Multi-user promo: record claim in promo_claims for future leads dashboard
          await env.DB.prepare(
            'INSERT INTO promo_claims (phone, license_key, device_id) VALUES (?, ?, ?)'
          )
            .bind(phone, row.license_key, deviceId)
            .run();
        } else {
          // Personal license: phone must match & lock to 1 device
          if (row.phone !== phone) {
            const penalty = await recordAuthFailure(env.DB, bucketKey, limit.failCount);
            return json(
              {
                valid: false,
                error: `Nomor HP tidak sesuai dengan License Key. Tunggu ${penalty.retryAfterSeconds} detik untuk coba lagi.`,
                retryAfterSeconds: penalty.retryAfterSeconds,
                lockedUntil: penalty.lockedUntil,
              },
              403
            );
          }
          await env.DB.prepare(
            "UPDATE licenses SET active_device_id = ?, updated_at = datetime('now') WHERE id = ?"
          )
            .bind(deviceId, row.id)
            .run();
        }

        await clearAuthFailures(env.DB, bucketKey, limit.failCount > 0);

        const token = await signHmac(
          { key: row.license_key, deviceId, endDate: row.end_date, isPromo: row.is_promo === 1 },
          tokenSecret
        );

        return json({
          valid: true,
          token,
          isPromo: row.is_promo === 1,
          phone,
          licenseKey: row.license_key,
          startDate: row.start_date,
          endDate: row.end_date,
        });
      }

      // 2. Verify license against D1 (with flood protection against invalid-key scanning)
      if (url.pathname === '/api/license/verify' && request.method === 'POST') {
        const bucketKey = `ver:${getClientIp(request)}`;
        const limit = await checkRateLimit(env.DB, bucketKey);
        if (limit.blocked) {
          return json(
            { valid: false, reason: 'rate_limited', retryAfterSeconds: limit.retryAfterSeconds },
            429,
            { 'Retry-After': String(limit.retryAfterSeconds) }
          );
        }

        const body = await request.json();
        const licenseKey = String(body.licenseKey || '').trim().toUpperCase();
        const deviceId = String(body.deviceId || '').trim();

        if (!licenseKey || !deviceId) {
          return json({ valid: false, reason: 'missing_credentials' });
        }

        const row = await env.DB.prepare(
          'SELECT * FROM licenses WHERE UPPER(license_key) = ?'
        )
          .bind(licenseKey)
          .first();

        if (!row) {
          await recordAuthFailure(env.DB, bucketKey, limit.failCount);
          return json({ valid: false, reason: 'not_found' });
        }
        if (!row.is_active) {
          return json({ valid: false, reason: 'inactive' });
        }
        if (row.is_promo !== 1 && row.active_device_id !== deviceId) {
          return json({ valid: false, reason: 'device_mismatch' });
        }

        const today = todayIso();
        if (today < row.start_date || today > row.end_date) {
          return json({ valid: false, reason: 'expired' });
        }

        await clearAuthFailures(env.DB, bucketKey, limit.failCount > 0);

        return json({
          valid: true,
          isPromo: row.is_promo === 1,
          startDate: row.start_date,
          endDate: row.end_date,
        });
      }

      // 3. Admin Login with anti-brute-force randomized lockout & constant-time compare
      if (url.pathname === '/api/admin/login' && request.method === 'POST') {
        if (!request.headers.get('content-type')?.includes('application/json')) {
          return json({ ok: false, error: 'Permintaan tidak valid.' }, 400);
        }

        const bucketKey = `adm:${getClientIp(request)}`;
        const limit = await checkRateLimit(env.DB, bucketKey);
        if (limit.blocked) {
          await sleep(randomInt(500, 1200));
          return json(
            {
              ok: false,
              error: `Terlalu banyak percobaan login salah. Tunggu ${limit.retryAfterSeconds} detik.`,
              retryAfterSeconds: limit.retryAfterSeconds,
              lockedUntil: limit.lockedUntil,
            },
            429,
            { 'Retry-After': String(limit.retryAfterSeconds) }
          );
        }

        const body = await request.json();
        const email = String(body.email || '').trim().toLowerCase();
        const password = String(body.password || '');

        const passOk = await timingSafeStringEqual(password, adminPassword);
        if (email !== ADMIN_EMAIL || !passOk) {
          const penalty = await recordAuthFailure(env.DB, bucketKey, limit.failCount);
          return json(
            {
              ok: false,
              error: `Email atau password salah. Tunggu ${penalty.retryAfterSeconds} detik untuk coba lagi.`,
              retryAfterSeconds: penalty.retryAfterSeconds,
              lockedUntil: penalty.lockedUntil,
            },
            401
          );
        }

        await clearAuthFailures(env.DB, bucketKey, limit.failCount > 0);

        const token = await signHmac(
          { role: 'admin', email: ADMIN_EMAIL, exp: Date.now() + 24 * 60 * 60 * 1000 },
          tokenSecret
        );
        return json({ ok: true, email: ADMIN_EMAIL, token });
      }

      // Protected Admin Routes
      if (url.pathname.startsWith('/api/admin/')) {
        if (!(await isAdminAuthorized(request, env))) {
          return json({ error: 'Unauthorized' }, 401);
        }

        if (url.pathname === '/api/admin/overview' && request.method === 'GET') {
          const [licRes, leadRes] = await env.DB.batch([
            env.DB.prepare('SELECT * FROM licenses ORDER BY id DESC LIMIT 1000'),
            env.DB.prepare(
              `SELECT MAX(pc.id) AS id, pc.phone, MAX(pc.license_key) AS license_key,
                      MAX(pc.claimed_at) AS claimed_at, COUNT(*) AS claim_count
               FROM promo_claims pc
               WHERE NOT EXISTS (
                 SELECT 1 FROM licenses l
                 WHERE l.phone = pc.phone AND l.is_promo = 0 AND l.is_active = 1
               )
               GROUP BY pc.phone
               ORDER BY MAX(pc.id) DESC
               LIMIT 500`
            ),
          ]);
          return json({
            licenses: licRes.results || [],
            leads: leadRes.results || [],
          });
        }

        if (url.pathname === '/api/admin/licenses' && request.method === 'GET') {
          const { results } = await env.DB.prepare(
            'SELECT * FROM licenses ORDER BY id DESC LIMIT 1000'
          ).all();
          return json({ licenses: results || [] });
        }

        if (url.pathname === '/api/admin/leads' && request.method === 'GET') {
          const { results } = await env.DB.prepare(
            `SELECT MAX(pc.id) AS id, pc.phone, MAX(pc.license_key) AS license_key,
                    MAX(pc.claimed_at) AS claimed_at, COUNT(*) AS claim_count
             FROM promo_claims pc
             WHERE NOT EXISTS (
               SELECT 1 FROM licenses l
               WHERE l.phone = pc.phone AND l.is_promo = 0 AND l.is_active = 1
             )
             GROUP BY pc.phone
             ORDER BY MAX(pc.id) DESC
             LIMIT 500`
          ).all();
          return json({ leads: results || [] });
        }

        if (url.pathname === '/api/admin/licenses' && request.method === 'POST') {
          const body = await request.json();
          const isPromo = body.isPromo ? 1 : 0;
          const phone = isPromo ? 'PROMO-ALL' : normalizePhone(body.phone);
          const email = String(body.email || '').trim();
          const startDate = String(body.startDate || todayIso());
          const endDate = String(body.endDate || '');
          const licenseKey = String(
            body.licenseKey || generateLicenseKey(isPromo ? 'PROMO' : 'BS')
          )
            .trim()
            .toUpperCase();

          if ((!isPromo && !phone) || !endDate) {
            return json({ error: 'Nomor HP (untuk personal) dan tanggal berakhir wajib diisi.' }, 400);
          }

          const inserted = await env.DB.prepare(
            'INSERT INTO licenses (phone, email, license_key, start_date, end_date, is_promo) VALUES (?, ?, ?, ?, ?, ?) RETURNING *'
          )
            .bind(phone, email, licenseKey, startDate, endDate, isPromo)
            .first();

          return json({ ok: true, licenseKey, license: inserted });
        }

        const match = url.pathname.match(/^\/api\/admin\/licenses\/(\d+)$/);
        if (match && request.method === 'PATCH') {
          const id = Number(match[1]);
          const body = await request.json();

          if (body.regenerateKey) {
            const existing = await env.DB.prepare('SELECT is_promo FROM licenses WHERE id = ?').bind(id).first();
            if (!existing) return json({ error: 'User tidak ditemukan' }, 404);
            const newKey = generateLicenseKey(existing.is_promo === 1 ? 'PROMO' : 'BS');
            const updated = await env.DB.prepare(
              "UPDATE licenses SET license_key = ?, active_device_id = NULL, updated_at = datetime('now') WHERE id = ? RETURNING *"
            )
              .bind(newKey, id)
              .first();
            return json({ ok: true, licenseKey: newKey, license: updated });
          }

          const existing = await env.DB.prepare('SELECT * FROM licenses WHERE id = ?').bind(id).first();
          if (!existing) return json({ error: 'User tidak ditemukan' }, 404);

          const isActive = body.isActive !== undefined ? (body.isActive ? 1 : 0) : existing.is_active;
          const updated = await env.DB.prepare(
            "UPDATE licenses SET start_date = ?, end_date = ?, is_active = ?, updated_at = datetime('now') WHERE id = ? RETURNING *"
          )
            .bind(body.startDate ?? existing.start_date, body.endDate ?? existing.end_date, isActive, id)
            .first();

          return json({ ok: true, license: updated });
        }

        if (match && request.method === 'DELETE') {
          const id = Number(match[1]);
          await env.DB.prepare('DELETE FROM licenses WHERE id = ?').bind(id).run();
          return json({ ok: true });
        }
      }

      return json({ error: 'Not found' }, 404);
    } catch {
      return json({ error: 'Terjadi kesalahan pada server.' }, 500);
    }
  },
};
