// Cloudflare Worker API (D1 + Promo Multi-User + HMAC Token Auth) + Static Assets Handler

const ADMIN_EMAIL = 'ffebriyansyah1@gmail.com';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function normalizePhone(phone = '') {
  return String(phone).replace(/[^0-9]/g, '');
}

function generateLicenseKey(prefix = 'BS') {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part = (len) =>
    Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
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

async function isAdminAuthorized(request, env) {
  const secret = env.ADMIN_PASSWORD || 'Piringpecah@4';
  const token = request.headers.get('X-Admin-Token') || '';
  const data = await verifyHmac(token, secret);
  return Boolean(data && data.role === 'admin' && data.exp > Date.now());
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (!url.pathname.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }

    if (!env.DB) {
      return json({ error: 'Database belum terhubung.' }, 500);
    }

    const secret = env.ADMIN_PASSWORD || 'Piringpecah@4';

    try {
      // 1. Activate license (Personal 1-device OR Multi-user Promo)
      if (url.pathname === '/api/license/activate' && request.method === 'POST') {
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
          return json({ valid: false, error: 'License Key tidak ditemukan.' }, 404);
        }
        if (!row.is_active) {
          return json({ valid: false, error: 'Lisensi ini sedang dinonaktifkan.' }, 403);
        }

        const today = todayIso();
        if (today < row.start_date || today > row.end_date) {
          return json(
            { valid: false, error: `Masa berlaku lisensi: ${row.start_date} s/d ${row.end_date}.` },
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
            return json({ valid: false, error: 'Nomor HP tidak sesuai dengan License Key.' }, 403);
          }
          await env.DB.prepare(
            "UPDATE licenses SET active_device_id = ?, updated_at = datetime('now') WHERE id = ?"
          )
            .bind(deviceId, row.id)
            .run();
        }

        const token = await signHmac(
          { key: row.license_key, deviceId, endDate: row.end_date, isPromo: row.is_promo === 1 },
          secret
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

      // 2. Verify license against D1
      if (url.pathname === '/api/license/verify' && request.method === 'POST') {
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

        if (!row || !row.is_active) {
          return json({ valid: false, reason: 'inactive' });
        }
        if (row.is_promo !== 1 && row.active_device_id !== deviceId) {
          return json({ valid: false, reason: 'device_mismatch' });
        }

        const today = todayIso();
        if (today < row.start_date || today > row.end_date) {
          return json({ valid: false, reason: 'expired' });
        }

        return json({
          valid: true,
          isPromo: row.is_promo === 1,
          startDate: row.start_date,
          endDate: row.end_date,
        });
      }

      // 3. Admin Login
      if (url.pathname === '/api/admin/login' && request.method === 'POST') {
        const body = await request.json();
        const email = String(body.email || '').trim().toLowerCase();
        const password = String(body.password || '');

        if (email !== ADMIN_EMAIL || password !== secret) {
          return json({ ok: false, error: 'Email atau password salah.' }, 401);
        }

        const token = await signHmac(
          { role: 'admin', email: ADMIN_EMAIL, exp: Date.now() + 24 * 60 * 60 * 1000 },
          secret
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
    } catch (err) {
      return json({ error: err.message || 'Internal Server Error' }, 500);
    }
  },
};
