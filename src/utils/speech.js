// Bilingual Web Speech API helper with speaking state subscription

const listeners = new Set();
const metaListeners = new Set();
let isSpeakingNow = false;
let currentMeta = { isSpeaking: false, text: '', mood: 'normal' };
let speechToken = 0;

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

let currentAudio = null;
const AUDIO_CDN_BASE = 'https://cdn.jsdelivr.net/gh/Febriyansyah1/belajarseru-audio@main';

export function stopSpeech() {
  speechToken += 1;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  notify(false);
}

let cachedVoices = [];

function loadVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) cachedVoices = voices;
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

async function getAudioUrl(lang, text) {
  if (typeof crypto === 'undefined' || !crypto.subtle) return null;
  const langPrefix = lang.toLowerCase().split(/[-_]/)[0];
  const key = `${langPrefix}|${text.trim()}`;
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  const hex = Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 16);
  return `${AUDIO_CDN_BASE}/${langPrefix}/${hex}.mp3`;
}

const failedAudioUrls = new Set();

function playCdnAudio(url, text, token, volume) {
  if (failedAudioUrls.has(url)) return Promise.resolve(false);

  return new Promise((resolve) => {
    const audio = new Audio(url);
    audio.volume = volume;
    currentAudio = audio;
    let settled = false;

    const finish = (ok) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (!ok) {
        failedAudioUrls.add(url);
        if (currentAudio === audio) {
          audio.pause();
          currentAudio = null;
        }
      }
      resolve(ok);
    };

    // Never make a child wait more than 800ms for network audio
    const timer = setTimeout(() => finish(false), 800);

    audio.onplay = () => {
      clearTimeout(timer);
      if (token === speechToken) notify(true, text);
    };
    audio.onended = () => {
      if (currentAudio === audio) currentAudio = null;
      if (token === speechToken) notify(false, '');
      finish(true);
    };
    audio.onerror = () => finish(false);

    audio.play().catch(() => finish(false));
  });
}

export async function speak(text, { lang = 'id-ID', rate = 0.95, pitch = 1.22, volume = 1.0 } = {}) {
  const token = speechToken;

  try {
    const cdnUrl = await getAudioUrl(lang, text);
    if (cdnUrl && token === speechToken) {
      const played = await playCdnAudio(cdnUrl, text, token, volume);
      if (played || token !== speechToken) return;
    }
  } catch {
    // Fallback to browser speechSynthesis
  }

  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || token !== speechToken) {
      resolve();
      return;
    }

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = rate;
    utter.pitch = pitch;
    utter.volume = volume;

    const preferred = pickVoice(lang);
    if (preferred) utter.voice = preferred;

    utter.onstart = () => {
      if (token === speechToken) notify(true, text);
    };
    utter.onend = () => {
      if (token === speechToken) notify(false, '');
      resolve();
    };
    utter.onerror = () => {
      if (token === speechToken) notify(false, '');
      resolve();
    };

    window.speechSynthesis.speak(utter);
  });
}

export async function speakSequence(items, pauseMs = 500) {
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
