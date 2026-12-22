// Cache API manager to prefetch and store a full module (JSON + images) offline

const CACHE_NAME = 'belajar-seru-modules-v4';

export async function cacheModule(moduleId, dataUrl, imageUrls = []) {
  if (import.meta.env.DEV || typeof window === 'undefined' || !('caches' in window)) {
    return { ok: false, reason: 'Cache skipped' };
  }

  try {
    const cache = await caches.open(CACHE_NAME);
    const urls = [dataUrl, ...imageUrls].filter(Boolean);
    await Promise.all(
      urls.map(async (url) => {
        try {
          const cached = await cache.match(url);
          if (!cached) {
            await cache.add(url);
          }
        } catch {
          // Ignore individual asset failure so module still loads
        }
      })
    );
    return { ok: true, moduleId, count: urls.length };
  } catch (err) {
    return { ok: false, reason: err.message };
  }
}

export async function fetchCachedJson(url) {
  if (!import.meta.env.DEV && typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(url);
      if (cached) {
        return await cached.json();
      }
    } catch {
      // Fallback to network
    }
  }

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load ${url}`);
  return await res.json();
}
