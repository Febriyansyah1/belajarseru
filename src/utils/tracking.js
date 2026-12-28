// Lightweight Meta Pixel & Conversion Event Tracker for Appin.id

const PIXEL_STORAGE_KEY = 'appin_meta_pixel_id';
let pixelInitialized = false;

export function getMetaPixelId() {
  try {
    const envId = import.meta?.env?.VITE_META_PIXEL_ID;
    if (envId && String(envId).trim()) return String(envId).trim();
    const stored = localStorage.getItem(PIXEL_STORAGE_KEY);
    return stored ? stored.trim() : '';
  } catch {
    return '';
  }
}

export function initMetaPixel() {
  if (typeof window === 'undefined' || pixelInitialized) return;
  const pixelId = getMetaPixelId();
  if (!pixelId) return;

  pixelInitialized = true;
  if (!window.fbq) {
    /* eslint-disable */
    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = !0;
      n.version = '2.0';
      n.queue = [];
      t = b.createElement(e);
      t.async = !0;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
  }

  try {
    window.fbq('init', pixelId);
    window.fbq('track', 'PageView');
  } catch {}
}

function sendEvent(eventName, params = {}, isStandard = false) {
  if (typeof window === 'undefined') return;
  try {
    initMetaPixel();
    if (typeof window.fbq === 'function') {
      window.fbq(isStandard ? 'track' : 'trackCustom', eventName, params);
    }
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    }
    window.dispatchEvent(
      new CustomEvent('appin:track', {
        detail: { eventName, params, ts: Date.now() },
      })
    );
  } catch {}
}

export function trackStartLearning(source = 'home_button') {
  sendEvent('ViewContent', { content_name: 'Mulai Belajar', source }, true);
  sendEvent('StartLearning', { source }, false);
}

export function trackDemoTap(itemId) {
  sendEvent('TryInteractiveDemo', { item: itemId }, false);
}

export function trackDemoCompleted(source = 'homepage_widget') {
  sendEvent('DemoCompleted', { source }, false);
  sendEvent('Lead', { content_name: source }, true);
}

export function trackPromoOpen(source = 'unknown') {
  sendEvent(
    'InitiateCheckout',
    { value: 99000, currency: 'IDR', content_name: 'Lisensi 1 Tahun Appin.id', source },
    true
  );
}

export function trackQrisStep() {
  sendEvent(
    'AddPaymentInfo',
    { value: 99000, currency: 'IDR', content_name: 'QRIS Appin.id' },
    true
  );
}
