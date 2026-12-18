// Web Audio API sound effects (no external MP3 files required)

let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) audioCtx = new AudioContext();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playPop() {
  const ctx = getCtx();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  const now = ctx.currentTime;

  osc.frequency.setValueAtTime(320, now);
  osc.frequency.exponentialRampToValueAtTime(680, now + 0.08);

  gain.gain.setValueAtTime(0.22, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

export function playDing() {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99]; // C5, E5, G5

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const start = now + idx * 0.07;

    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.2, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.26);
  });
}

export function playOops() {
  const ctx = getCtx();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  const now = ctx.currentTime;

  osc.frequency.setValueAtTime(280, now);
  osc.frequency.exponentialRampToValueAtTime(170, now + 0.24);

  gain.gain.setValueAtTime(0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.27);
}

export function playSparkle() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [880, 1046.5, 1318.5, 1567.98]; // A5 C6 E6 G6
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const start = now + idx * 0.055;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.14, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.19);
  });
}

export function playBoing() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(520, now + 0.12);
  osc.frequency.exponentialRampToValueAtTime(340, now + 0.22);
  gain.gain.setValueAtTime(0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.25);
}

export function isAudioSuspended() {
  const ctx = getCtx();
  return !ctx || ctx.state === 'suspended';
}

export function playAnimalSound(id) {
  const ctx = getCtx();
  if (!ctx) return false;
  const now = ctx.currentTime;

  const makeTone = (type, startFreq, endFreq, duration, startTime = now, vol = 0.25) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startTime + duration);
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  };

  switch (id) {
    case 'meow':
      makeTone('triangle', 520, 820, 0.22, now, 0.22);
      makeTone('triangle', 820, 420, 0.35, now + 0.22, 0.22);
      return true;
    case 'woof':
      makeTone('sawtooth', 260, 120, 0.14, now, 0.2);
      makeTone('sawtooth', 280, 110, 0.16, now + 0.2, 0.2);
      return true;
    case 'moo':
      makeTone('sawtooth', 140, 115, 0.75, now, 0.18);
      return true;
    case 'quack':
      makeTone('square', 420, 290, 0.12, now, 0.14);
      makeTone('square', 430, 280, 0.12, now + 0.16, 0.14);
      return true;
    case 'roar':
      makeTone('sawtooth', 150, 75, 0.65, now, 0.24);
      return true;
    case 'tweet':
      makeTone('sine', 1400, 2200, 0.09, now, 0.18);
      makeTone('sine', 1500, 2400, 0.1, now + 0.13, 0.18);
      return true;
    case 'baa':
      makeTone('triangle', 320, 260, 0.45, now, 0.2);
      return true;
    case 'ribbit':
      makeTone('square', 180, 420, 0.1, now, 0.14);
      makeTone('square', 190, 450, 0.12, now + 0.15, 0.14);
      return true;
    default:
      return false;
  }
}
