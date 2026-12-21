import { FREE_TRIAL_ALL_UNLOCKED } from '../config';

const DEVICE_KEY = 'appin_device_id';
const LICENSE_KEY = 'appin_license';
const ADMIN_KEY = 'appin_admin_session';
const VERIFY_INTERVAL_MS = 4 * 24 * 60 * 60 * 1000; // 4 hari sekali

export function getDeviceId() {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = `dev-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

export function getStoredLicense() {
  try {
    const raw = localStorage.getItem(LICENSE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearStoredLicense() {
  localStorage.removeItem(LICENSE_KEY);
}

export function getLocalTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isLicenseUnlocked() {
  if (FREE_TRIAL_ALL_UNLOCKED) return true;
  if (getAdminSession()) return true;
  const lic = getStoredLicense();
  if (!lic || !lic.valid || !lic.token) return false;
  const today = getLocalTodayIso();
  if (lic.startDate && today < lic.startDate) return false;
  if (lic.endDate && today > lic.endDate) return false;
  return true;
}

export function getLicenseRemainingDays() {
  if (FREE_TRIAL_ALL_UNLOCKED || getAdminSession()) return null;
  const lic = getStoredLicense();
  if (!lic || !lic.valid || !lic.token || !lic.endDate) return null;
  const today = getLocalTodayIso();
  if (lic.startDate && today < lic.startDate) return null;
  if (today > lic.endDate) return null;
  const endMs = new Date(`${lic.endDate}T00:00:00`).getTime();
  const todayMs = new Date(`${today}T00:00:00`).getTime();
  return Math.round((endMs - todayMs) / (24 * 60 * 60 * 1000));
}

export async function activateLicense(phone, licenseKey) {
  const deviceId = getDeviceId();
  const res = await fetch('/api/license/activate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, licenseKey, deviceId }),
  });
  const data = await res.json();
  if (!res.ok || !data.valid) {
    const err = new Error(data.error || 'Gagal mengaktifkan lisensi.');
    err.retryAfterSeconds = data.retryAfterSeconds || 0;
    err.lockedUntil = data.lockedUntil || 0;
    throw err;
  }

  const saved = {
    valid: true,
    isPromo: Boolean(data.isPromo),
    token: data.token,
    phone: data.phone,
    licenseKey: data.licenseKey,
    startDate: data.startDate,
    endDate: data.endDate,
    lastCheckedAt: Date.now(),
  };
  localStorage.setItem(LICENSE_KEY, JSON.stringify(saved));
  return saved;
}

export async function verifyLicenseIfNeeded(force = false) {
  const lic = getStoredLicense();
  if (!lic || !lic.licenseKey) return { checked: false, valid: false };

  const elapsed = Date.now() - (lic.lastCheckedAt || 0);
  if (!force && elapsed < VERIFY_INTERVAL_MS) {
    return { checked: false, valid: isLicenseUnlocked() };
  }

  try {
    const res = await fetch('/api/license/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ licenseKey: lic.licenseKey, deviceId: getDeviceId() }),
    });
    const data = await res.json();
    if (!data.valid) {
      clearStoredLicense();
      return { checked: true, valid: false, reason: data.reason };
    }
    const updated = {
      ...lic,
      valid: true,
      startDate: data.startDate,
      endDate: data.endDate,
      lastCheckedAt: Date.now(),
    };
    localStorage.setItem(LICENSE_KEY, JSON.stringify(updated));
    return { checked: true, valid: true };
  } catch {
    return { checked: false, valid: isLicenseUnlocked() };
  }
}

export function getAdminSession() {
  try {
    const raw = sessionStorage.getItem(ADMIN_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function adminLogin(email, password) {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    const err = new Error(data.error || 'Login admin gagal.');
    err.retryAfterSeconds = data.retryAfterSeconds || 0;
    err.lockedUntil = data.lockedUntil || 0;
    throw err;
  }
  const session = { email: data.email, token: data.token };
  sessionStorage.setItem(ADMIN_KEY, JSON.stringify(session));
  return session;
}

export function adminLogout() {
  sessionStorage.removeItem(ADMIN_KEY);
}
