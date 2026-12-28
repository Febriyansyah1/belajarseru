import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ArrowLeft,
  Undo2,
  Lightbulb,
  Eye,
  RotateCw,
  Shuffle,
  Lock,
  Trophy,
  Clock,
  Footprints,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import Mascot from './Mascot';
import { playPop, playDing, playWinFanfare } from '../utils/sfx';
import { isLicenseUnlocked } from '../utils/license';
import { markDailyMissionDone } from '../utils/childProgress';
import { trackDemoCompleted } from '../utils/tracking';

const DIFFICULTIES = [
  {
    id: 'easy',
    label: 'Mudah',
    sub: '2×2 (4 Keping)',
    age: 'Anak 2–4 Thn',
    size: 2,
    defaultGhost: true,
    defaultRotate: false,
    badgeColor: 'bg-emerald-100 text-emerald-700 border-emerald-300',
    activeColor: 'bg-emerald-500 text-white border-emerald-600',
  },
  {
    id: 'medium',
    label: 'Menengah',
    sub: '3×3 (9 Keping)',
    age: 'Anak 5–7 Thn',
    size: 3,
    defaultGhost: false,
    defaultRotate: false,
    badgeColor: 'bg-sky-100 text-sky-700 border-sky-300',
    activeColor: 'bg-sky-500 text-white border-sky-600',
  },
  {
    id: 'hard',
    label: 'Sulit',
    sub: '4×4 (16 Keping)',
    age: 'Anak 8–12 Thn',
    size: 4,
    defaultGhost: false,
    defaultRotate: false,
    badgeColor: 'bg-amber-100 text-amber-700 border-amber-300',
    activeColor: 'bg-amber-500 text-white border-amber-600',
  },
  {
    id: 'master',
    label: 'Master (Dewasa)',
    sub: '5×5 (25 Keping + Putar)',
    age: 'Remaja & Dewasa',
    size: 5,
    defaultGhost: false,
    defaultRotate: true,
    badgeColor: 'bg-purple-100 text-purple-700 border-purple-300',
    activeColor: 'bg-purple-600 text-white border-purple-700',
  },
];

const PUZZLE_IMAGES = [
  {
    id: 'puppy',
    title: 'Anak Anjing Lucu',
    category: 'Hewan',
    image: '/assets/images/puzzle/puzzle-puppy.webp',
  },
  {
    id: 'berry',
    title: 'Buah Raspberry Segar',
    category: 'Alam & Buah',
    image: '/assets/images/puzzle/puzzle-berry.webp',
  },
  {
    id: 'tiger',
    title: 'Anak Harimau',
    category: 'Hewan',
    image: '/assets/images/puzzle/puzzle-tiger.webp',
  },
  {
    id: 'flower',
    title: 'Bunga Langit Biru',
    category: 'Alam',
    image: '/assets/images/puzzle/puzzle-flower.webp',
  },
  {
    id: 'pug',
    title: 'Pug Berselimut',
    category: 'Hewan',
    image: '/assets/images/puzzle/puzzle-pug.webp',
  },
  {
    id: 'venice',
    title: 'Kanal Kota Warna-Warni',
    category: 'Arsitektur',
    image: '/assets/images/puzzle/puzzle-venice.webp',
  },
  {
    id: 'bear',
    title: 'Beruang Coklat',
    category: 'Hewan',
    image: '/assets/images/puzzle/puzzle-bear.webp',
  },
  {
    id: 'canyon',
    title: 'Tebing & Sungai Biru',
    category: 'Pemandangan',
    image: '/assets/images/puzzle/puzzle-canyon.webp',
  },
  {
    id: 'husky',
    title: 'Anjing Husky',
    category: 'Hewan',
    image: '/assets/images/puzzle/puzzle-husky.webp',
  },
  {
    id: 'spices',
    title: 'Sayur & Rempah Dapur',
    category: 'Kuliner',
    image: '/assets/images/puzzle/puzzle-spices.webp',
  },
  {
    id: 'paris',
    title: 'Menara Eiffel Klasik',
    category: 'Kota Dunia',
    image: '/assets/images/puzzle/puzzle-paris.webp',
  },
  {
    id: 'galaxy',
    title: 'Galaksi Bima Sakti',
    category: 'Antariksa',
    image: '/assets/images/puzzle/puzzle-galaxy.webp',
  },
  {
    id: 'dino',
    title: 'Dinosaurus Ceria',
    category: 'Fantasi Anak',
    image: '/assets/images/puzzle/puzzle-dino.webp',
  },
  {
    id: 'astronaut',
    title: 'Astronot & Roket',
    category: 'Luar Angkasa',
    image: '/assets/images/puzzle/puzzle-astronaut.webp',
  },
  {
    id: 'unicorn',
    title: 'Unicorn Pelangi',
    category: 'Fantasi Anak',
    image: '/assets/images/puzzle/puzzle-unicorn.webp',
  },
  {
    id: 'underwater',
    title: 'Lumba-Lumba Laut',
    category: 'Bawah Laut',
    image: '/assets/images/puzzle/puzzle-underwater.webp',
  },
];

const BEST_STORAGE_KEY = 'appin_puzzle_best_v1';

function readBestRecords() {
  try {
    const raw = localStorage.getItem(BEST_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveBestRecord(key, seconds, moves) {
  try {
    const all = readBestRecords();
    const prev = all[key];
    const isNewRecord =
      !prev || seconds < prev.seconds || (seconds === prev.seconds && moves < prev.moves);
    if (isNewRecord) {
      all[key] = { seconds, moves, updatedAt: Date.now() };
      localStorage.setItem(BEST_STORAGE_KEY, JSON.stringify(all));
    }
    return { all, isNewRecord };
  } catch {
    return { all: {}, isNewRecord: false };
  }
}

function formatTime(totalSec) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function createShuffledBoard(size, withRotation) {
  const total = size * size;
  const arr = Array.from({ length: total }, (_, i) => i);
  // Fisher-Yates shuffle, ensuring not already solved
  let attempts = 0;
  do {
    for (let i = total - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    attempts++;
  } while (arr.every((val, idx) => val === idx) && attempts < 10);

  if (arr.every((val, idx) => val === idx) && total >= 2) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }

  const rotations = arr.map(() =>
    withRotation ? [0, 90, 180, 270][Math.floor(Math.random() * 4)] : 0
  );
  if (withRotation && rotations.every((r) => r === 0) && total > 0) {
    rotations[0] = 90;
  }

  return { board: arr, rotations };
}

export default function PuzzleArcade({ childName = 'Teman', onLockedClick }) {
  const [difficultyId, setDifficultyId] = useState('easy');
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [board, setBoard] = useState([]);
  const [rotations, setRotations] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [isSolved, setIsSolved] = useState(false);
  const [showGhost, setShowGhost] = useState(true);
  const [rotateMode, setRotateMode] = useState(false);
  const [peekOriginal, setPeekOriginal] = useState(false);
  const [hintSlots, setHintSlots] = useState([]);
  const [bestRecords, setBestRecords] = useState(() => readBestRecords());
  const [isNewRecord, setIsNewRecord] = useState(false);

  const unlocked = isLicenseUnlocked();
  const difficulty = useMemo(
    () => DIFFICULTIES.find((d) => d.id === difficultyId) || DIFFICULTIES[0],
    [difficultyId]
  );
  const currentPuzzle = PUZZLE_IMAGES[selectedImageIdx] || PUZZLE_IMAGES[0];
  const size = difficulty.size;
  const totalPieces = size * size;

  const startNewRound = useCallback(
    (diffObj = difficulty, imgIdx = selectedImageIdx, customRotate = null) => {
      const useRotate = customRotate !== null ? customRotate : diffObj.defaultRotate;
      const { board: nextBoard, rotations: nextRot } = createShuffledBoard(
        diffObj.size,
        useRotate
      );
      setBoard(nextBoard);
      setRotations(nextRot);
      setHistory([]);
      setSelectedSlot(null);
      setMoves(0);
      setSeconds(0);
      setIsSolved(false);
      setHintSlots([]);
      setIsNewRecord(false);
      setShowGhost(diffObj.defaultGhost);
      setRotateMode(useRotate);
    },
    [difficulty, selectedImageIdx]
  );

  useEffect(() => {
    startNewRound(difficulty, selectedImageIdx);
  }, [difficulty, selectedImageIdx, startNewRound]);

  // Timer ticks while playing and not solved
  useEffect(() => {
    if (isSolved || board.length === 0) return undefined;
    const timer = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isSolved, board.length]);

  const checkSolved = useCallback(
    (nextBoard, nextRot) => {
      if (nextBoard.length === 0) return false;
      return nextBoard.every((pieceId, slotIdx) => pieceId === slotIdx && nextRot[slotIdx] % 360 === 0);
    },
    []
  );

  const handlePieceTap = (slotIdx) => {
    if (isSolved) return;
    setHintSlots([]);

    if (selectedSlot === null) {
      playPop();
      setSelectedSlot(slotIdx);
      return;
    }

    if (selectedSlot === slotIdx) {
      // If rotateMode is active, tapping the same selected piece rotates it 90 deg
      if (rotateMode) {
        playPop();
        setHistory((prev) => [
          ...prev,
          { board: [...board], rotations: [...rotations], moves },
        ]);
        const nextRot = [...rotations];
        nextRot[slotIdx] = (nextRot[slotIdx] + 90) % 360;
        const nextMoves = moves + 1;
        setRotations(nextRot);
        setMoves(nextMoves);

        if (board[slotIdx] === slotIdx && nextRot[slotIdx] === 0) {
          playDing();
        }
        if (checkSolved(board, nextRot)) {
          finishPuzzle(seconds, nextMoves);
        }
      } else {
        playPop();
        setSelectedSlot(null);
      }
      return;
    }

    // Swap selectedSlot and slotIdx
    setHistory((prev) => [
      ...prev,
      { board: [...board], rotations: [...rotations], moves },
    ]);
    const nextBoard = [...board];
    const nextRot = [...rotations];
    [nextBoard[selectedSlot], nextBoard[slotIdx]] = [
      nextBoard[slotIdx],
      nextBoard[selectedSlot],
    ];
    [nextRot[selectedSlot], nextRot[slotIdx]] = [
      nextRot[slotIdx],
      nextRot[selectedSlot],
    ];
    const nextMoves = moves + 1;

    setBoard(nextBoard);
    setRotations(nextRot);
    setMoves(nextMoves);
    setSelectedSlot(null);

    const lockedRight =
      (nextBoard[slotIdx] === slotIdx && nextRot[slotIdx] === 0) ||
      (nextBoard[selectedSlot] === selectedSlot && nextRot[selectedSlot] === 0);

    if (checkSolved(nextBoard, nextRot)) {
      finishPuzzle(seconds, nextMoves);
    } else if (lockedRight) {
      playDing();
    } else {
      playPop();
    }
  };

  const handleRotateSelected = () => {
    if (isSolved || selectedSlot === null) return;
    playPop();
    setHistory((prev) => [
      ...prev,
      { board: [...board], rotations: [...rotations], moves },
    ]);
    const nextRot = [...rotations];
    nextRot[selectedSlot] = (nextRot[selectedSlot] + 90) % 360;
    const nextMoves = moves + 1;
    setRotations(nextRot);
    setMoves(nextMoves);
    setHintSlots([]);

    if (board[selectedSlot] === selectedSlot && nextRot[selectedSlot] === 0) {
      playDing();
    }
    if (checkSolved(board, nextRot)) {
      finishPuzzle(seconds, nextMoves);
    }
  };

  const finishPuzzle = (finalSec, finalMoves) => {
    setIsSolved(true);
    setSelectedSlot(null);
    playWinFanfare();
    markDailyMissionDone('puzzle');
    trackDemoCompleted(`puzzle_${difficulty.id}`);
    window.dispatchEvent(new Event('appin:missions-updated'));
    try {
      confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
    } catch {}
    const recordKey = `${difficulty.id}_${currentPuzzle.id}`;
    const { all, isNewRecord: gotNewRecord } = saveBestRecord(
      recordKey,
      finalSec,
      finalMoves
    );
    setBestRecords(all);
    setIsNewRecord(gotNewRecord);
  };

  const handleUndo = () => {
    if (history.length === 0 || isSolved) return;
    playPop();
    const last = history[history.length - 1];
    setBoard(last.board);
    setRotations(last.rotations);
    setMoves(last.moves);
    setHistory((prev) => prev.slice(0, -1));
    setSelectedSlot(null);
    setHintSlots([]);
  };

  const handleHint = () => {
    if (isSolved) return;
    playPop();
    // Find first slot whose piece is wrong
    const wrongSlot = board.findIndex((pieceId, idx) => pieceId !== idx);
    if (wrongSlot !== -1) {
      const targetPieceSlot = board.findIndex((pieceId) => pieceId === wrongSlot);
      setHintSlots([wrongSlot, targetPieceSlot]);
      setSelectedSlot(targetPieceSlot);
      return;
    }
    // Otherwise find a slot whose rotation is not 0
    const rotatedSlot = rotations.findIndex((r) => r % 360 !== 0);
    if (rotatedSlot !== -1) {
      setHintSlots([rotatedSlot]);
      setSelectedSlot(rotatedSlot);
    }
  };

  const correctCount = board.filter(
    (pieceId, idx) => pieceId === idx && rotations[idx] % 360 === 0
  ).length;
  const progressPct = totalPieces > 0 ? Math.round((correctCount / totalPieces) * 100) : 0;
  const bestKey = `${difficulty.id}_${currentPuzzle.id}`;
  const currentBest = bestRecords[bestKey];

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4 pb-8 animate-pop-in">
      {/* Header Mascot & Status */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white/90 border-3 border-sky-200 rounded-3xl p-4 shadow-xs">
        <Mascot
          mood={isSolved ? 'celebrate' : hintSlots.length > 0 ? 'cheer' : 'thinking'}
          isSpeaking={isSolved}
          size="sm"
        />
        <div className="flex-1 text-center sm:text-left">
          <h2 className="text-lg sm:text-xl font-bold text-slate-800 flex items-center justify-center sm:justify-start gap-2">
            <span>🧩 Game Puzzle Foto Real</span>
            <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${difficulty.badgeColor}`}>
              {difficulty.label}
            </span>
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-0.5">
            {isSolved
              ? `Hebat ${childName}! Gambar "${currentPuzzle.title}" selesai dalam ${formatTime(seconds)} & ${moves} langkah!`
              : rotateMode
              ? 'Ketuk 2 keping untuk menukar, atau ketuk keping terpilih lagi untuk memutar 90°!'
              : 'Ketuk 1 keping lalu ketuk keping lain untuk menukar posisinya hingga gambar tersusun utuh!'}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="bg-sky-50 border-2 border-sky-200 rounded-2xl px-3 py-1.5 text-center">
            <div className="text-[10px] font-bold text-sky-600 flex items-center justify-center gap-1">
              <Clock className="w-3 h-3" /> WAKTU
            </div>
            <div className="text-sm font-extrabold text-slate-800">{formatTime(seconds)}</div>
          </div>
          <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl px-3 py-1.5 text-center">
            <div className="text-[10px] font-bold text-amber-600 flex items-center justify-center gap-1">
              <Footprints className="w-3 h-3" /> LANGKAH
            </div>
            <div className="text-sm font-extrabold text-slate-800">{moves}</div>
          </div>
        </div>
      </div>

      {/* 4 Difficulty Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {DIFFICULTIES.map((d) => {
          const active = d.id === difficultyId;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                playPop();
                setDifficultyId(d.id);
              }}
              className={`rounded-2xl border-2 px-3 py-2 text-left transition-all cursor-pointer ${
                active
                  ? `${d.activeColor} shadow-sm scale-[1.02]`
                  : 'bg-white/90 border-slate-200 text-slate-700 hover:border-sky-300'
              }`}
            >
              <div className="text-xs sm:text-sm font-extrabold">{d.label}</div>
              <div className={`text-[11px] font-bold ${active ? 'text-white/90' : 'text-slate-500'}`}>
                {d.sub} • {d.age}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Play Area + Sidebar Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Puzzle Board (Left/Center) */}
        <div className="lg:col-span-7 bg-white/95 border-4 border-sky-300 rounded-3xl p-3 sm:p-4 shadow-md space-y-3">
          {/* Progress Bar + Best Score */}
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-600">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Benar: {correctCount}/{totalPieces} ({progressPct}%)
            </span>
            {currentBest && (
              <span className="flex items-center gap-1 text-amber-600 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                <Trophy className="w-3.5 h-3.5" />
                Rekor: {formatTime(currentBest.seconds)} ({currentBest.moves}x)
              </span>
            )}
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-sky-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Square Puzzle Grid */}
          <div className="relative w-full max-w-[440px] mx-auto aspect-square rounded-2xl overflow-hidden bg-slate-100 border-3 border-slate-300 shadow-inner select-none">
            {/* Ghost Guide Overlay (enabled by default on Easy, toggleable on all levels) */}
            {(showGhost || peekOriginal) && !isSolved && (
              <img
                src={currentPuzzle.image}
                alt="Petunjuk gambar"
                className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-200 ${
                  peekOriginal ? 'opacity-95 z-20' : 'opacity-25 z-0'
                }`}
              />
            )}

            {isSolved ? (
              <div className="relative w-full h-full animate-pop-in">
                <img
                  src={currentPuzzle.image}
                  alt={currentPuzzle.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-transparent to-transparent flex flex-col justify-end p-4 text-white">
                  <div className="flex items-center gap-2 text-lg sm:text-xl font-extrabold">
                    <Sparkles className="w-5 h-5 text-amber-300" />
                    <span>Puzzle Selesai!</span>
                    {isNewRecord && (
                      <span className="bg-amber-400 text-slate-900 text-[10px] font-black px-2 py-0.5 rounded-full">
                        REKOR BARU!
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-white/90">
                    {currentPuzzle.title} • {formatTime(seconds)} • {moves} Langkah
                  </p>
                </div>
              </div>
            ) : (
              <div
                className="relative z-10 grid w-full h-full"
                style={{
                  gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
                }}
              >
                {board.map((pieceId, slotIdx) => {
                  const row = Math.floor(pieceId / size);
                  const col = pieceId % size;
                  const bgX = size > 1 ? (col / (size - 1)) * 100 : 0;
                  const bgY = size > 1 ? (row / (size - 1)) * 100 : 0;
                  const rot = rotations[slotIdx] || 0;
                  const isCorrectPos = pieceId === slotIdx && rot % 360 === 0;
                  const isSelected = selectedSlot === slotIdx;
                  const isHinted = hintSlots.includes(slotIdx);

                  return (
                    <button
                      key={slotIdx}
                      type="button"
                      onClick={() => handlePieceTap(slotIdx)}
                      aria-label={`Keping puzzle posisi ${slotIdx + 1}`}
                      className={`relative w-full h-full overflow-hidden border transition-all duration-150 cursor-pointer focus:outline-none ${
                        isSelected
                          ? 'ring-4 ring-amber-400 border-amber-300 z-20 scale-[0.96] shadow-lg'
                          : isHinted
                          ? 'ring-4 ring-emerald-400 border-emerald-300 z-20 animate-pulse'
                          : isCorrectPos
                          ? 'border-emerald-400/70'
                          : 'border-white/70 hover:brightness-105'
                      }`}
                    >
                      <div
                        className="w-full h-full transition-transform duration-200"
                        style={{
                          backgroundImage: `url(${currentPuzzle.image})`,
                          backgroundSize: `${size * 100}% ${size * 100}%`,
                          backgroundPosition: `${bgX}% ${bgY}%`,
                          transform: `rotate(${rot}deg)`,
                          opacity: showGhost && !isCorrectPos ? 0.92 : 1,
                        }}
                      />
                      {/* Number guide on Easy mode when not yet in correct spot */}
                      {difficulty.id === 'easy' && !isCorrectPos && (
                        <span className="absolute top-1 left-1 bg-slate-900/65 text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center pointer-events-none">
                          {pieceId + 1}
                        </span>
                      )}
                      {isCorrectPos && (
                        <span className="absolute bottom-1 right-1 bg-emerald-500/85 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center pointer-events-none shadow-xs">
                          ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Action Toolbar: Undo, Hint, Peek, Rotate, Shuffle */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0 || isSolved}
              className={`rounded-2xl border-2 px-3.5 py-2 text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                history.length === 0 || isSolved
                  ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100 cursor-pointer active:scale-95'
              }`}
            >
              <Undo2 className="w-4 h-4" />
              Undo ({history.length})
            </button>

            <button
              type="button"
              onClick={handleHint}
              disabled={isSolved}
              className={`rounded-2xl border-2 px-3.5 py-2 text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                isSolved
                  ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100 cursor-pointer active:scale-95'
              }`}
            >
              <Lightbulb className="w-4 h-4" />
              Petunjuk
            </button>

            <button
              type="button"
              onMouseDown={() => setPeekOriginal(true)}
              onMouseUp={() => setPeekOriginal(false)}
              onMouseLeave={() => setPeekOriginal(false)}
              onTouchStart={() => setPeekOriginal(true)}
              onTouchEnd={() => setPeekOriginal(false)}
              onClick={() => {
                playPop();
                setShowGhost((v) => !v);
              }}
              className={`rounded-2xl border-2 px-3.5 py-2 text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                showGhost
                  ? 'bg-sky-100 border-sky-400 text-sky-700'
                  : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
              title="Klik untuk nyalakan/matikan bayangan petunjuk"
            >
              <Eye className="w-4 h-4" />
              {showGhost ? 'Bayangan: ON' : 'Bayangan: OFF'}
            </button>

            {rotateMode && (
              <button
                type="button"
                onClick={handleRotateSelected}
                disabled={selectedSlot === null || isSolved}
                className={`rounded-2xl border-2 px-3.5 py-2 text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                  selectedSlot === null || isSolved
                    ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-purple-50 border-purple-300 text-purple-700 hover:bg-purple-100 cursor-pointer active:scale-95'
                }`}
              >
                <RotateCw className="w-4 h-4" />
                Putar 90°
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                playPop();
                startNewRound(difficulty, selectedImageIdx, rotateMode);
              }}
              className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-3.5 py-2 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Shuffle className="w-4 h-4" />
              Acak Ulang
            </button>
          </div>

          {/* Solved Action Buttons */}
          {isSolved && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 border-t border-slate-200">
              {difficultyId !== 'master' && (
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    const idx = DIFFICULTIES.findIndex((d) => d.id === difficultyId);
                    if (idx < DIFFICULTIES.length - 1) {
                      setDifficultyId(DIFFICULTIES[idx + 1].id);
                    }
                  }}
                  className="rounded-full bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 shadow-md cursor-pointer"
                >
                  Coba Tingkat Lebih Sulit →
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  playPop();
                  const nextIdx = (selectedImageIdx + 1) % PUZZLE_IMAGES.length;
                  const nextLocked = !unlocked && nextIdx >= 2;
                  if (nextLocked) {
                    onLockedClick?.();
                    return;
                  }
                  setSelectedImageIdx(nextIdx);
                }}
                className="rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 shadow-md cursor-pointer"
              >
                Gambar Berikutnya →
              </button>
            </div>
          )}
        </div>

        {/* Right Panel: Preview + Mode Putar + 12 Real Photo Themes */}
        <div className="lg:col-span-5 space-y-3">
          {/* Reference Picture & Mode Putar Toggle */}
          <div className="bg-white/95 border-3 border-amber-200 rounded-3xl p-3.5 shadow-xs flex items-center gap-3">
            <img
              src={currentPuzzle.image}
              alt={currentPuzzle.title}
              className="w-20 h-20 rounded-2xl object-cover border-2 border-amber-300 shrink-0 shadow-xs"
            />
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-bold text-amber-600 uppercase tracking-wide">
                Foto Contoh • {currentPuzzle.category}
              </div>
              <div className="text-sm font-extrabold text-slate-800 truncate">
                {currentPuzzle.title}
              </div>
              <label className="mt-2 inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rotateMode}
                  onChange={(e) => {
                    playPop();
                    startNewRound(difficulty, selectedImageIdx, e.target.checked);
                  }}
                  className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                />
                <span>Mode Putar Keping (Ekstra Sulit)</span>
              </label>
            </div>
          </div>

          {/* 12 Real Photo Gallery */}
          <div className="bg-white/95 border-3 border-sky-200 rounded-3xl p-3.5 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-800">
                🖼️ Pilih Gambar Puzzle ({PUZZLE_IMAGES.length} Gambar)
              </h3>
              {!unlocked && (
                <span className="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
                  2 Foto Gratis • Lainnya Pro
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 max-h-[340px] overflow-y-auto pr-1">
              {PUZZLE_IMAGES.map((item, idx) => {
                const isLocked = !unlocked && idx >= 2;
                const active = idx === selectedImageIdx;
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
                      setSelectedImageIdx(idx);
                    }}
                    className={`relative rounded-2xl overflow-hidden border-3 text-left transition-all cursor-pointer group ${
                      active
                        ? 'border-sky-500 ring-2 ring-sky-300 scale-[1.02]'
                        : isLocked
                        ? 'border-slate-200 opacity-75 hover:opacity-95'
                        : 'border-slate-200 hover:border-sky-300'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="w-full aspect-square object-cover"
                    />
                    {isLocked && (
                      <div className="absolute inset-0 bg-slate-900/45 flex items-center justify-center">
                        <span className="bg-white/90 text-slate-800 rounded-full p-1.5 shadow-sm">
                          <Lock className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    )}
                    <div className="p-1.5 bg-white/95">
                      <div className="text-[10px] font-extrabold text-slate-800 truncate">
                        {item.title}
                      </div>
                      <div className="text-[9px] font-bold text-slate-500 truncate">
                        {item.category}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
