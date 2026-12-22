import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw, Volume2 } from 'lucide-react';
import { playPop, playStepNote, playBoing, playWinFanfare } from '../../utils/sfx';
import { speak, stopSpeech } from '../../utils/speech';
import { getArtUrl } from '../../utils/worksheetArt';
import { useLevelHint } from './useLevelHint';
import HintTimerBar from './HintTimerBar';

function findNextStep(grid, pos, goal) {
  const rows = grid.length;
  const cols = grid[0]?.length || 0;
  const dirs = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ];
  const queue = [{ r: pos.r, c: pos.c, first: null }];
  const seen = new Set([`${pos.r},${pos.c}`]);
  while (queue.length > 0) {
    const cur = queue.shift();
    if (cur.r === goal.r && cur.c === goal.c) return cur.first;
    for (const [dr, dc] of dirs) {
      const nr = cur.r + dr;
      const nc = cur.c + dc;
      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
      if (grid[nr][nc] === 1) continue;
      const k = `${nr},${nc}`;
      if (!seen.has(k)) {
        seen.add(k);
        queue.push({ r: nr, c: nc, first: cur.first || { r: nr, c: nc } });
      }
    }
  }
  return null;
}

export default function MazeDrawWorksheet({
  page,
  levelNum = 1,
  childName = 'Teman',
  onPageComplete,
}) {
  const grid = page?.grid || [];
  const start = page?.start || { r: 0, c: 0 };
  const goal = page?.goal || { r: Math.max(0, grid.length - 1), c: Math.max(0, (grid[0]?.length || 1) - 1) };

  const [pos, setPos] = useState(start);
  const [trail, setTrail] = useState([`${start.r},${start.c}`]);
  const [isDragging, setIsDragging] = useState(false);
  const [won, setWon] = useState(false);
  const [shakeBoard, setShakeBoard] = useState(false);

  const { showHint, secondsLeft, isPaused, togglePause, triggerHint, hideHint } = useLevelHint(
    levelNum,
    `${page?.id}-${pos.r}-${pos.c}`,
    won
  );

  useEffect(() => {
    setPos(start);
    setTrail([`${start.r},${start.c}`]);
    setIsDragging(false);
    setWon(false);
    speak(page?.voicePrompt || `Tarik jalan atau ketuk petak untuk menuju ${page?.targetName || 'tujuan'}!`, {
      lang: 'id-ID',
      rate: 0.98,
      pitch: 1.24,
    });
    return () => stopSpeech();
  }, [page]);

  const nextHintTile = useMemo(() => findNextStep(grid, pos, goal), [grid, pos, goal]);

  const tryMoveTo = (r, c) => {
    if (won) return;
    if (r === pos.r && c === pos.c) return;
    const dist = Math.abs(r - pos.r) + Math.abs(c - pos.c);
    if (dist !== 1) return;
    if (grid[r]?.[c] === 1) {
      playBoing();
      setShakeBoard(true);
      setTimeout(() => setShakeBoard(false), 380);
      return;
    }

    const nextPos = { r, c };
    setPos(nextPos);
    setTrail((prev) => (prev.includes(`${r},${c}`) ? prev : [...prev, `${r},${c}`]));
    playStepNote(trail.length);

    if (r === goal.r && c === goal.c) {
      setWon(true);
      setIsDragging(false);
      playWinFanfare();
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
      speak(`Yeay! ${childName} berhasil melewati labirin!`, {
        lang: 'id-ID',
        rate: 1.0,
        pitch: 1.32,
      });
      setTimeout(() => onPageComplete?.(), 1100);
    }
  };

  const handlePointerMove = (e) => {
    if (!isDragging || won) return;
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-maze-cell]');
    if (!el) return;
    const [r, c] = el.getAttribute('data-maze-cell').split(',').map(Number);
    tryMoveTo(r, c);
  };

  const cols = grid[0]?.length || 5;
  const heroImg = getArtUrl(page?.heroArt || 'maze-explorer');

  return (
    <div className="w-full max-w-xl mx-auto text-center space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            playPop();
            speak(page?.voicePrompt || 'Geser jarimu atau ketuk kotak putih menuju tujuan!', {
              lang: 'id-ID',
              rate: 0.98,
            });
          }}
          className="inline-flex items-center gap-2 bg-white/95 border-3 border-emerald-400 rounded-2xl sm:rounded-full px-4 py-1.5 text-sm sm:text-base font-bold text-slate-800 shadow-xs cursor-pointer"
        >
          <Volume2 className="w-4 h-4 text-emerald-600 animate-pulse shrink-0" />
          <span>{page?.title || 'Labirin Tarik Garis'}</span>
        </button>

        <HintTimerBar
          showHint={showHint}
          secondsLeft={secondsLeft}
          isPaused={isPaused}
          isSolved={won}
          onTogglePause={togglePause}
          onTriggerHint={triggerHint}
          onHideHint={hideHint}
        />

        <button
          type="button"
          onClick={() => {
            playPop();
            setPos(start);
            setTrail([`${start.r},${start.c}`]);
            setWon(false);
          }}
          className="w-8 h-8 rounded-full bg-rose-100 border-2 border-rose-300 text-rose-600 flex items-center justify-center cursor-pointer"
          aria-label="Ulangi labirin"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      <div
        onPointerMove={handlePointerMove}
        onPointerUp={() => setIsDragging(false)}
        onPointerCancel={() => setIsDragging(false)}
        className={`bg-gradient-to-br from-emerald-50 via-white to-sky-50 border-4 border-emerald-300 border-b-8 rounded-3xl p-3 sm:p-5 shadow-xl touch-none select-none ${
          shakeBoard ? 'animate-shake' : ''
        }`}
      >
        <p className="text-xs font-bold text-slate-500 mb-2">
          👆 Geser jari dari karakter ke jalan yang terbuka atau ketuk kotak langkah demi langkah!
        </p>

        <div
          className="grid gap-1 sm:gap-1.5 w-full max-w-[330px] aspect-square mx-auto"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {grid.map((rowArr, r) =>
            rowArr.map((cellVal, c) => {
              const isWall = cellVal === 1;
              const isHero = pos.r === r && pos.c === c;
              const isGoal = goal.r === r && goal.c === c;
              const isTrail = trail.includes(`${r},${c}`);
              const isHint = showHint && !won && nextHintTile?.r === r && nextHintTile?.c === c;

              return (
                <button
                  key={`${r}-${c}`}
                  data-maze-cell={`${r},${c}`}
                  type="button"
                  onPointerDown={() => {
                    setIsDragging(true);
                    tryMoveTo(r, c);
                  }}
                  className={`relative rounded-xl border-2 flex items-center justify-center transition-all overflow-hidden ${
                    isWall
                      ? 'bg-slate-700 border-slate-800 shadow-inner cursor-not-allowed'
                      : isHint
                      ? 'bg-amber-200 border-amber-500 animate-glow-pulse cursor-pointer'
                      : isGoal
                      ? 'bg-emerald-100 border-emerald-400 cursor-pointer'
                      : isTrail
                      ? 'bg-sky-200 border-sky-400 cursor-pointer'
                      : 'bg-white border-sky-200 hover:bg-sky-50 cursor-pointer'
                  }`}
                >
                  {isHint && (
                    <span className="text-sm sm:text-base animate-tap-finger pointer-events-none">
                      👆
                    </span>
                  )}
                  {isTrail && !isHero && !isGoal && !isHint && (
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-500/70" />
                  )}
                  {isGoal && !isHero && (
                    <span className="text-xl sm:text-2xl animate-bounce">
                      {page?.targetEmoji || '🥑'}
                    </span>
                  )}
                  {isHero && (
                    heroImg ? (
                      <img
                        src={heroImg}
                        alt="Explorer"
                        className={`w-4/5 h-4/5 object-contain ${won ? 'animate-bounce' : 'animate-float-slow'}`}
                      />
                    ) : (
                      <span className="text-xl sm:text-2xl">🧒</span>
                    )
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
