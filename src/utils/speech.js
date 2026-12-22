// Bilingual Audio + Web Speech API helper with synchronous Safari/WebView unlock

const listeners = new Set();
const metaListeners = new Set();
let isSpeakingNow = false;
let currentMeta = { isSpeaking: false, text: '', mood: 'normal' };
let speechToken = 0;
let sharedAudio = null;
const AUDIO_CDN_BASE = 'https://cdn.jsdelivr.net/gh/Febriyansyah1/belajarseru-audio@main';
const failedAudioUrls = new Set();

function detectMood(text = '') {
  if (/awesome|great|smart|correct|hebat|pintar|well done|yeay/i.test(text)) return 'praise';
  if (/salah|coba lagi|belum tepat|hati/i.test(text)) return 'encourage';
  return 'normal';
}

function notify(speaking, text = '') {
  isSpeakingNow = speaking;
  currentMeta = {
    isSpeaking: speaking,
    text: speaking ? text : '',
    mood: speaking ? detectMood(text) : 'normal',
  };
  listeners.forEach((cb) => cb(speaking));
  metaListeners.forEach((cb) => cb(currentMeta));
}

export function subscribeSpeaking(cb) {
  listeners.add(cb);
  cb(isSpeakingNow);
  return () => listeners.delete(cb);
}

export function subscribeSpeechMeta(cb) {
  metaListeners.add(cb);
  cb(currentMeta);
  return () => metaListeners.delete(cb);
}

function getSharedAudio() {
  if (typeof Audio === 'undefined') return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.setAttribute('playsinline', 'true');
  }
  return sharedAudio;
}

// Synchronous pure-JS SHA-256 (UTF-8) so audio.play() runs inside the user tap gesture
function sha256Hex(str) {
  const bytes = new TextEncoder().encode(str);
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];
  const bitLen = bytes.length * 8;
  const padLen = ((bytes.length + 9 + 63) >> 6) << 6;
  const padded = new Uint8Array(padLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padLen - 4, bitLen >>> 0, false);
  view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);

  const w = new Uint32Array(64);
  for (let off = 0; off < padLen; off += 64) {
    for (let i = 0; i < 16; i += 1) w[i] = view.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i += 1) {
      const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
      const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i += 1) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return H.map((x) => x.toString(16).padStart(8, '0')).join('');
}

function getAudioUrl(lang, text) {
  const langPrefix = lang.toLowerCase().split(/[-_]/)[0];
  const key = `${langPrefix}|${text.trim()}`;
  const hex = sha256Hex(key).slice(0, 16);
  return `${AUDIO_CDN_BASE}/${langPrefix}/${hex}.mp3`;
}

export function stopSpeech() {
  speechToken += 1;
  if (sharedAudio) {
    sharedAudio.onplay = null;
    sharedAudio.onended = null;
    sharedAudio.onerror = null;
    sharedAudio.pause();
    sharedAudio.currentTime = 0;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore in restricted WebViews
    }
  }
  notify(false);
}

let cachedVoices = [];

function loadVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) cachedVoices = voices;
  } catch {
    // Ignore in restricted WebViews
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  if ('onvoiceschanged' in window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
}

function pickVoice(lang) {
  const voices = loadVoices();
  if (!voices.length) return null;

  const normalizedLang = lang.toLowerCase().replace('_', '-');
  const langPrefix = normalizedLang.split('-')[0];

  const exactMatches = voices.filter((v) => v.lang.toLowerCase().replace('_', '-') === normalizedLang);
  const prefixMatches = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
  const pool = exactMatches.length > 0 ? exactMatches : prefixMatches;
  if (!pool.length) return null;

  return (
    pool.find((v) => /google|natural|female|girl|siti|damayanti|zira|samantha|ting-ting|tingting|xiaoxiao|yunxi/i.test(v.name)) ||
    pool[0]
  );
}

function playCdnAudio(url, text, token, volume) {
  const audio = getSharedAudio();
  if (!audio || failedAudioUrls.has(url)) return Promise.resolve(false);

  return new Promise((resolve) => {
    let settled = false;

    const finish = (ok) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      audio.onplay = null;
      audio.onended = null;
      audio.onerror = null;
      if (!ok) {
        failedAudioUrls.add(url);
        try {
          audio.pause();
        } catch {
          // ignore
        }
      }
      if (token === speechToken) notify(false, '');
      resolve(ok);
    };

    const timer = setTimeout(() => {
      if (audio.readyState === 0) finish(false);
    }, 1200);

    audio.onplay = () => {
      clearTimeout(timer);
      if (token === speechToken) notify(true, text);
    };
    audio.onended = () => finish(true);
    audio.onerror = () => finish(false);

    audio.src = url;
    audio.volume = volume;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => finish(false));
    }
  });
}

export async function speak(text, { lang = 'id-ID', rate = 0.95, pitch = 1.22, volume = 1.0 } = {}) {
  if (!text || !String(text).trim()) return;
  const token = speechToken;
  const cdnUrl = getAudioUrl(lang, String(text));

  if (!failedAudioUrls.has(cdnUrl)) {
    const played = await playCdnAudio(cdnUrl, String(text), token, volume);
    if (played || token !== speechToken) return;
  }

  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || token !== speechToken) {
      if (token === speechToken) notify(false, '');
      resolve();
      return;
    }

    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      clearTimeout(safetyTimer);
      if (token === speechToken) notify(false, '');
      resolve();
    };

    // Prevent WebViews (IG/Threads/Safari) from hanging if speechSynthesis never fires onend
    const safetyTimer = setTimeout(done, Math.max(2200, String(text).length * 130));

    try {
      const utter = new SpeechSynthesisUtterance(String(text));
      utter.lang = lang;
      utter.rate = rate;
      utter.pitch = pitch;
      utter.volume = volume;

      const preferred = pickVoice(lang);
      if (preferred) utter.voice = preferred;

      utter.onstart = () => {
        if (token === speechToken) notify(true, String(text));
      };
      utter.onend = done;
      utter.onerror = done;

      window.speechSynthesis.speak(utter);
    } catch {
      done();
    }
  });
}

export async function speakSequence(items, pauseMs = 300) {
  stopSpeech();
  const currentToken = speechToken;
  for (let i = 0; i < items.length; i += 1) {
    if (currentToken !== speechToken) break;
    const item = items[i];
    await speak(item.text, {
      lang: item.lang ?? 'id-ID',
      rate: item.rate ?? (item.lang === 'en-US' ? 0.75 : 0.88),
      pitch: item.pitch ?? 1.22,
      volume: 1.0,
    });
    if (i < items.length - 1 && currentToken === speechToken && pauseMs > 0) {
      await new Promise((r) => setTimeout(r, pauseMs));
    }
  }
}
