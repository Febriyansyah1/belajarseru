import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'public', 'data');
const MODULES_JSON_PATH = path.join(DATA_DIR, 'modules.json');

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const SERI_1_TOPICS = [
  ['Kelinci Kiko & Wortel', 'Kiko Carrots', '🥕', '🐰', '🥕'],
  ['Kue & Jajanan Pasar', 'Market Treats', '🧁', '🍩', '🍪'],
  ['Bunga di Taman Cerah', 'Garden Flowers', '🌸', '🌺', '🌷'],
  ['Buah Segar Keranjang', 'Fruit Basket', '🍓', '🍎', '🍊'],
  ['Bintang & Bulan Malam', 'Stars & Moon', '⭐', '🌟', '🌙'],
  ['Tupai & Kacang Ek', 'Squirrel Acorns', '🌰', '🐿️', '🍂'],
  ['Jam Berapa Pagi Ini?', 'Morning Clock', '⏰', '🕐', '☀️'],
  ['Ikan Warna di Kolam', 'Pond Fish', '🐠', '🐟', '🫧'],
  ['Balon Pesta Ulang Tahun', 'Party Balloons', '🎈', '🎁', '🎂'],
  ['Es Krim Musim Panas', 'Summer Ice Cream', '🍦', '🍨', '🍒'],
];

const SERI_2_TOPICS = [
  ['Titik Dino & Bayangan', 'Dino & Shadows', '🦕', 'dots-dino'],
  ['Titik Roket & Kue', 'Rocket & Cakes', '🚀', 'dots-rocket'],
  ['Titik Paus & Hewan', 'Whale & Animals', '🐳', 'dots-whale'],
  ['Titik Kucing & Bayangan', 'Cat & Shadows', '🐱', 'dots-cat'],
  ['Toko Kue Matcha', 'Matcha Bakery', '🍰', 'dots-dino'],
  ['Kebun Binatang Mini', 'Mini Zoo Match', '🦒', 'dots-whale'],
  ['Garis Kue Stroberi', 'Strawberry Line', '🍓', 'dots-cat'],
  ['Teka-Teki Bayangan Hutan', 'Forest Shadows', '🐘', 'dots-rocket'],
  ['Pesta Kue Warna-Warni', 'Cake Party Grid', '🧁', 'dots-whale'],
  ['Petualangan Titik Ajaib', 'Magic Dots Pack', '✨', 'dots-dino'],
];

const SERI_3_TOPICS = [
  ['Dokter & Vitamin Sehat', 'Doctor Vitamin Path', '🩺', 'doctor-hero', '💊', '🦠'],
  ['Labirin Buah Alpukat', 'Avocado Maze', '🥑', 'maze-explorer', '🥑', '🪨'],
  ['Misi Roket ke Planet', 'Rocket Planet Path', '🪐', 'dots-rocket', '🪐', '☄️'],
  ['Kelinci Cari Wortel', 'Bunny Carrot Maze', '🐰', 'bunny-kiko', '🥕', '💧'],
  ['Labirin Harta Bajak Laut', 'Pirate Treasure Maze', '💎', 'maze-explorer', '💎', '💣'],
  ['Dokter Cegah Kuman', 'Germ Shield Trace', '🛡️', 'doctor-hero', '❤️', '🦠'],
  ['Jelajah Hutan Jerapah', 'Giraffe Forest Maze', '🦒', 'animal-giraffe', '🌿', '🪨'],
  ['Gajah Menuju Sungai', 'Elephant River Path', '🐘', 'animal-elephant', '💧', '🌵'],
  ['Tupai Cari Kacang', 'Squirrel Acorn Maze', '🐿️', 'animal-squirrel', '🌰', '🦉'],
  ['Juara Labirin Pintar', 'Master Maze Pack', '🏆', 'maze-explorer', '🏆', '🔥'],
];

function buildDotCoords(levelNum, idx) {
  const count = levelNum === 1 ? 6 : levelNum === 2 ? 8 : levelNum === 3 ? 10 : 12;
  const pts = [];
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    const rx = 33 + ((i + idx) % 2) * 4;
    const ry = 33 + ((i + idx + 1) % 2) * 4;
    pts.push({
      x: Math.round(50 + Math.cos(angle) * rx),
      y: Math.round(50 + Math.sin(angle) * ry),
    });
  }
  return pts;
}

function buildStoryAddPage(levelNum, idx, [title, , icon, e1, e2]) {
  const maxBase = levelNum === 1 ? 3 : levelNum === 2 ? 5 : levelNum === 3 ? 9 : 12;
  const rows = [0, 1, 2].map((r) => {
    const left = 1 + ((idx + r) % maxBase);
    const right = 1 + ((idx + r * 2 + 1) % maxBase);
    const ans = left + right;
    const opts = Array.from(new Set([ans, ans + 1, Math.max(1, ans - 1)])).slice(0, 3);
    while (opts.length < 3) opts.push(ans + opts.length + 1);
    opts.sort((a, b) => a - b);
    const em = r % 2 === 0 ? e2 : icon;
    return {
      story: `Kiko punya ${left} ${em} lalu mendapat ${right} ${em} lagi. Berapa jumlahnya?`,
      left,
      right,
      leftEmoji: em,
      rightEmoji: em,
      answer: ans,
      options: opts,
    };
  });
  return {
    id: `p-add-${idx}`,
    type: 'story-add',
    title: `Cerita Hitung: ${title}`,
    subtitle: 'Ketuk gambar untuk menghitung, lalu pilih jumlahnya!',
    heroArt: 'bunny-kiko',
    heroName: 'Kiko',
    voicePrompt: `Yuk bantu Kiko menghitung benda di ${title}!`,
    rows,
  };
}

function buildCircleCountPage(levelNum, idx, [title, , icon, e1, e2]) {
  const maxC = levelNum === 1 ? 5 : levelNum === 2 ? 8 : 10;
  const cards = [0, 1, 2, 3].map((c) => {
    const count = 2 + ((idx + c * 2) % Math.max(3, maxC - 1));
    const opts = Array.from(new Set([count, count + 1, Math.max(1, count - 1)])).sort((a, b) => a - b);
    return {
      emoji: c % 2 === 0 ? icon : e2,
      count,
      options: opts,
    };
  });
  return {
    id: `p-circle-${idx}`,
    type: 'circle-count',
    title: `Hitung & Lingkari: ${title}`,
    voicePrompt: 'Hitung jumlah gambar di setiap kotak, lalu ketuk angka yang tepat!',
    cards,
  };
}

function buildClockPage(levelNum, idx) {
  const hours = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const clocks = [0, 1, 2, 3].map((c) => {
    const h = hours[(idx + c * 3) % 12];
    const m = levelNum === 1 ? 0 : levelNum === 2 ? (c % 2 === 0 ? 0 : 30) : [0, 15, 30, 45][c % 4];
    const fmt = (hr, mn) => `${String(hr).padStart(2, '0')}.${String(mn).padStart(2, '0')}`;
    const ans = fmt(h, m);
    const w1 = fmt((h % 12) + 1, m);
    const w2 = fmt(h, (m + 30) % 60);
    const opts = Array.from(new Set([ans, w1, w2])).sort();
    return { hour: h, minute: m, answer: ans, options: opts };
  });
  return {
    id: `p-clock-${idx}`,
    type: 'clock-read',
    title: 'Jam Berapa Sekarang?',
    voicePrompt: 'Amati jarum jam lalu pilih waktu yang tepat!',
    clocks,
  };
}

function buildConnectDotsPage(levelNum, idx, [title, , , revealArt]) {
  const dots = buildDotCoords(levelNum, idx);
  const nameMap = {
    'dots-dino': 'Dino Hijau',
    'dots-rocket': 'Roket Luar Angkasa',
    'dots-whale': 'Paus Biru',
    'dots-cat': 'Kucing Oren',
  };
  return {
    id: `p-dots-${idx}`,
    type: 'connect-dots',
    title: `Hubungkan Titik 1–${dots.length}`,
    revealArt: revealArt || 'dots-dino',
    revealName: nameMap[revealArt] || title,
    voicePrompt: `Hubungkan titik angka 1 sampai ${dots.length} untuk memunculkan gambar!`,
    dots,
  };
}

function buildShadowLinePage(levelNum, idx) {
  const pool = [
    { id: 'lion', label: 'Singa', artKey: 'animal-lion' },
    { id: 'giraffe', label: 'Jerapah', artKey: 'animal-giraffe' },
    { id: 'elephant', label: 'Gajah', artKey: 'animal-elephant' },
    { id: 'squirrel', label: 'Tupai', artKey: 'animal-squirrel' },
    { id: 'monkey', label: 'Monyet', artKey: 'animal-monkey' },
    { id: 'penguin', label: 'Penguin', artKey: 'animal-penguin' },
  ];
  const count = levelNum === 1 ? 3 : levelNum === 2 ? 4 : 5;
  const picked = [];
  for (let i = 0; i < count; i += 1) {
    picked.push(pool[(idx + i) % pool.length]);
  }
  // Rotate rightItems deterministically so pairs aren't straight across
  const rightItems = [...picked.slice(1), picked[0]];
  return {
    id: `p-shadow-${idx}`,
    type: 'shadow-line',
    title: 'Tarik Garis ke Bayangannya',
    voicePrompt: 'Tarik garis dari gambar hewan ke bayangan hitam yang cocok!',
    leftItems: picked,
    rightItems,
  };
}

function buildMatch3Page(levelNum, idx) {
  const cakes = ['cake-matcha', 'cake-berry', 'cake-strawberry', 'cake-mango'];
  const size = levelNum >= 3 ? 5 : 4;
  // Build deterministic grid with at least 2 clear 3-in-a-row lines
  const grid = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (__, c) => cakes[(r + c + idx) % cakes.length])
  );
  // Inject 2 guaranteed straight 3-in-a-row lines
  const cA = cakes[idx % cakes.length];
  const cB = cakes[(idx + 1) % cakes.length];
  grid[0][0] = cA;
  grid[0][1] = cA;
  grid[0][2] = cA;
  grid[1][size - 1] = cB;
  grid[2][size - 1] = cB;
  grid[3][size - 1] = cB;

  return {
    id: `p-match3-${idx}`,
    type: 'match3-line',
    title: 'Tarik Garis 3 Kue yang Sama',
    voicePrompt: 'Tarik garis lurus menghubungkan 3 kue yang sama!',
    grid,
    targetLines: levelNum === 1 ? 1 : 2,
  };
}

function buildMazeDrawPage(levelNum, idx, [title, , , heroArt, targetEmoji]) {
  const presets = {
    1: [
      [
        [0, 0, 1, 0, 0],
        [1, 0, 1, 0, 1],
        [1, 0, 0, 0, 1],
        [1, 1, 1, 0, 1],
        [0, 0, 0, 0, 0],
      ],
      [
        [0, 1, 0, 0, 0],
        [0, 1, 0, 1, 0],
        [0, 0, 0, 1, 0],
        [1, 1, 0, 1, 0],
        [0, 0, 0, 0, 0],
      ],
    ],
    2: [
      [
        [0, 0, 0, 1, 0, 0],
        [1, 1, 0, 1, 0, 1],
        [0, 0, 0, 0, 0, 1],
        [0, 1, 1, 1, 0, 0],
        [0, 0, 0, 1, 1, 0],
        [1, 1, 0, 0, 0, 0],
      ],
      [
        [0, 1, 0, 0, 0, 0],
        [0, 1, 0, 1, 1, 0],
        [0, 0, 0, 1, 0, 0],
        [1, 1, 0, 0, 0, 1],
        [0, 0, 0, 1, 0, 0],
        [0, 1, 1, 1, 1, 0],
      ],
    ],
  };
  const bank = levelNum === 1 ? presets[1] : presets[2];
  const grid = bank[idx % bank.length];
  return {
    id: `p-maze-${idx}`,
    type: 'maze-draw',
    title: `Labirin: ${title}`,
    heroArt: heroArt || 'maze-explorer',
    targetEmoji: targetEmoji || '🥑',
    targetName: title,
    voicePrompt: `Tarik jalan atau ketuk kotak untuk melewati labirin ${title}!`,
    grid,
    start: { r: 0, c: 0 },
    goal: { r: grid.length - 1, c: grid[0].length - 1 },
  };
}

function buildTraceCurvePage(levelNum, idx, [title, , , heroArt, targetEmoji, obsEmoji]) {
  const waypoints =
    idx % 2 === 0
      ? [
          { x: 14, y: 76, icon: targetEmoji || '💊' },
          { x: 36, y: 26, icon: targetEmoji || '💊' },
          { x: 60, y: 74, icon: targetEmoji || '💊' },
          { x: 84, y: 26, icon: '🏆' },
        ]
      : [
          { x: 14, y: 28, icon: targetEmoji || '💊' },
          { x: 38, y: 76, icon: targetEmoji || '💊' },
          { x: 64, y: 28, icon: targetEmoji || '💊' },
          { x: 86, y: 72, icon: '🏆' },
        ];
  return {
    id: `p-trace-${idx}`,
    type: 'trace-curve',
    title: `Ikuti Jalur: ${title}`,
    heroArt: heroArt || 'doctor-hero',
    voicePrompt: `Ikuti jalur melengkung bersama pahlawan menuju tujuan!`,
    waypoints,
    obstacles: [
      { x: 36, y: idx % 2 === 0 ? 68 : 34, icon: obsEmoji || '🦠' },
      { x: 62, y: idx % 2 === 0 ? 32 : 70, icon: obsEmoji || '🦠' },
    ],
  };
}

const LEVELS = [
  {
    levelNum: 1,
    levelLabel: 'Level 1 • Dasar (2–3 Thn)',
    colors: [
      ['from-amber-300 to-orange-400', 'border-orange-500'],
      ['from-sky-300 to-cyan-400', 'border-cyan-500'],
      ['from-pink-300 to-rose-400', 'border-rose-500'],
    ],
  },
  {
    levelNum: 2,
    levelLabel: 'Level 2 • Menengah (4–6 Thn)',
    colors: [
      ['from-emerald-300 to-teal-400', 'border-teal-500'],
      ['from-purple-300 to-indigo-400', 'border-indigo-500'],
      ['from-amber-300 to-yellow-400', 'border-yellow-500'],
    ],
  },
  {
    levelNum: 3,
    levelLabel: 'Level 3 • Sulit (7–9 Thn)',
    colors: [
      ['from-indigo-300 to-blue-400', 'border-blue-500'],
      ['from-rose-300 to-pink-400', 'border-pink-500'],
      ['from-teal-300 to-emerald-400', 'border-emerald-500'],
    ],
  },
  {
    levelNum: 4,
    levelLabel: 'Level 4 • Kompleks (10–12 Thn)',
    colors: [
      ['from-violet-300 to-purple-500', 'border-purple-600'],
      ['from-amber-300 to-rose-400', 'border-rose-500'],
      ['from-cyan-300 to-sky-500', 'border-sky-600'],
    ],
  },
];

function main() {
  const existingModules = JSON.parse(fs.readFileSync(MODULES_JSON_PATH, 'utf8'));
  const nonWs = existingModules.filter((m) => m.category !== 'worksheet');

  const wsEntries = [];
  let createdFiles = 0;

  for (const lvl of LEVELS) {
    let idxInLevel = 0;
    const seriesBuckets = [
      ['Seri 1', SERI_1_TOPICS, (i, t) => [buildStoryAddPage(lvl.levelNum, i, t), buildCircleCountPage(lvl.levelNum, i, t), buildClockPage(lvl.levelNum, i)]],
      ['Seri 2', SERI_2_TOPICS, (i, t) => [buildConnectDotsPage(lvl.levelNum, i, t), buildShadowLinePage(lvl.levelNum, i), buildMatch3Page(lvl.levelNum, i)]],
      ['Seri 3', SERI_3_TOPICS, (i, t) => [buildTraceCurvePage(lvl.levelNum, i, t), buildMazeDrawPage(lvl.levelNum, i, t), buildCircleCountPage(lvl.levelNum, i, [t[0], t[1], t[2], t[2], t[4]])]],
    ];

    for (const [seriesName, topics, buildPages] of seriesBuckets) {
      topics.forEach((topicTuple) => {
        const [title, subtitle, icon] = topicTuple;
        const id = `ws-l${lvl.levelNum}-${idxInLevel + 1}-${slugify(subtitle)}`;
        const fileName = `modul-${id}.json`;
        const dataUrl = `/data/${fileName}`;
        const [color, borderColor] = lvl.colors[idxInLevel % lvl.colors.length];

        const pages = buildPages(idxInLevel, topicTuple);
        const doc = {
          id,
          category: 'worksheet',
          levelNum: lvl.levelNum,
          series: seriesName,
          title,
          titleEn: subtitle,
          introId: `Ayo kerjakan lembar aktivitas ${title}!`,
          pages,
        };

        fs.writeFileSync(path.join(DATA_DIR, fileName), JSON.stringify(doc, null, 2));
        createdFiles += 1;

        wsEntries.push({
          id,
          category: 'worksheet',
          categoryTitle: 'Worksheet Pintar',
          categoryIcon: '✏️',
          level: lvl.levelLabel,
          levelNum: lvl.levelNum,
          series: seriesName,
          title,
          subtitle,
          description: `${seriesName}: ${title} — aktivitas sentuh & tarik garis modern!`,
          dataUrl,
          icon,
          color,
          borderColor,
          isPremium: idxInLevel >= 2,
          comingSoon: false,
        });

        idxInLevel += 1;
      });
    }
  }

  const combined = [...nonWs, ...wsEntries];
  fs.writeFileSync(MODULES_JSON_PATH, JSON.stringify(combined, null, 2));
  console.log(`Generated ${createdFiles} worksheet module JSON files. Total modules: ${combined.length}`);
}

main();
