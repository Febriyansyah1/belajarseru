import React, { useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Lock,
  RotateCcw,
  Lightbulb,
  Shuffle,
  Trophy,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { playPop, playDing, playBoing, playCollectStar, playWinFanfare } from '../../utils/sfx';
import { speak, stopSpeech } from '../../utils/speech';
import { isLicenseUnlocked } from '../../utils/license';
import { getArtUrl } from '../../utils/worksheetArt';

function makeStickerSvg(bg, border, emoji) {
  const safe = String(emoji).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><circle cx='64' cy='64' r='54' fill='${bg}' stroke='${border}' stroke-width='6'/><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='64'>${safe}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const MATCH3_THEMES = [
  {
    id: 'cake-party',
    title: 'Kue Potong Manis',
    subtitle: 'Cocokkan 3 kue rasa yang sama!',
    cardBg: 'from-pink-100 to-amber-100',
    cardBorder: 'border-pink-400',
    boardBorder: 'border-pink-300',
    items: [
      { id: 'matcha', label: 'Matcha', artKey: 'cake-matcha' },
      { id: 'berry', label: 'Berry', artKey: 'cake-berry' },
      { id: 'strawberry', label: 'Stroberi', artKey: 'cake-strawberry' },
      { id: 'mango', label: 'Mangga', artKey: 'cake-mango' },
    ],
  },
  {
    id: 'zoo-friends',
    title: 'Hewan Rimba Lucu',
    subtitle: 'Garis 3 hewan yang kembar!',
    cardBg: 'from-emerald-100 to-sky-100',
    cardBorder: 'border-emerald-400',
    boardBorder: 'border-emerald-300',
    items: [
      { id: 'giraffe', label: 'Jerapah', artKey: 'animal-giraffe' },
      { id: 'elephant', label: 'Gajah', artKey: 'animal-elephant' },
      { id: 'lion', label: 'Singa', artKey: 'animal-lion' },
      { id: 'monkey', label: 'Monyet', artKey: 'animal-monkey' },
    ],
  },
  {
    id: 'cute-pets',
    title: 'Kelinci & Sahabat',
    subtitle: 'Kiko, tupai, kucing, penguin!',
    cardBg: 'from-amber-100 to-orange-100',
    cardBorder: 'border-orange-400',
    boardBorder: 'border-amber-300',
    items: [
      { id: 'bunny', label: 'Kelinci', artKey: 'bunny-kiko' },
      { id: 'squirrel', label: 'Tupai', artKey: 'animal-squirrel' },
      { id: 'cat', label: 'Kucing', artKey: 'dots-cat' },
      { id: 'penguin', label: 'Penguin', artKey: 'animal-penguin' },
    ],
  },
  {
    id: 'ocean-dino',
    title: 'Dino & Dunia Laut',
    subtitle: 'Dino, paus, roket, kupu-kupu!',
    cardBg: 'from-sky-100 to-indigo-100',
    cardBorder: 'border-sky-400',
    boardBorder: 'border-sky-300',
    items: [
      { id: 'dino', label: 'Dino', artKey: 'dots-dino' },
      { id: 'whale', label: 'Paus', artKey: 'dots-whale' },
      { id: 'rocket', label: 'Roket', artKey: 'dots-rocket' },
      { id: 'butterfly', label: 'Kupu-kupu', artKey: 'animal-butterfly' },
    ],
  },
  {
    id: 'fruits-fresh',
    title: 'Buah Segar Ceria',
    subtitle: 'Alpukat, stroberi, semangka, pisang!',
    cardBg: 'from-lime-100 to-emerald-100',
    cardBorder: 'border-lime-500',
    boardBorder: 'border-lime-300',
    items: [
      { id: 'avocado', label: 'Alpukat', imgUrl: makeStickerSvg('#dcfce7', '#22c55e', '🥑') },
      { id: 'strawberry', label: 'Stroberi', imgUrl: makeStickerSvg('#ffe4e6', '#f43f5e', '🍓') },
      { id: 'melon', label: 'Semangka', imgUrl: makeStickerSvg('#fef9c3', '#eab308', '🍉') },
      { id: 'banana', label: 'Pisang', imgUrl: makeStickerSvg('#fef3c7', '#f59e0b', '🍌') },
    ],
  },
  {
    id: 'space-galaxy',
    title: 'Roket & Planet',
    subtitle: 'Tarik garis benda antariksa!',
    cardBg: 'from-indigo-100 to-purple-100',
    cardBorder: 'border-indigo-400',
    boardBorder: 'border-indigo-300',
    items: [
      { id: 'rocket', label: 'Roket', artKey: 'dots-rocket' },
      { id: 'planet', label: 'Planet', imgUrl: makeStickerSvg('#ede9fe', '#8b5cf6', '🪐') },
      { id: 'star', label: 'Bintang', imgUrl: makeStickerSvg('#fef9c3', '#f59e0b', '🌟') },
      { id: 'ufo', label: 'UFO', imgUrl: makeStickerSvg('#e0f2fe', '#0ea5e9', '🛸') },
    ],
  },
  {
    id: 'vehicles-city',
    title: 'Mobil & Kendaraan',
    subtitle: 'Mobil, pemadam, kereta, pesawat!',
    cardBg: 'from-cyan-100 to-blue-100',
    cardBorder: 'border-blue-400',
    boardBorder: 'border-blue-300',
    items: [
      { id: 'car', label: 'Mobil', imgUrl: makeStickerSvg('#fee2e2', '#ef4444', '🚗') },
      { id: 'fire', label: 'Pemadam', imgUrl: makeStickerSvg('#ffedd5', '#f97316', '🚒') },
      { id: 'train', label: 'Kereta', imgUrl: makeStickerSvg('#dcfce7', '#10b981', '🚂') },
      { id: 'plane', label: 'Pesawat', imgUrl: makeStickerSvg('#e0f2fe', '#0284c7', '✈️') },
    ],
  },
  {
    id: 'snacks-yummy',
    title: 'Jajanan & Es Krim',
    subtitle: 'Donat, es krim, cupcake, biskuit!',
    cardBg: 'from-rose-100 to-yellow-100',
    cardBorder: 'border-rose-400',
    boardBorder: 'border-rose-300',
    items: [
      { id: 'donut', label: 'Donat', imgUrl: makeStickerSvg('#fce7f3', '#ec4899', '🍩') },
      { id: 'icecream', label: 'Es Krim', imgUrl: makeStickerSvg('#e0f2fe', '#38bdf8', '🍦') },
      { id: 'cupcake', label: 'Cupcake', imgUrl: makeStickerSvg('#ede9fe', '#a855f7', '🧁') },
      { id: 'cookie', label: 'Biskuit', imgUrl: makeStickerSvg('#fef3c7', '#d97706', '🍪') },
    ],
  },
  {
    id: 'doctor-care',
    title: 'Klinik Dokter Cilik',
    subtitle: 'Dokter, vitamin, stetoskop, plester!',
    cardBg: 'from-sky-100 to-teal-100',
    cardBorder: 'border-teal-400',
    boardBorder: 'border-teal-300',
    items: [
      { id: 'doc', label: 'Dokter', artKey: 'doctor-hero' },
      { id: 'pill', label: 'Vitamin', imgUrl: makeStickerSvg('#fee2e2', '#ef4444', '💊') },
      { id: 'steth', label: 'Stetoskop', imgUrl: makeStickerSvg('#e0f2fe', '#0284c7', '🩺') },
      { id: 'band', label: 'Plester', imgUrl: makeStickerSvg('#fef3c7', '#f59e0b', '🩹') },
    ],
  },
  {
    id: 'garden-bugs',
    title: 'Taman Bunga & Lebah',
    subtitle: 'Lebah, kepik, bunga, semanggi!',
    cardBg: 'from-yellow-100 to-green-100',
    cardBorder: 'border-amber-400',
    boardBorder: 'border-emerald-300',
    items: [
      { id: 'bee', label: 'Lebah', imgUrl: makeStickerSvg('#fef9c3', '#eab308', '🐝') },
      { id: 'ladybug', label: 'Kepik', imgUrl: makeStickerSvg('#ffe4e6', '#e11d48', '🐞') },
      { id: 'flower', label: 'Bunga', imgUrl: makeStickerSvg('#fce7f3', '#ec4899', '🌸') },
      { id: 'butterfly', label: 'Kupu', artKey: 'animal-butterfly' },
    ],
  },
];

const MATCH3_LEVELS = [
  { levelNum: 1, id: 'dasar', label: '🌱 Dasar', rows: 4, cols: 4, targetLines: 2, variantCount: 3 },
  { levelNum: 2, id: 'menengah', label: '🚀 Menengah', rows: 5, cols: 5, targetLines: 3, variantCount: 4 },
  { levelNum: 3, id: 'sulit', label: '⚡ Sulit', rows: 6, cols: 6, targetLines: 4, variantCount: 4 },
  { levelNum: 4, id: 'tersulit', label: '👑 Tersulit', rows: 7, cols: 6, targetLines: 5, variantCount: 4 },
];

const LINE_COLORS = ['#10b981', '#0ea5e9', '#ec4899', '#f59e0b', '#8b5cf6'];

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seedNum) {
  let a = seedNum || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function findAllValidLines(grid) {
  const rows = grid.length;
  const cols = grid[0]?.length || 0;
  const lines = [];
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const val = grid[r][c];
      if (!val) continue;
      for (const [dr, dc] of dirs) {
        const r2 = r + dr;
        const c2 = c + dc;
        const r3 = r + dr * 2;
        const c3 = c + dc * 2;
        if (r3 >= 0 && r3 < rows && c3 >= 0 && c3 < cols) {
          if (grid[r2][c2] === val && grid[r3][c3] === val) {
            const cells = [
              { r, c },
              { r: r2, c: c2 },
              { r: r3, c: c3 },
            ].sort((a, b) => (a.r !== b.r ? a.r - b.r : a.c - b.c));
            lines.push({
              key: cells.map((p) => `${p.r},${p.c}`).join('-'),
              cells,
            });
          }
        }
      }
    }
  }
  return lines;
}

function buildMatch3Grid(seedStr, theme, levelCfg) {
  const { rows, cols, targetLines, variantCount } = levelCfg;
  const rng = makeRng(hashSeed(`${seedStr}-lv${levelCfg.levelNum}`));
  const activeItems = theme.items.slice(0, variantCount);

  // Fill randomly then plant guaranteed distinct straight lines so targetLines is always reachable
  const grid = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => activeItems[Math.floor(rng() * activeItems.length)].id)
  );

  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  const planted = [];
  const usedCells = new Set();

  for (let attempt = 0; attempt < 200 && planted.length < targetLines + 1; attempt += 1) {
    const r = Math.floor(rng() * rows);
    const c = Math.floor(rng() * cols);
    const [dr, dc] = dirs[Math.floor(rng() * dirs.length)];
    const cells = [
      { r, c },
      { r: r + dr, c: c + dc },
      { r: r + dr * 2, c: c + dc * 2 },
    ];
    const inBounds = cells.every((p) => p.r >= 0 && p.r < rows && p.c >= 0 && p.c < cols);
    if (!inBounds) continue;
    if (cells.some((p) => usedCells.has(`${p.r},${p.c}`))) continue;

    const chosenItem = activeItems[planted.length % activeItems.length];
    cells.forEach((p) => {
      grid[p.r][p.c] = chosenItem.id;
      usedCells.add(`${p.r},${p.c}`);
    });
    planted.push(cells);
  }

  return grid;
}

function isThreeInLine(cells) {
  if (cells.length !== 3) return false;
  const sorted = [...cells].sort((a, b) => (a.r !== b.r ? a.r - b.r : a.c - b.c));
  const dr1 = sorted[1].r - sorted[0].r;
  const dc1 = sorted[1].c - sorted[0].c;
  const dr2 = sorted[2].r - sorted[1].r;
  const dc2 = sorted[2].c - sorted[1].c;
  return dr1 === dr2 && dc1 === dc2 && Math.abs(dr1) <= 1 && Math.abs(dc1) <= 1;
}

function resolveItemImg(item) {
  if (!item) return null;
  if (item.imgUrl) return item.imgUrl;
  if (item.artKey) return getArtUrl(item.artKey);
  return null;
}

export default function CodingMatch3GridGame({ childName = 'Teman', onBack, onLockedClick }) {
  const [selectedTheme, setSelectedTheme] = useState(null);
  const [levelNum, setLevelNum] = useState(1);
  const [roundSeed, setRoundSeed] = useState(1);

  const [selectedCells, setSelectedCells] = useState([]);
  const [foundLines, setFoundLines] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [shakeBoard, setShakeBoard] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const unlocked = isLicenseUnlocked();
  const levelCfg = MATCH3_LEVELS.find((l) => l.levelNum === levelNum) || MATCH3_LEVELS[0];

  const grid = useMemo(() => {
    if (!selectedTheme) return [];
    return buildMatch3Grid(`${selectedTheme.id}-r${roundSeed}`, selectedTheme, levelCfg);
  }, [selectedTheme, roundSeed, levelCfg]);

  const allValidLines = useMemo(() => findAllValidLines(grid), [grid]);
  const goalCount = Math.min(levelCfg.targetLines, Math.max(1, allValidLines.length));
  const isDone = selectedTheme && foundLines.length >= goalCount;

  const hintLine = useMemo(() => {
    const foundKeys = new Set(foundLines.map((l) => l.key));
    return allValidLines.find((l) => !foundKeys.has(l.key)) || allValidLines[0];
  }, [allValidLines, foundLines]);

  const resetRound = useCallback(() => {
    setSelectedCells([]);
    setFoundLines([]);
    setIsDragging(false);
    setShakeBoard(false);
    setShowHint(levelNum === 1);
  }, [levelNum]);

  useEffect(() => {
    if (!selectedTheme) return undefined;
    resetRound();
    speak(
      `Ayo ${childName}, tarik garis lurus 3 gambar ${selectedTheme.title} yang sama!`,
      { lang: 'id-ID', rate: 0.98, pitch: 1.24 }
    );
    return () => stopSpeech();
  }, [selectedTheme, levelNum, roundSeed, childName, resetRound]);

  const validateSelection = useCallback(
    (cells) => {
      if (cells.length !== 3) return;
      const vals = cells.map(({ r, c }) => grid[r]?.[c]);
      const sameType = vals[0] && vals[0] === vals[1] && vals[1] === vals[2];
      if (sameType && isThreeInLine(cells)) {
        const sorted = [...cells].sort((a, b) => (a.r !== b.r ? a.r - b.r : a.c - b.c));
        const key = sorted.map((p) => `${p.r},${p.c}`).join('-');
        if (foundLines.some((l) => l.key === key)) {
          setSelectedCells([]);
          return;
        }
        playCollectStar();
        confetti({ particleCount: 50, spread: 65, origin: { y: 0.65 } });
        const next = [...foundLines, { key, cells: sorted }];
        setFoundLines(next);
        setSelectedCells([]);

        if (next.length >= goalCount) {
          playWinFanfare();
          confetti({ particleCount: 95, spread: 80, origin: { y: 0.6 } });
          speak(`Hebat sekali ${childName}! Semua garis lurus berhasil ditemukan!`, {
            lang: 'id-ID',
            rate: 1.0,
            pitch: 1.32,
          });
        } else {
          playDing();
        }
      } else {
        playBoing();
        setShakeBoard(true);
        setSelectedCells([]);
        setTimeout(() => setShakeBoard(false), 400);
      }
    },
    [grid, foundLines, goalCount, childName]
  );

  const addCell = (r, c) => {
    if (isDone) return;
    if (selectedCells.some((p) => p.r === r && p.c === c)) {
      if (!isDragging) {
        // Tap same tile again to unselect
        playPop();
        setSelectedCells((prev) => prev.filter((p) => !(p.r === r && p.c === c)));
      }
      return;
    }
    playPop();
    const next = [...selectedCells, { r, c }];
    if (next.length === 3) {
      setIsDragging(false);
      validateSelection(next);
    } else {
      setSelectedCells(next);
    }
  };

  const handlePointerMove = (e) => {
    if (!isDragging || isDone) return;
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-m3-cell]');
    if (!el) return;
    const [r, c] = el.getAttribute('data-m3-cell').split(',').map(Number);
    if (!selectedCells.some((p) => p.r === r && p.c === c)) {
      addCell(r, c);
    }
  };

  // GALLERY VIEW: Illustrated Picture Themes
  if (!selectedTheme) {
    return (
      <div className="w-full max-w-4xl mx-auto space-y-4 animate-pop-in">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white/95 border-3 border-pink-300 rounded-3xl p-3.5 shadow-xs">
          <button
            type="button"
            onClick={() => {
              playPop();
              onBack?.();
            }}
            className="rounded-full bg-sky-100 border-2 border-sky-300 px-3.5 py-1.5 text-xs sm:text-sm font-bold text-sky-700 flex items-center gap-1 hover:bg-sky-200 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Pilih Game
          </button>

          <div className="text-center flex-1 min-w-[180px]">
            <h3 className="text-base sm:text-xl font-extrabold text-slate-800 flex items-center justify-center gap-1.5">
              <span>🖍️</span>
              <span>Ayo Menarik Garis — Pilih Gambar!</span>
            </h3>
            <p className="text-xs font-semibold text-slate-500">
              Garis lurus 3 gambar yang serupa (mendatar, tegak, atau miring)!
            </p>
          </div>
        </div>

        {/* 4 Level Selector */}
        <div className="bg-white/95 border-3 border-amber-300 rounded-3xl p-3 shadow-xs flex flex-wrap items-center justify-center gap-2">
          {MATCH3_LEVELS.map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              onClick={() => {
                playPop();
                setLevelNum(lvl.levelNum);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-extrabold border-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                levelNum === lvl.levelNum
                  ? 'bg-amber-400 border-amber-600 text-amber-950 shadow-sm scale-105'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-amber-50'
              }`}
            >
              <span>{lvl.label}</span>
              <span className="text-[10px] bg-white/85 text-slate-700 px-1.5 py-0.5 rounded-full border border-slate-200">
                {lvl.rows}×{lvl.cols} • {lvl.targetLines} Garis
              </span>
            </button>
          ))}
        </div>

        {/* Illustrated Picture Theme Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
          {MATCH3_THEMES.map((theme, idx) => {
            const isLocked = !unlocked && idx >= 2;
            const previewItems = theme.items.slice(0, 3);
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => {
                  if (isLocked) {
                    onLockedClick?.();
                    return;
                  }
                  playPop();
                  setSelectedTheme(theme);
                  setRoundSeed(1);
                }}
                style={{ animationDelay: `${(idx % 5) * 0.22}s` }}
                className={`relative rounded-3xl border-4 border-b-8 p-3 text-center shadow-md transition-all flex flex-col items-center justify-between gap-2 cursor-pointer ${
                  isLocked
                    ? 'bg-slate-100 border-slate-300 opacity-85 hover:scale-[1.02]'
                    : `bg-gradient-to-br ${theme.cardBg} ${theme.cardBorder} animate-float-slow hover:scale-[1.04] active:translate-y-1 active:border-b-4`
                }`}
              >
                {isLocked ? (
                  <span className="absolute top-2 right-2 w-7 h-7 rounded-full bg-amber-400 border-2 border-white text-amber-950 flex items-center justify-center shadow">
                    <Lock className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                ) : (
                  <span className="absolute top-2 right-2.5 text-sm animate-tap-finger pointer-events-none" aria-hidden="true">
                    👆
                  </span>
                )}

                <div className="flex items-center justify-center -space-x-2 pt-2">
                  {previewItems.map((it) => {
                    const src = resolveItemImg(it);
                    return (
                      <div
                        key={it.id}
                        className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white border-2 border-white shadow-sm p-1 flex items-center justify-center overflow-hidden"
                      >
                        {src && <img src={src} alt={it.label} className="w-full h-full object-contain" />}
                      </div>
                    );
                  })}
                </div>

                <div>
                  <div className="text-xs sm:text-sm font-extrabold text-slate-800 leading-tight">
                    {theme.title}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-600 mt-0.5 leading-tight">
                    {theme.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // PLAY VIEW
  const { rows, cols } = levelCfg;
  const itemMap = new Map(selectedTheme.items.map((it) => [it.id, it]));

  return (
    <div className="w-full max-w-2xl mx-auto space-y-3.5 animate-pop-in">
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white/95 border-3 border-pink-300 rounded-3xl p-3 shadow-xs">
        <button
          type="button"
          onClick={() => {
            playPop();
            stopSpeech();
            setSelectedTheme(null);
          }}
          className="rounded-full bg-sky-100 border-2 border-sky-300 px-3.5 py-1.5 text-xs sm:text-sm font-bold text-sky-700 flex items-center gap-1 hover:bg-sky-200 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Ganti Gambar
        </button>

        <button
          type="button"
          onClick={() => {
            playPop();
            speak('Garislah tiga gambar yang serupa dengan garis lurus!', {
              lang: 'id-ID',
              rate: 0.98,
            });
          }}
          className="inline-flex items-center gap-1.5 bg-pink-50 border-2 border-pink-300 rounded-full px-3 py-1 text-xs sm:text-sm font-extrabold text-slate-800 cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5 text-pink-500 animate-pulse" />
          <span>{selectedTheme.title}</span>
        </button>

        <div className="flex items-center gap-1.5">
          <span className="bg-pink-100 border-2 border-pink-300 rounded-full px-3 py-1 text-xs font-extrabold text-pink-700">
            {foundLines.length}/{goalCount} Garis
          </span>

          <button
            type="button"
            onClick={() => {
              playPop();
              setShowHint((h) => !h);
            }}
            className={`px-3 py-1 rounded-full text-xs font-bold border-2 flex items-center gap-1 cursor-pointer ${
              showHint
                ? 'bg-amber-300 border-amber-500 text-amber-950'
                : 'bg-white border-amber-300 text-amber-800'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            Petunjuk
          </button>

          <button
            type="button"
            onClick={() => {
              playPop();
              setRoundSeed((s) => s + 1);
            }}
            title="Acak papan baru"
            className="px-2.5 py-1 rounded-full text-xs font-bold border-2 bg-indigo-50 border-indigo-300 text-indigo-700 flex items-center gap-1 hover:bg-indigo-100 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              playPop();
              resetRound();
            }}
            aria-label="Ulangi"
            className="w-8 h-8 rounded-full bg-rose-100 border-2 border-rose-300 text-rose-600 flex items-center justify-center hover:bg-rose-200 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Level Switcher */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 bg-white/90 border-2 border-sky-200 rounded-2xl p-2 shadow-xs">
        {MATCH3_LEVELS.map((lvl) => (
          <button
            key={lvl.id}
            type="button"
            onClick={() => {
              playPop();
              setLevelNum(lvl.levelNum);
            }}
            className={`rounded-full px-3 py-1 text-xs font-bold border-2 cursor-pointer transition-all ${
              levelNum === lvl.levelNum
                ? 'bg-amber-400 border-amber-600 text-amber-950 shadow-xs'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-amber-50'
            }`}
          >
            {lvl.label} ({lvl.rows}×{lvl.cols})
          </button>
        ))}
      </div>

      {/* Grid Arena */}
      <div
        onPointerMove={handlePointerMove}
        onPointerUp={() => setIsDragging(false)}
        onPointerCancel={() => setIsDragging(false)}
        className={`relative bg-white/95 border-4 ${selectedTheme.boardBorder} border-b-8 rounded-3xl p-3 sm:p-5 shadow-xl touch-none select-none text-center ${
          shakeBoard ? 'animate-shake' : ''
        }`}
      >
        <p className="text-xs sm:text-sm font-bold text-slate-600 mb-3">
          ✏️ Geser jari atau ketuk <strong>3 gambar kembar</strong> yang sejajar lurus!
        </p>

        {isDone ? (
          <div className="py-6 px-4 bg-gradient-to-br from-amber-50 to-pink-50 rounded-3xl border-3 border-amber-300 space-y-4 animate-pop-in">
            <Trophy className="w-16 h-16 text-amber-500 mx-auto animate-bounce" />
            <div>
              <h4 className="text-2xl font-extrabold text-slate-800">
                Keren Sekali, {childName}!
              </h4>
              <p className="text-sm font-semibold text-slate-600 mt-1">
                Berhasil menarik <strong>{goalCount} garis lurus</strong> pada tema{' '}
                <strong>{selectedTheme.title}</strong>!
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {levelNum < 4 && (
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setLevelNum((l) => Math.min(4, l + 1));
                  }}
                  className="rounded-full bg-amber-400 border-3 border-amber-600 border-b-6 px-5 py-2 text-amber-950 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer hover:scale-105"
                >
                  <Sparkles className="w-4 h-4" />
                  Naik Level {levelNum + 1}!
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  playPop();
                  setRoundSeed((s) => s + 1);
                }}
                className="rounded-full bg-emerald-400 border-3 border-emerald-600 border-b-6 px-5 py-2 text-white font-extrabold text-sm flex items-center gap-1.5 cursor-pointer hover:scale-105"
              >
                <Shuffle className="w-4 h-4" />
                Main Papan Baru
              </button>
              <button
                type="button"
                onClick={() => {
                  playPop();
                  setSelectedTheme(null);
                }}
                className="rounded-full bg-sky-100 border-2 border-sky-300 px-4 py-2 text-sky-800 font-bold text-sm cursor-pointer hover:bg-sky-200"
              >
                🖼️ Gambar Lain
              </button>
            </div>
          </div>
        ) : (
          <div
            className="relative w-full max-w-[390px] mx-auto"
            style={{ aspectRatio: `${cols} / ${rows}` }}
          >
            {/* SVG Straight Line Overlay */}
            <svg
              viewBox={`0 0 ${cols * 100} ${rows * 100}`}
              className="pointer-events-none absolute inset-0 w-full h-full z-20"
            >
              {foundLines.map((line, idx) => {
                const first = line.cells[0];
                const last = line.cells[2];
                return (
                  <line
                    key={line.key}
                    x1={first.c * 100 + 50}
                    y1={first.r * 100 + 50}
                    x2={last.c * 100 + 50}
                    y2={last.r * 100 + 50}
                    stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                    strokeWidth="12"
                    strokeLinecap="round"
                    opacity="0.88"
                  />
                );
              })}

              {selectedCells.length === 2 && (
                <line
                  x1={selectedCells[0].c * 100 + 50}
                  y1={selectedCells[0].r * 100 + 50}
                  x2={selectedCells[1].c * 100 + 50}
                  y2={selectedCells[1].r * 100 + 50}
                  stroke="#f59e0b"
                  strokeWidth="10"
                  strokeDasharray="12 10"
                  strokeLinecap="round"
                  opacity="0.85"
                />
              )}
            </svg>

            <div
              className="grid gap-1 sm:gap-1.5 w-full h-full bg-slate-100 p-1.5 rounded-2xl border-2 border-slate-300"
              style={{
                gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
              }}
            >
              {grid.map((rowArr, r) =>
                rowArr.map((itemId, c) => {
                  const isSelected = selectedCells.some((p) => p.r === r && p.c === c);
                  const isInFound = foundLines.some((l) =>
                    l.cells.some((p) => p.r === r && p.c === c)
                  );
                  const isHintCell =
                    showHint &&
                    !isDone &&
                    hintLine?.cells.some((p) => p.r === r && p.c === c);
                  const item = itemMap.get(itemId);
                  const imgSrc = resolveItemImg(item);

                  return (
                    <button
                      key={`${r}-${c}`}
                      data-m3-cell={`${r},${c}`}
                      type="button"
                      onPointerDown={() => {
                        setIsDragging(true);
                        addCell(r, c);
                      }}
                      className={`relative rounded-xl border-2 flex items-center justify-center p-1 transition-all cursor-pointer overflow-hidden ${
                        isInFound
                          ? 'bg-emerald-50 border-emerald-400'
                          : isSelected
                          ? 'bg-amber-200 border-amber-500 scale-105 shadow-md z-10'
                          : isHintCell
                          ? 'bg-amber-100 border-amber-400 ring-2 ring-amber-300 animate-pulse'
                          : 'bg-white border-slate-200 hover:border-pink-300'
                      }`}
                    >
                      {imgSrc && (
                        <img
                          src={imgSrc}
                          alt={item?.label || ''}
                          className="w-full h-full object-contain pointer-events-none"
                        />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
