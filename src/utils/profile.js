const PROFILE_KEY = 'belajar_seru_profile_v1';

function formatName(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return 'Teman';
  return trimmed
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function getProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.name) return null;
    return {
      name: formatName(parsed.name),
      age: Number(parsed.age) || 4,
    };
  } catch {
    return null;
  }
}

export function saveProfile(profile) {
  const clean = {
    name: formatName(profile.name),
    age: Math.max(0, Math.min(99, Number(profile.age) || 4)),
  };
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage errors
  }
  return clean;
}
