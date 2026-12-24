const SCREEN_TIME_KEY = 'appin_screentime_v1';
const DAILY_MISSION_KEY = 'appin_daily_missions_v1';
const PUZZLE_BEST_KEY = 'appin_puzzle_best_v1';

export function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getScreenTimeState() {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(SCREEN_TIME_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const limitMinutes = Number(parsed.limitMinutes || 0);
    const isSameDay = parsed.date === today;
    return {
      date: today,
      limitMinutes,
      usedMinutes: isSameDay ? Number(parsed.usedMinutes || 0) : 0,
      unlockedDate: parsed.unlockedDate || '',
    };
  } catch {
    return { date: today, limitMinutes: 0, usedMinutes: 0, unlockedDate: '' };
  }
}

export function setScreenTimeLimit(limitMinutes) {
  const state = getScreenTimeState();
  const next = { ...state, limitMinutes: Number(limitMinutes || 0) };
  try {
    localStorage.setItem(SCREEN_TIME_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function incrementScreenTimeMinute() {
  const state = getScreenTimeState();
  const next = {
    ...state,
    usedMinutes: state.usedMinutes + 1,
  };
  try {
    localStorage.setItem(SCREEN_TIME_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function unlockScreenTimeToday() {
  const state = getScreenTimeState();
  const next = {
    ...state,
    unlockedDate: state.date,
  };
  try {
    localStorage.setItem(SCREEN_TIME_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export const DAILY_MISSION_TEMPLATES = [
  {
    id: 'english',
    title: '1 Tema Bahasa Inggris',
    desc: 'Tambah kosakata & pengucapan baru',
    categoryId: 'english',
    icon: '🇬🇧',
    image: '/assets/images/categories/mission-english.webp',
  },
  {
    id: 'puzzle',
    title: '1 Puzzle Foto Real',
    desc: 'Latih fokus, memori visual & kesabaran',
    categoryId: 'game-puzzle',
    icon: '🧩',
    image: '/assets/images/categories/mission-puzzle.webp',
  },
  {
    id: 'logic',
    title: '1 Game Coding / Logika',
    desc: 'Asah berpikir runtut & pemecahan masalah',
    categoryId: 'game-coding',
    icon: '🤖',
    image: '/assets/images/categories/mission-logic.webp',
  },
];

export function getDailyMissionsState() {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(DAILY_MISSION_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && parsed.date === today && Array.isArray(parsed.completedIds)) {
      return parsed;
    }
  } catch {}
  return { date: today, completedIds: [] };
}

export function markDailyMissionDone(missionId) {
  const state = getDailyMissionsState();
  if (!state.completedIds.includes(missionId)) {
    state.completedIds = [...state.completedIds, missionId];
    try {
      localStorage.setItem(DAILY_MISSION_KEY, JSON.stringify(state));
    } catch {}
  }
  return state;
}

export function computeSkillReport(progress) {
  const words = progress?.learnedWords || [];
  const completed = progress?.completedModules || [];
  const stars = Number(progress?.stars || 0);

  let mandarinWords = 0;
  let englishWords = 0;
  words.forEach((w) => {
    if (/[\u4e00-\u9fff]/.test(w)) mandarinWords += 1;
    else englishWords += 1;
  });

  let puzzleSolvedCount = 0;
  try {
    const rawPuzzle = localStorage.getItem(PUZZLE_BEST_KEY);
    if (rawPuzzle) puzzleSolvedCount = Object.keys(JSON.parse(rawPuzzle)).length;
  } catch {}

  const countPrefix = (prefixes) =>
    completed.filter((id) => prefixes.some((p) => String(id).startsWith(p))).length;

  const englishMods = completed.filter(
    (id) =>
      !String(id).startsWith('mandarin') &&
      !String(id).startsWith('zh') &&
      !String(id).startsWith('math') &&
      !String(id).startsWith('coding') &&
      !String(id).startsWith('ws')
  ).length;
  const mandarinMods = countPrefix(['mandarin', 'zh']);
  const mathMods = countPrefix(['math', 'ws']);
  const codingMods = countPrefix(['coding']);

  const toPct = (raw, cap) => Math.min(100, Math.max(8, Math.round((raw / cap) * 100)));

  return [
    {
      id: 'english',
      label: 'Bahasa Inggris',
      scorePct: toPct(englishWords + englishMods * 6, 60),
      detail: `${englishWords} kata • ${englishMods} modul`,
      barClass: 'from-sky-400 to-blue-500',
    },
    {
      id: 'mandarin',
      label: 'Bahasa Mandarin',
      scorePct: toPct(mandarinWords + mandarinMods * 6, 40),
      detail: `${mandarinWords} Hanzi • ${mandarinMods} modul`,
      barClass: 'from-rose-400 to-red-500',
    },
    {
      id: 'logic',
      label: 'Angka & Logika',
      scorePct: toPct(mathMods * 8 + Math.floor(stars / 4), 40),
      detail: `${mathMods} aktivitas selesai`,
      barClass: 'from-amber-400 to-orange-500',
    },
    {
      id: 'coding',
      label: 'Coding & Pemecahan Masalah',
      scorePct: toPct(codingMods * 8 + Math.floor(stars / 5), 40),
      detail: `${codingMods} misi logika`,
      barClass: 'from-indigo-400 to-purple-500',
    },
    {
      id: 'creativity',
      label: 'Fokus & Kreativitas (Puzzle)',
      scorePct: toPct(puzzleSolvedCount * 15 + Math.floor(stars / 3), 45),
      detail: `${puzzleSolvedCount} rekor puzzle`,
      barClass: 'from-emerald-400 to-teal-500',
    },
  ];
}

export function downloadCertificatePng({
  childName = 'Si Kecil',
  stars = 0,
  completedCount = 0,
  wordsCount = 0,
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 850;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 1200, 850);
  grad.addColorStop(0, '#FFFBEB');
  grad.addColorStop(0.5, '#F0F9FF');
  grad.addColorStop(1, '#ECFDF5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 850);

  // Outer & Inner decorative borders
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 18;
  ctx.strokeRect(32, 32, 1136, 786);

  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 5;
  ctx.strokeRect(56, 56, 1088, 738);

  // Title ribbon
  ctx.fillStyle = '#0284C7';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('APPIN.ID • BINTANG BELAJAR ANAK CERDAS', 600, 130);

  ctx.fillStyle = '#1E293B';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('SERTIFIKAT PRESTASI', 600, 205);

  ctx.fillStyle = '#64748B';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Diberikan dengan bangga kepada:', 600, 275);

  // Child Name
  ctx.fillStyle = '#EA580C';
  ctx.font = 'bold 72px sans-serif';
  ctx.fillText(String(childName || 'Juara Cilik').toUpperCase(), 600, 370);

  // Underline
  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(300, 395);
  ctx.lineTo(900, 395);
  ctx.stroke();

  ctx.fillStyle = '#334155';
  ctx.font = '600 26px sans-serif';
  ctx.fillText(
    'Telah aktif belajar Bahasa Inggris, Mandarin, Logika & Puzzle di Appin.id',
    600,
    455
  );

  // Stat boxes
  const stats = [
    { label: 'TOTAL BINTANG', value: `⭐ ${stars}`, color: '#FEF3C7', border: '#F59E0B', text: '#B45309' },
    { label: 'MODUL SELESAI', value: `🏆 ${completedCount}`, color: '#D1FAE5', border: '#10B981', text: '#047857' },
    { label: 'KATA DIKUASAI', value: `📚 ${wordsCount}`, color: '#E0F2FE', border: '#0EA5E9', text: '#0369A1' },
  ];

  stats.forEach((st, idx) => {
    const x = 165 + idx * 305;
    const y = 515;
    ctx.fillStyle = st.color;
    ctx.strokeStyle = st.border;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(x, y, 260, 140, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = st.text;
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText(st.value, x + 130, y + 68);
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(st.label, x + 130, y + 108);
  });

  // Date & Footer
  const todayStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`Dicetak pada ${todayStr} • https://appin.id`, 600, 742);

  const link = document.createElement('a');
  const safeName = String(childName || 'anak').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.download = `sertifikat-appin-${safeName}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
