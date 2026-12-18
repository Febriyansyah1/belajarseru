// Gentle, cheerful looping background music using Web Audio API (no MP3 required)

let bgmCtx = null;
let bgmTimer = null;
let isPlaying = false;
let isMuted = false;

// Cheerful pentatonic-style kids melody (frequencies in Hz)
const MELODY = [
  523.25, 659.25, 783.99, 659.25, // C5 E5 G5 E5
  587.33, 698.46, 880.00, 698.46, // D5 F5 A5 F5
  523.25, 659.25, 783.99, 1046.5, // C5 E5 G5 C6
  783.99, 659.25, 587.33, 523.25, // G5 E5 D5 C5
];

let noteIndex = 0;

function getBgmCtx() {
  if (typeof window === 'undefined') return null;
  if (!bgmCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) bgmCtx = new AudioContext();
  }
  if (bgmCtx && bgmCtx.state === 'suspended') {
    bgmCtx.resume().catch(() => {});
  }
  return bgmCtx;
}

function playNextNote() {
  if (!isPlaying || isMuted) return;
  const ctx = getBgmCtx();
  if (!ctx) return;

  const freq = MELODY[noteIndex % MELODY.length];
  noteIndex += 1;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';

  const now = ctx.currentTime;
  osc.frequency.setValueAtTime(freq, now);

  // Soft volume so it never overpowers TTS
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.045, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.4);
}

export function startBgm() {
  if (isPlaying) return;
  getBgmCtx();
  isPlaying = true;
  if (!bgmTimer) {
    bgmTimer = setInterval(playNextNote, 420);
  }
}

export function stopBgm() {
  isPlaying = false;
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
}

export function toggleBgmMute() {
  isMuted = !isMuted;
  return isMuted;
}

export function getBgmMuted() {
  return isMuted;
}
