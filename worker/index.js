// Cloudflare Worker API + Static Assets Handler for BelajarSeru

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

function generateLicenseKey() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part = (len) =>
    Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `BS-${part(4)}-${part(4)}`;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function isAdminAuthorized(request, env) {
  const email = (request.headers.get('X-Admin-Email') || '').trim().toLowerCase();
  const pass = request.headers.get('X-Admin-Password') || '';
  const expectedPass = env.ADMIN_PASSWORD || 'Piringpecah@4';
  return email === ADMIN_EMAIL && pass === expectedPass;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Non-API routes serve Vite static assets
    if (!url.pathname.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }

    if (!env.DB) {
      return json({ error: 'D1 database binding (DB) belum dikonfigurasi.' }, 500);
    }

    try {
      // 1. Activate license on a device (overwrites active_device_id -> kicks old device)
      if (url.pathname === '/api/license/activate' && request.method === 'POST') {
        const body = await request.json();
        const phone = normalizePhone(body.phone);
        const licenseKey = String(body.licenseKey || '').trim().toUpperCase();
        const deviceId = String(body.deviceId || '').trim();

        if (!phone || !licenseKey || !deviceId) {
          return json({ valid: false, error: 'Nomor HP dan License Key wajib diisi.' }, 400);
        }

        const row = await env.DB.prepare(
          'SELECT * FROM licenses WHERE UPPER(license_key) = ? AND phone = ?'
        )
          .bind(licenseKey, phone)
          .first();

        if (!row) {
          return json({ valid: false, error: 'Nomor HP atau License Key tidak ditemukan.' }, 404);
        }
        if (!row.is_active) {
          return json({ valid: false, error: 'Lisensi ini sedang dinonaktifkan oleh admin.' }, 403);
        }

        const today = todayIso();
        if (today < row.start_date || today > row.end_date) {
          return json(
            { valid: false, error: `Masa berlaku lisensi: ${row.start_date} s/d ${row.end_date}.` },
            403
          );
        }

        await env.DB.prepare(
          "UPDATE licenses SET active_device_id = ?, updated_at = datetime('now') WHERE id = ?"
        )
          .bind(deviceId, row.id)
          .run();

        return json({
          valid: true,
          phone: row.phone,
          licenseKey: row.license_key,
          startDate: row.start_date,
          endDate: row.end_date,
        });
      }

      // 2. Periodic license & single-device check (called every 3-5 days or manually)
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
        if (row.active_device_id !== deviceId) {
          return json({ valid: false, reason: 'device_mismatch' });
        }

        const today = todayIso();
        if (today < row.start_date || today > row.end_date) {
          return json({ valid: false, reason: 'expired' });
        }

        return json({
          valid: true,
          startDate: row.start_date,
          endDate: row.end_date,
        });
      }

      // 3. Admin Login check
      if (url.pathname === '/api/admin/login' && request.method === 'POST') {
        const body = await request.json();
        const email = String(body.email || '').trim().toLowerCase();
        const password = String(body.password || '');
        const expectedPass = env.ADMIN_PASSWORD || 'Piringpecah@4';

        if (email !== ADMIN_EMAIL || password !== expectedPass) {
          return json({ ok: false, error: 'Email atau password admin salah.' }, 401);
        }
        return json({ ok: true, email: ADMIN_EMAIL });
      }

      // All routes below require Admin Auth
      if (url.pathname.startsWith('/api/admin/')) {
        if (!isAdminAuthorized(request, env)) {
          return json({ error: 'Unauthorized' }, 401);
        }

        // List all users/licenses
        if (url.pathname === '/api/admin/licenses' && request.method === 'GET') {
          const { results } = await env.DB.prepare(
            'SELECT * FROM licenses ORDER BY id DESC'
          ).all();
          return json({ licenses: results || [] });
        }

        // Create new license
        if (url.pathname === '/api/admin/licenses' && request.method === 'POST') {
          const body = await request.json();
          const phone = normalizePhone(body.phone);
          const email = String(body.email || '').trim();
          const startDate = String(body.startDate || todayIso());
          const endDate = String(body.endDate || '');
          const licenseKey = String(body.licenseKey || generateLicenseKey()).trim().toUpperCase();

          if (!phone || !endDate) {
            return json({ error: 'Nomor HP dan tanggal berakhir wajib diisi.' }, 400);
          }

          await env.DB.prepare(
            'INSERT INTO licenses (phone, email, license_key, start_date, end_date) VALUES (?, ?, ?, ?, ?)'
          )
            .bind(phone, email, licenseKey, startDate, endDate)
            .run();

          return json({ ok: true, licenseKey });
        }

        // Update license (dates, status, or regenerate key)
        const match = url.pathname.match(/^\/api\/admin\/licenses\/(\d+)$/);
        if (match && request.method === 'PATCH') {
          const id = Number(match[1]);
          const body = await request.json();

          if (body.regenerateKey) {
            const newKey = generateLicenseKey();
            await env.DB.prepare(
              "UPDATE licenses SET license_key = ?, active_device_id = NULL, updated_at = datetime('now') WHERE id = ?"
            )
              .bind(newKey, id)
              .run();
            return json({ ok: true, licenseKey: newKey });
          }

          const startDate = body.startDate;
          const endDate = body.endDate;
          const isActive = body.isActive !== undefined ? (body.isActive ? 1 : 0) : undefined;

          const existing = await env.DB.prepare('SELECT * FROM licenses WHERE id = ?').bind(id).first();
          if (!existing) return json({ error: 'User tidak ditemukan' }, 404);

          await env.DB.prepare(
            "UPDATE licenses SET start_date = ?, end_date = ?, is_active = ?, updated_at = datetime('now') WHERE id = ?"
          )
            .bind(
              startDate ?? existing.start_date,
              endDate ?? existing.end_date,
              isActive ?? existing.is_active,
              id
            )
            .run();

          return json({ ok: true });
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
