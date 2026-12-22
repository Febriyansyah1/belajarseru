import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Lock,
  RotateCcw,
  Lightbulb,
  Sparkles,
  Trophy,
  Volume2,
  Shuffle,
} from 'lucide-react';
import {
  playPop,
  playDirectionSound,
  playStepNote,
  playBoing,
  playTrapHit,
  playCollectStar,
  playWinFanfare,
} from '../../utils/sfx';
import { speak, stopSpeech } from '../../utils/speech';
import { isLicenseUnlocked } from '../../utils/license';
import { getArtUrl } from '../../utils/worksheetArt';

const LABYRINTH_PICTURES = [
  {
    id: 'doctor-vitamin',
    title: 'Dokter & Vitamin',
    subtitle: 'Hindari virus menuju obat!',
    artKey: 'doctor-hero',
    goalEmoji: '💊',
    goalName: 'Obat Vitamin',
    trapEmoji: '🦠',
    trapName: 'Virus',
    cardBg: 'from-sky-100 to-cyan-100',
    cardBorder: 'border-sky-400',
    boardBg: 'from-sky-50 via-white to-cyan-50',
    wallColor: 'border-sky-900',
  },
  {
    id: 'explorer-avocado',
    title: 'Petualang & Alpukat',
    subtitle: 'Temukan buah alpukat emas!',
    artKey: 'maze-explorer',
    goalEmoji: '🥑',
    goalName: 'Buah Alpukat',
    trapEmoji: '🕳️',
    trapName: 'Lubang',
    cardBg: 'from-emerald-100 to-lime-100',
    cardBorder: 'border-emerald-400',
    boardBg: 'from-emerald-50 via-white to-lime-50',
    wallColor: 'border-emerald-900',
  },
  {
    id: 'bunny-carrot',
    title: 'Kelinci Kiko & Wortel',
    subtitle: 'Bantu Kiko cari wortel segar!',
    artKey: 'bunny-kiko',
    goalEmoji: '🥕',
    goalName: 'Wortel Segar',
    trapEmoji: '🦊',
    trapName: 'Rubah',
    cardBg: 'from-amber-100 to-orange-100',
    cardBorder: 'border-orange-400',
    boardBg: 'from-amber-50 via-white to-orange-50',
    wallColor: 'border-amber-900',
  },
  {
    id: 'rocket-planet',
    title: 'Roket & Planet Baru',
    subtitle: 'Terbang melintasi antariksa!',
    artKey: 'dots-rocket',
    goalEmoji: '🪐',
    goalName: 'Planet Baru',
    trapEmoji: '☄️',
    trapName: 'Meteor',
    cardBg: 'from-indigo-100 to-purple-100',
    cardBorder: 'border-indigo-400',
    boardBg: 'from-indigo-50 via-white to-purple-50',
    wallColor: 'border-indigo-950',
  },
  {
    id: 'dino-egg',
    title: 'Dino & Telur Emas',
    subtitle: 'Jaga telur dino di hutan!',
    artKey: 'dots-dino',
    goalEmoji: '🥚',
    goalName: 'Telur Emas',
    trapEmoji: '🌋',
    trapName: 'Lava',
    cardBg: 'from-green-100 to-teal-100',
    cardBorder: 'border-teal-400',
    boardBg: 'from-green-50 via-white to-teal-50',
    wallColor: 'border-teal-950',
  },
  {
    id: 'whale-pearl',
    title: 'Paus & Mutiara Laut',
    subtitle: 'Berenang cari kerang mutiara!',
    artKey: 'dots-whale',
    goalEmoji: '🐚',
    goalName: 'Mutiara',
    trapEmoji: '🦈',
    trapName: 'Hiu',
    cardBg: 'from-cyan-100 to-blue-100',
    cardBorder: 'border-blue-400',
    boardBg: 'from-cyan-50 via-white to-blue-50',
    wallColor: 'border-blue-950',
  },
  {
    id: 'giraffe-leaf',
    title: 'Jerapah & Daun Muda',
    subtitle: 'Jelajahi sabana hijau!',
    artKey: 'animal-giraffe',
    goalEmoji: '🌿',
    goalName: 'Daun Segar',
    trapEmoji: '🌵',
    trapName: 'Kaktus',
    cardBg: 'from-yellow-100 to-amber-100',
    cardBorder: 'border-amber-400',
    boardBg: 'from-yellow-50 via-white to-amber-50',
    wallColor: 'border-amber-950',
  },
  {
    id: 'elephant-melon',
    title: 'Gajah & Semangka',
    subtitle: 'Cari semangka manis di sungai!',
    artKey: 'animal-elephant',
    goalEmoji: '🍉',
    goalName: 'Semangka',
    trapEmoji: '🐊',
    trapName: 'Buaya',
    cardBg: 'from-sky-100 to-emerald-100',
    cardBorder: 'border-sky-400',
    boardBg: 'from-sky-50 via-white to-emerald-50',
    wallColor: 'border-slate-800',
  },
  {
    id: 'squirrel-acorn',
    title: 'Tupai & Kacang Emas',
    subtitle: 'Kumpulkan kacang sebelum malam!',
    artKey: 'animal-squirrel',
    goalEmoji: '🌰',
    goalName: 'Kacang Ek',
    trapEmoji: '🦉',
    trapName: 'Burung Hantu',
    cardBg: 'from-orange-100 to-rose-100',
    cardBorder: 'border-orange-400',
    boardBg: 'from-orange-50 via-white to-amber-50',
    wallColor: 'border-stone-800',
  },
  {
    id: 'lion-crown',
    title: 'Singa & Mahkota Raja',
    subtitle: 'Raih mahkota kerajaan hutan!',
    artKey: 'animal-lion',
    goalEmoji: '👑',
    goalName: 'Mahkota',
    trapEmoji: '🔥',
    trapName: 'Api',
    cardBg: 'from-rose-100 to-amber-100',
    cardBorder: 'border-rose-400',
    boardBg: 'from-rose-50 via-white to-amber-50',
    wallColor: 'border-rose-950',
  },
  {
    id: 'monkey-banana',
    title: 'Monyet & Pisang Manis',
    subtitle: 'Lompat cari tandan pisang!',
    artKey: 'animal-monkey',
    goalEmoji: '🍌',
    goalName: 'Pisang',
    trapEmoji: '🕸️',
    trapName: 'Jaring',
    cardBg: 'from-lime-100 to-yellow-100',
    cardBorder: 'border-lime-500',
    boardBg: 'from-lime-50 via-white to-yellow-50',
    wallColor: 'border-lime-950',
  },
  {
    id: 'cat-fish',
    title: 'Kucing & Ikan Segar',
    subtitle: 'Misi kucing tangkap ikan!',
    artKey: 'dots-cat',
    goalEmoji: '🐟',
    goalName: 'Ikan Segar',
    trapEmoji: '⚡',
    trapName: 'Kejutan',
    cardBg: 'from-pink-100 to-purple-100',
    cardBorder: 'border-pink-400',
    boardBg: 'from-pink-50 via-white to-purple-50',
    wallColor: 'border-purple-950',
  },
];

const LABYRINTH_LEVELS = [
  {
    levelNum: 1,
    id: 'dasar',
    label: '🌱 Dasar',
    fullLabel: 'Level 1 • Dasar (Aman)',
    size: 4,
    trapCount: 0,
    starCount: 1,
    badgeClass: 'bg-emerald-100 border-emerald-400 text-emerald-800',
  },
  {
    levelNum: 2,
    id: 'menengah',
    label: '🚀 Menengah',
    fullLabel: 'Level 2 • Menengah (2 Jebakan)',
    size: 5,
    trapCount: 2,
    starCount: 2,
    badgeClass: 'bg-amber-100 border-amber-400 text-amber-900',
  },
  {
    levelNum: 3,
    id: 'sulit',
    label: '⚡ Sulit',
    fullLabel: 'Level 3 • Sulit (4 Jebakan)',
    size: 6,
    trapCount: 4,
    starCount: 3,
    badgeClass: 'bg-orange-100 border-orange-400 text-orange-900',
  },
  {
    levelNum: 4,
    id: 'tersulit',
    label: '👑 Tersulit',
    fullLabel: 'Level 4 • Tersulit (6 Jebakan)',
    size: 7,
    trapCount: 6,
    starCount: 3,
    badgeClass: 'bg-rose-100 border-rose-400 text-rose-900',
  },
];

const DIRS = {
  up: { dr: -1, dc: 0, wall: 'top', opp: 'bottom', label: 'ATAS', bg: 'bg-sky-400 border-sky-600 text-white' },
  down: { dr: 1, dc: 0, wall: 'bottom', opp: 'top', label: 'BAWAH', bg: 'bg-amber-400 border-amber-600 text-amber-950' },
  left: { dr: 0, dc: -1, wall: 'left', opp: 'right', label: 'KIRI', bg: 'bg-pink-400 border-pink-600 text-white' },
  right: { dr: 0, dc: 1, wall: 'right', opp: 'left', label: 'KANAN', bg: 'bg-emerald-400 border-emerald-600 text-white' },
};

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

function findSafePath(cells, start, goal, trapKeys) {
  const size = cells.length;
  const queue = [{ r: start.r, c: start.c, path: [] }];
  const seen = new Set([`${start.r},${start.c}`]);

  while (queue.length > 0) {
    const cur = queue.shift();
    if (cur.r === goal.r && cur.c === goal.c) {
      return cur.path;
    }
    const cell = cells[cur.r][cur.c];
    for (const dirKey of ['right', 'down', 'left', 'up']) {
      const meta = DIRS[dirKey];
      if (cell[meta.wall]) continue;
      const nr = cur.r + meta.dr;
      const nc = cur.c + meta.dc;
      if (nr < 0 || nc < 0 || nr >= size || nc >= size) continue;
      const key = `${nr},${nc}`;
      if (trapKeys.has(key) || seen.has(key)) continue;
      seen.add(key);
      queue.push({ r: nr, c: nc, path: [...cur.path, { dir: dirKey, r: nr, c: nc }] });
    }
  }
  return null;
}

function buildLabyrinth(seedStr, levelCfg) {
  const { size, trapCount, starCount, levelNum } = levelCfg;
  const rng = makeRng(hashSeed(`${seedStr}-lv${levelNum}`));

  const cells = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => ({
      top: true,
      right: true,
      bottom: true,
      left: true,
      visited: false,
    }))
  );

  // Recursive backtracker DFS
  const stack = [{ r: 0, c: 0 }];
  cells[0][0].visited = true;

  while (stack.length > 0) {
    const cur = stack[stack.length - 1];
    const neighbors = [];
    for (const [dirKey, meta] of Object.entries(DIRS)) {
      const nr = cur.r + meta.dr;
      const nc = cur.c + meta.dc;
      if (nr >= 0 && nc >= 0 && nr < size && nc < size && !cells[nr][nc].visited) {
        neighbors.push({ dirKey, meta, nr, nc });
      }
    }
    if (neighbors.length === 0) {
      stack.pop();
    } else {
      const chosen = neighbors[Math.floor(rng() * neighbors.length)];
      cells[cur.r][cur.c][chosen.meta.wall] = false;
      cells[chosen.nr][chosen.nc][chosen.meta.opp] = false;
      cells[chosen.nr][chosen.nc].visited = true;
      stack.push({ r: chosen.nr, c: chosen.nc });
    }
  }

  // Braid extra open loops on Menengah-Tersulit so multiple routes exist around traps
  if (levelNum >= 2) {
    const extraOpenings = levelNum === 2 ? 3 : levelNum === 3 ? 5 : 8;
    let opened = 0;
    let attempts = 0;
    while (opened < extraOpenings && attempts < 60) {
      attempts += 1;
      const r = Math.floor(rng() * size);
      const c = Math.floor(rng() * size);
      const dirKey = ['right', 'down'][Math.floor(rng() * 2)];
      const meta = DIRS[dirKey];
      const nr = r + meta.dr;
      const nc = c + meta.dc;
      if (nr < size && nc < size && cells[r][c][meta.wall]) {
        cells[r][c][meta.wall] = false;
        cells[nr][nc][meta.opp] = false;
        opened += 1;
      }
    }
  }

  const start = { r: 0, c: 0 };
  const goal = { r: size - 1, c: size - 1 };

  // Place traps safely on Menengah - Tersulit while keeping a guaranteed safe route
  const trapKeys = new Set();
  const traps = [];
  if (trapCount > 0) {
    const candidates = [];
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if ((r === 0 && c === 0) || (r === goal.r && c === goal.c)) continue;
        // Avoid placing traps right on start's immediate neighbor if grid has room
        if (r + c <= 1 && size >= 5) continue;
        candidates.push({ r, c });
      }
    }
    // Fisher-Yates deterministic shuffle
    for (let i = candidates.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }

    for (const cand of candidates) {
      if (traps.length >= trapCount) break;
      const k = `${cand.r},${cand.c}`;
      trapKeys.add(k);
      if (findSafePath(cells, start, goal, trapKeys)) {
        traps.push(cand);
      } else {
        trapKeys.delete(k);
      }
    }
  }

  // Place bonus collectible stars on safe free tiles
  const starCandidates = [];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const k = `${r},${c}`;
      if ((r === 0 && c === 0) || (r === goal.r && c === goal.c) || trapKeys.has(k)) continue;
      starCandidates.push({ r, c });
    }
  }
  for (let i = starCandidates.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [starCandidates[i], starCandidates[j]] = [starCandidates[j], starCandidates[i]];
  }
  const stars = starCandidates.slice(0, starCount);

  return { cells, size, start, goal, traps, trapKeys, stars };
}

export default function CodingLabyrinthGame({ childName = 'Teman', onBack, onLockedClick }) {
  const [selectedPicture, setSelectedPicture] = useState(null);
  const [levelNum, setLevelNum] = useState(1);
  const [stageSeed, setStageSeed] = useState(1);

  const [pos, setPos] = useState({ r: 0, c: 0 });
  const [visited, setVisited] = useState(['0,0']);
  const [collectedStars, setCollectedStars] = useState([]);
  const [stepsCount, setStepsCount] = useState(0);
  const [trapHitCount, setTrapHitCount] = useState(0);
  const [trapHitPos, setTrapHitPos] = useState(null);
  const [trapBanner, setTrapBanner] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [isHopping, setIsHopping] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [won, setWon] = useState(false);

  const resetTokenRef = useRef(0);
  const unlocked = isLicenseUnlocked();
  const levelCfg = LABYRINTH_LEVELS.find((l) => l.levelNum === levelNum) || LABYRINTH_LEVELS[0];

  const maze = useMemo(() => {
    if (!selectedPicture) return null;
    return buildLabyrinth(`${selectedPicture.id}-s${stageSeed}`, levelCfg);
  }, [selectedPicture, stageSeed, levelCfg]);

  const resetPlayState = useCallback(() => {
    resetTokenRef.current += 1;
    setPos({ r: 0, c: 0 });
    setVisited(['0,0']);
    setCollectedStars([]);
    setStepsCount(0);
    setTrapHitPos(null);
    setTrapBanner(false);
    setIsShaking(false);
    setWon(false);
    setShowHint(levelNum === 1);
  }, [levelNum]);

  useEffect(() => {
    if (!selectedPicture) return undefined;
    resetPlayState();
    const trapMsg =
      levelNum >= 2
        ? ` Hati-hati jebakan ${selectedPicture.trapName}! Kalau kena bakal balik ke awal!`
        : '';
    speak(
      `Ayo ${childName}, bantu ${selectedPicture.title} sampai ke ${selectedPicture.goalName}!${trapMsg}`,
      { lang: 'id-ID', rate: 0.98, pitch: 1.24 }
    );
    return () => {
      resetTokenRef.current += 1;
      stopSpeech();
    };
  }, [selectedPicture, levelNum, stageSeed, childName, resetPlayState]);

  const nextSafeStep = useMemo(() => {
    if (!maze || won) return null;
    const path = findSafePath(maze.cells, pos, maze.goal, maze.trapKeys);
    return path?.[0] || null;
  }, [maze, pos, won]);

  const handleMove = useCallback(
    (dirKey) => {
      if (!maze || !selectedPicture || won || trapHitPos) return;
      const meta = DIRS[dirKey];
      if (!meta) return;
      playDirectionSound(dirKey);

      const curCell = maze.cells[pos.r]?.[pos.c];
      if (!curCell || curCell[meta.wall]) {
        playBoing();
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 380);
        return;
      }

      const nr = pos.r + meta.dr;
      const nc = pos.c + meta.dc;
      if (nr < 0 || nc < 0 || nr >= maze.size || nc >= maze.size) {
        playBoing();
        return;
      }

      const nextKey = `${nr},${nc}`;
      setStepsCount((s) => s + 1);

      // Check trap hit! (Level Menengah - Tersulit)
      if (maze.trapKeys.has(nextKey)) {
        const token = resetTokenRef.current;
        playTrapHit();
        setPos({ r: nr, c: nc });
        setTrapHitPos({ r: nr, c: nc });
        setTrapHitCount((c) => c + 1);
        setTrapBanner(true);
        setIsShaking(true);
        speak(`Ups! Kena jebakan ${selectedPicture.trapName}! Balik ke awal lagi ya!`, {
          lang: 'id-ID',
          rate: 1.0,
          pitch: 1.2,
        });
        setTimeout(() => {
          if (resetTokenRef.current !== token) return;
          setIsShaking(false);
          setTrapHitPos(null);
          setPos({ r: 0, c: 0 });
          setVisited(['0,0']);
          setCollectedStars([]);
        }, 560);
        setTimeout(() => {
          if (resetTokenRef.current !== token) return;
          setTrapBanner(false);
        }, 2100);
        return;
      }

      // Valid safe step
      const nextPos = { r: nr, c: nc };
      setPos(nextPos);
      setIsHopping(true);
      setTimeout(() => setIsHopping(false), 240);
      setVisited((prev) => (prev.includes(nextKey) ? prev : [...prev, nextKey]));
      playStepNote(stepsCount);

      if (
        maze.stars.some((st) => st.r === nr && st.c === nc) &&
        !collectedStars.includes(nextKey)
      ) {
        setCollectedStars((prev) => [...prev, nextKey]);
        playCollectStar();
      }

      if (nr === maze.goal.r && nc === maze.goal.c) {
        setWon(true);
        playWinFanfare();
        confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
        speak(`Hebat ${childName}! Berhasil sampai ke ${selectedPicture.goalName}!`, {
          lang: 'id-ID',
          rate: 1.0,
          pitch: 1.32,
        });
      }
    },
    [maze, selectedPicture, won, trapHitPos, pos, stepsCount, collectedStars, childName]
  );

  // Keyboard support (Arrow keys + WASD)
  useEffect(() => {
    if (!selectedPicture) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        handleMove('up');
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        handleMove('down');
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        handleMove('left');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        handleMove('right');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPicture, handleMove]);

  // GALLERY VIEW: Picture Selection List
  if (!selectedPicture) {
    return (
      <div className="w-full max-w-4xl mx-auto space-y-4 animate-pop-in">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white/95 border-3 border-emerald-300 rounded-3xl p-3.5 shadow-xs">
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
              <span>🗺️</span>
              <span>Pilih Gambar Labirin Seru!</span>
            </h3>
            <p className="text-xs font-semibold text-slate-500">
              Pilih level & karakter favoritmu, lalu mainkan dengan tombol ⬆️⬇️⬅️➡️!
            </p>
          </div>
        </div>

        {/* 4 Level Selector */}
        <div className="bg-white/95 border-3 border-amber-300 rounded-3xl p-3 shadow-xs flex flex-wrap items-center justify-center gap-2">
          {LABYRINTH_LEVELS.map((lvl) => {
            const active = levelNum === lvl.levelNum;
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => {
                  playPop();
                  setLevelNum(lvl.levelNum);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-extrabold border-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? 'bg-amber-400 border-amber-600 text-amber-950 shadow-sm scale-105'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-amber-50'
                }`}
              >
                <span>{lvl.label}</span>
                {lvl.trapCount > 0 ? (
                  <span className="text-[10px] bg-rose-500 text-white px-1.5 py-0.5 rounded-full">
                    {lvl.trapCount} Jebakan
                  </span>
                ) : (
                  <span className="text-[10px] bg-emerald-500 text-white px-1.5 py-0.5 rounded-full">
                    Aman
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Picture List Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
          {LABYRINTH_PICTURES.map((item, idx) => {
            const isLocked = !unlocked && idx >= 2;
            const artUrl = getArtUrl(item.artKey);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (isLocked) {
                    onLockedClick?.();
                    return;
                  }
                  playPop();
                  setSelectedPicture(item);
                  setStageSeed(1);
                }}
                style={{ animationDelay: `${(idx % 4) * 0.25}s` }}
                className={`relative rounded-3xl border-4 border-b-8 p-3 sm:p-4 text-center shadow-md transition-all flex flex-col items-center justify-between gap-2 cursor-pointer ${
                  isLocked
                    ? 'bg-slate-100 border-slate-300 opacity-85 hover:scale-[1.02]'
                    : `bg-gradient-to-br ${item.cardBg} ${item.cardBorder} animate-float-slow hover:scale-[1.04] active:translate-y-1 active:border-b-4`
                }`}
              >
                {isLocked ? (
                  <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-amber-400 border-2 border-white text-amber-950 flex items-center justify-center shadow">
                    <Lock className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                ) : (
                  <span className="absolute top-2 right-2.5 text-sm animate-tap-finger pointer-events-none" aria-hidden="true">
                    👆
                  </span>
                )}

                <div className="flex items-center justify-center gap-1.5 pt-1">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/90 border-2 border-white shadow-sm p-1 flex items-center justify-center overflow-hidden">
                    {artUrl ? (
                      <img src={artUrl} alt={item.title} className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-4xl">🤖</span>
                    )}
                  </div>
                  <span className="text-base font-extrabold text-slate-500">➔</span>
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/95 border-2 border-white shadow-sm flex items-center justify-center text-2xl sm:text-3xl">
                    {item.goalEmoji}
                  </div>
                </div>

                <div>
                  <div className="text-xs sm:text-sm font-extrabold text-slate-800 leading-tight">
                    {item.title}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-600 mt-0.5 leading-tight">
                    {item.subtitle}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-1 w-full">
                  <span className="text-[10px] font-bold bg-white/85 border border-slate-200 rounded-full px-2 py-0.5 text-slate-700">
                    {levelCfg.size}×{levelCfg.size}
                  </span>
                  {levelCfg.trapCount > 0 && (
                    <span className="text-[10px] font-bold bg-rose-100 border border-rose-300 rounded-full px-2 py-0.5 text-rose-700">
                      ⚠️ {item.trapEmoji} Jebakan
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // PLAY VIEW: Labyrinth Board + Big D-Pad
  const heroArtUrl = getArtUrl(selectedPicture.artKey);
  const size = maze?.size || levelCfg.size;
  const shouldGuide = (dirKey) => showHint && !won && nextSafeStep?.dir === dirKey;

  const cellPadding = size >= 7 ? 'p-0.5' : 'p-1';
  const goalTextSize = size >= 7 ? 'text-xl sm:text-2xl' : size === 6 ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl';
  const trapTextSize = size >= 7 ? 'text-base sm:text-xl' : size === 6 ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl';

  return (
    <div className="w-full max-w-4xl mx-auto space-y-3.5 animate-pop-in">
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white/95 border-3 border-emerald-300 rounded-3xl p-3 shadow-xs">
        <button
          type="button"
          onClick={() => {
            playPop();
            stopSpeech();
            setSelectedPicture(null);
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
            speak(
              `Bantu ${selectedPicture.title} sampai ke ${selectedPicture.goalName}!${
                levelCfg.trapCount > 0 ? ` Hindari jebakan ${selectedPicture.trapName}!` : ''
              }`,
              { lang: 'id-ID', rate: 0.98 }
            );
          }}
          className="inline-flex items-center gap-2 bg-emerald-50 border-2 border-emerald-300 rounded-full px-3 py-1 text-xs sm:text-sm font-extrabold text-slate-800 cursor-pointer"
        >
          {heroArtUrl && <img src={heroArtUrl} alt="" className="w-6 h-6 object-contain" />}
          <span>{selectedPicture.title}</span>
          <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
        </button>

        <div className="flex items-center gap-1.5 flex-wrap">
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
              setStageSeed((s) => s + 1);
            }}
            title="Acak bentuk labirin baru"
            className="px-3 py-1 rounded-full text-xs font-bold border-2 bg-indigo-50 border-indigo-300 text-indigo-700 flex items-center gap-1 hover:bg-indigo-100 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Acak
          </button>

          <button
            type="button"
            onClick={() => {
              playPop();
              resetPlayState();
            }}
            aria-label="Ulangi"
            className="w-8 h-8 rounded-full bg-rose-100 border-2 border-rose-300 text-rose-600 flex items-center justify-center hover:bg-rose-200 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Level Switcher Pills */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 bg-white/90 border-2 border-sky-200 rounded-2xl p-2 shadow-xs">
        {LABYRINTH_LEVELS.map((lvl) => (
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
            {lvl.label} ({lvl.size}×{lvl.size}
            {lvl.trapCount > 0 ? ` • ${lvl.trapCount} Jebakan` : ' • Aman'})
          </button>
        ))}
      </div>

      {/* Main Play Arena */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Labyrinth Board */}
        <div
          className={`md:col-span-7 bg-gradient-to-br ${selectedPicture.boardBg} border-4 border-white rounded-3xl p-3 sm:p-5 shadow-xl flex flex-col items-center ${
            isShaking ? 'animate-shake' : ''
          }`}
        >
          {/* Stats strip */}
          <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-2.5 text-xs font-bold">
            <span className={`px-2.5 py-0.5 rounded-full border ${levelCfg.badgeClass}`}>
              {levelCfg.fullLabel}
            </span>
            <div className="flex items-center gap-2 text-slate-600">
              <span>👣 {stepsCount} langkah</span>
              {levelCfg.trapCount > 0 && (
                <span className="text-rose-600">💥 Kena: {trapHitCount}×</span>
              )}
            </div>
          </div>

          {won ? (
            <div className="w-full py-6 px-4 text-center bg-white/95 rounded-3xl border-4 border-amber-400 shadow-lg space-y-4 animate-pop-in">
              <Trophy className="w-16 h-16 text-amber-500 mx-auto animate-bounce" />
              <div>
                <h4 className="text-2xl font-extrabold text-slate-800">
                  Yeay! {childName} Juara Labirin!
                </h4>
                <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">
                  Berhasil menemukan {selectedPicture.goalEmoji} {selectedPicture.goalName} dalam{' '}
                  <strong>{stepsCount} langkah</strong>
                  {levelCfg.trapCount > 0 ? ` (kena jebakan ${trapHitCount}×)` : ''}!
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
                    setStageSeed((s) => s + 1);
                  }}
                  className="rounded-full bg-emerald-400 border-3 border-emerald-600 border-b-6 px-5 py-2 text-white font-extrabold text-sm flex items-center gap-1.5 cursor-pointer hover:scale-105"
                >
                  <Shuffle className="w-4 h-4" />
                  Labirin Baru
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setSelectedPicture(null);
                  }}
                  className="rounded-full bg-sky-100 border-2 border-sky-300 px-4 py-2 text-sky-800 font-bold text-sm cursor-pointer hover:bg-sky-200"
                >
                  🖼️ Gambar Lain
                </button>
              </div>
            </div>
          ) : (
            <div
              className={`grid w-full max-w-[350px] sm:max-w-[390px] aspect-square bg-white border-4 ${selectedPicture.wallColor} rounded-2xl overflow-hidden shadow-inner select-none`}
              style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
            >
              {maze?.cells.map((rowArr, r) =>
                rowArr.map((cell, c) => {
                  const key = `${r},${c}`;
                  const isStart = r === 0 && c === 0;
                  const isGoal = r === maze.goal.r && c === maze.goal.c;
                  const isHero = pos.r === r && pos.c === c;
                  const isTrap = maze.trapKeys.has(key);
                  const isTrapBurst = trapHitPos && trapHitPos.r === r && trapHitPos.c === c;
                  const isStar =
                    maze.stars.some((st) => st.r === r && st.c === c) &&
                    !collectedStars.includes(key);
                  const isVisited = visited.includes(key);
                  const isHintCell =
                    showHint && nextSafeStep && nextSafeStep.r === r && nextSafeStep.c === c;

                  // Tap adjacent open tile directly to move
                  const tapDir = (() => {
                    if (r === pos.r - 1 && c === pos.c && !maze.cells[pos.r][pos.c].top) return 'up';
                    if (r === pos.r + 1 && c === pos.c && !maze.cells[pos.r][pos.c].bottom) return 'down';
                    if (r === pos.r && c === pos.c - 1 && !maze.cells[pos.r][pos.c].left) return 'left';
                    if (r === pos.r && c === pos.c + 1 && !maze.cells[pos.r][pos.c].right) return 'right';
                    return null;
                  })();

                  const wallClasses = [
                    cell.top ? `border-t-[3px] sm:border-t-4 ${selectedPicture.wallColor}` : 'border-t border-t-slate-100',
                    cell.right ? `border-r-[3px] sm:border-r-4 ${selectedPicture.wallColor}` : 'border-r border-r-slate-100',
                    cell.bottom ? `border-b-[3px] sm:border-b-4 ${selectedPicture.wallColor}` : 'border-b border-b-slate-100',
                    cell.left ? `border-l-[3px] sm:border-l-4 ${selectedPicture.wallColor}` : 'border-l border-l-slate-100',
                  ].join(' ');

                  return (
                    <div
                      key={key}
                      onClick={() => tapDir && handleMove(tapDir)}
                      className={`relative flex items-center justify-center ${cellPadding} ${wallClasses} transition-colors ${
                        tapDir ? 'cursor-pointer' : ''
                      } ${
                        isTrapBurst
                          ? 'bg-rose-400'
                          : isTrap
                          ? 'bg-rose-100/90'
                          : isHintCell
                          ? 'bg-amber-200/90 ring-2 ring-inset ring-amber-400'
                          : isGoal
                          ? 'bg-emerald-100/90'
                          : isVisited
                          ? 'bg-sky-50/90'
                          : 'bg-white'
                      }`}
                    >
                      {isStart && !isHero && (
                        <span className="text-[8px] sm:text-[9px] font-extrabold text-sky-600 uppercase">
                          Start
                        </span>
                      )}

                      {isVisited && !isHero && !isStart && !isGoal && !isTrap && !isStar && (
                        <span className="w-2 h-2 rounded-full bg-sky-400/70" />
                      )}

                      {isHintCell && !isHero && (
                        <span className="absolute top-0.5 right-0.5 text-[9px] animate-ping pointer-events-none">
                          ✨
                        </span>
                      )}

                      {isStar && !isHero && (
                        <span className="text-sm sm:text-base animate-float-slow leading-none">⭐</span>
                      )}

                      {isTrap && !isHero && (
                        <>
                          <span className="absolute top-0 left-0.5 text-[8px] leading-none pointer-events-none">
                            ⚠️
                          </span>
                          <span className={`${trapTextSize} animate-pulse leading-none`}>
                            {isTrapBurst ? '💥' : selectedPicture.trapEmoji}
                          </span>
                        </>
                      )}

                      {isGoal && !isHero && (
                        <span className={`${goalTextSize} animate-bounce leading-none drop-shadow-xs`}>
                          {selectedPicture.goalEmoji}
                        </span>
                      )}

                      {isHero && (
                        <div
                          className={`w-full h-full flex items-center justify-center z-10 ${
                            isHopping ? 'animate-hop-tile' : 'animate-float-slow'
                          }`}
                        >
                          {isTrapBurst ? (
                            <span className={`${goalTextSize} leading-none`}>😵</span>
                          ) : heroArtUrl ? (
                            <img
                              src={heroArtUrl}
                              alt={selectedPicture.title}
                              className="w-full h-full object-contain drop-shadow"
                            />
                          ) : (
                            <span className={`${goalTextSize} leading-none`}>🤖</span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Trap Alert Banner or Safety Legend */}
          {trapBanner ? (
            <div className="mt-3 inline-flex items-center gap-1.5 bg-rose-500 text-white text-xs sm:text-sm font-extrabold px-4 py-1.5 rounded-full shadow-md animate-bounce">
              💥 Kena Jebakan {selectedPicture.trapEmoji}! Balik ke Awal Lagi!
            </div>
          ) : levelCfg.trapCount > 0 ? (
            <div className="mt-2.5 flex items-center gap-1.5 text-xs font-bold bg-rose-50 border border-rose-300 text-rose-700 rounded-full px-3 py-1">
              <span>
                ⚠️ Hati-hati {selectedPicture.trapEmoji} ({selectedPicture.trapName})! Kalau kena balik ke START.
              </span>
            </div>
          ) : (
            <div className="mt-2.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1">
              🌱 Level Dasar aman tanpa jebakan — ikuti jalur menuju {selectedPicture.goalEmoji}!
            </div>
          )}
        </div>

        {/* Big Tactile D-Pad Controller (Atas, Bawah, Kiri, Kanan) */}
        <div className="md:col-span-5 bg-white/95 border-4 border-sky-300 border-b-8 rounded-3xl p-4 sm:p-5 shadow-xl flex flex-col items-center gap-3">
          <div className="text-xs sm:text-sm font-extrabold text-sky-700 uppercase tracking-wide flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" />
            Kontrol Labirin
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 w-52 sm:w-64">
            <div />
            {/* ATAS */}
            <button
              type="button"
              disabled={won || Boolean(trapHitPos)}
              onClick={() => handleMove('up')}
              aria-label="Atas"
              className={`relative h-16 sm:h-20 rounded-2xl border-4 border-b-8 ${DIRS.up.bg} flex flex-col items-center justify-center shadow-md active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
                shouldGuide('up')
                  ? 'animate-glow-pulse ring-4 ring-amber-300'
                  : 'animate-float-slow hover:scale-105'
              }`}
            >
              {shouldGuide('up') && (
                <span className="absolute -top-3 -right-1 text-xl sm:text-2xl animate-tap-finger pointer-events-none z-20">
                  👆
                </span>
              )}
              <ArrowUp className="w-7 h-7 sm:w-8 sm:h-8 stroke-[3.5]" />
              <span className="text-[10px] sm:text-[11px] font-extrabold leading-none">ATAS</span>
            </button>
            <div />

            {/* KIRI */}
            <button
              type="button"
              disabled={won || Boolean(trapHitPos)}
              onClick={() => handleMove('left')}
              aria-label="Kiri"
              className={`relative h-16 sm:h-20 rounded-2xl border-4 border-b-8 ${DIRS.left.bg} flex flex-col items-center justify-center shadow-md active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
                shouldGuide('left')
                  ? 'animate-glow-pulse ring-4 ring-amber-300'
                  : 'animate-float-slow hover:scale-105'
              }`}
              style={{ animationDelay: '0.2s' }}
            >
              {shouldGuide('left') && (
                <span className="absolute -top-3 -right-1 text-xl sm:text-2xl animate-tap-finger pointer-events-none z-20">
                  👆
                </span>
              )}
              <ArrowLeft className="w-7 h-7 sm:w-8 sm:h-8 stroke-[3.5]" />
              <span className="text-[10px] sm:text-[11px] font-extrabold leading-none">KIRI</span>
            </button>

            {/* Center Character Preview */}
            <div className="h-16 sm:h-20 rounded-2xl bg-slate-100 border-3 border-slate-300 p-1.5 flex items-center justify-center shadow-inner overflow-hidden">
              {heroArtUrl ? (
                <img src={heroArtUrl} alt="" className="w-full h-full object-contain animate-pulse" />
              ) : (
                <span className="text-3xl">🤖</span>
              )}
            </div>

            {/* KANAN */}
            <button
              type="button"
              disabled={won || Boolean(trapHitPos)}
              onClick={() => handleMove('right')}
              aria-label="Kanan"
              className={`relative h-16 sm:h-20 rounded-2xl border-4 border-b-8 ${DIRS.right.bg} flex flex-col items-center justify-center shadow-md active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
                shouldGuide('right')
                  ? 'animate-glow-pulse ring-4 ring-amber-300'
                  : 'animate-float-slow hover:scale-105'
              }`}
              style={{ animationDelay: '0.4s' }}
            >
              {shouldGuide('right') && (
                <span className="absolute -top-3 -right-1 text-xl sm:text-2xl animate-tap-finger pointer-events-none z-20">
                  👆
                </span>
              )}
              <ArrowRight className="w-7 h-7 sm:w-8 sm:h-8 stroke-[3.5]" />
              <span className="text-[10px] sm:text-[11px] font-extrabold leading-none">KANAN</span>
            </button>

            <div />
            {/* BAWAH */}
            <button
              type="button"
              disabled={won || Boolean(trapHitPos)}
              onClick={() => handleMove('down')}
              aria-label="Bawah"
              className={`relative h-16 sm:h-20 rounded-2xl border-4 border-b-8 ${DIRS.down.bg} flex flex-col items-center justify-center shadow-md active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
                shouldGuide('down')
                  ? 'animate-glow-pulse ring-4 ring-amber-300'
                  : 'animate-float-slow hover:scale-105'
              }`}
              style={{ animationDelay: '0.6s' }}
            >
              {shouldGuide('down') && (
                <span className="absolute -top-3 -right-1 text-xl sm:text-2xl animate-tap-finger pointer-events-none z-20">
                  👆
                </span>
              )}
              <ArrowDown className="w-7 h-7 sm:w-8 sm:h-8 stroke-[3.5]" />
              <span className="text-[10px] sm:text-[11px] font-extrabold leading-none">BAWAH</span>
            </button>
            <div />
          </div>

          <p className="text-[11px] font-semibold text-slate-500 text-center">
            Tekan tombol ⬆️⬇️⬅️➡️ atau ketuk kotak terbuka di sebelah karakter!
          </p>
        </div>
      </div>
    </div>
  );
}
