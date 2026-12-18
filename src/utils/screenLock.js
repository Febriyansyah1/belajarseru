// Fullscreen API + Screen Wake Lock API + Accidental Back Prevention

let wakeLockSentinel = null;

export async function enterFullscreen() {
  try {
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) {
      await el.requestFullscreen();
    }
    return true;
  } catch {
    return false;
  }
}

export async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return false;
    }
    return await enterFullscreen();
  } catch {
    return Boolean(document.fullscreenElement);
  }
}

export async function requestWakeLock() {
  try {
    if ('wakeLock' in navigator && !wakeLockSentinel) {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener('release', () => {
        wakeLockSentinel = null;
      });
    }
  } catch {
    // Wake Lock may be unavailable or denied on some devices
  }
}

export function setupBackGuard(onBackAttempt) {
  if (typeof window === 'undefined') return () => {};

  window.history.pushState({ belajarSeruGuard: true }, '');

  const handlePopState = () => {
    window.history.pushState({ belajarSeruGuard: true }, '');
    if (onBackAttempt) onBackAttempt();
  };

  const handleBeforeUnload = (e) => {
    e.preventDefault();
    e.returnValue = '';
  };

  window.addEventListener('popstate', handlePopState);
  window.addEventListener('beforeunload', handleBeforeUnload);

  return () => {
    window.removeEventListener('popstate', handlePopState);
    window.removeEventListener('beforeunload', handleBeforeUnload);
  };
}
