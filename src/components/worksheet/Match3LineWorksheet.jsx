import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { Volume2 } from 'lucide-react';
import { playPop, playDing, playBoing, playCollectStar } from '../../utils/sfx';
import { speak, stopSpeech } from '../../utils/speech';
import { getArtUrl } from '../../utils/worksheetArt';
import { useLevelHint } from './useLevelHint';
import HintTimerBar from './HintTimerBar';

const LINE_COLORS = ['#10b981', '#0ea5e9', '#ec4899', '#f59e0b'];

function findAllValidLines(grid) {
  const rows = grid.length;
  const cols = grid[0]?.length || 0;
  const lines = [];
  const dirs = [
    [0, 1],  // horizontal
    [1, 0],  // vertical
    [1, 1],  // diag down-right
    [1, -1], // diag down-left
  ];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const val = grid[r][c];
      for (const [dr, dc] of dirs) {
        const r2 = r + dr;
        const c2 = c + dc;
        const r3 = r + dr * 2;
        const c3 = c + dc * 2;
        if (r3 >= 0 && r3 < rows && c3 >= 0 && c3 < cols) {
          if (grid[r2][c2] === val && grid[r3][c3] === val) {
            lines.push({
              key: `${r},${c}-${r2},${c2}-${r3},${c3}`,
              cells: [
                { r, c },
                { r: r2, c: c2 },
                { r: r3, c: c3 },
              ],
            });
          }
        }
      }
    }
  }
  return lines;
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

export default function Match3LineWorksheet({
  page,
  levelNum = 1,
  childName = 'Teman',
  onPageComplete,
}) {
  const grid = page?.grid || [];
  const targetLines = page?.targetLines || 2;
  const [selectedCells, setSelectedCells] = useState([]);
  const [foundLines, setFoundLines] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [shakeBoard, setShakeBoard] = useState(false);

  const allValidLines = useMemo(() => findAllValidLines(grid), [grid]);
  const isDone = foundLines.length >= Math.min(targetLines, Math.max(1, allValidLines.length));

  const hintLine = useMemo(() => {
    const foundKeys = new Set(foundLines.map((l) => l.key));
    return allValidLines.find((l) => !foundKeys.has(l.key)) || allValidLines[0];
  }, [allValidLines, foundLines]);

  const { showHint, secondsLeft, isPaused, togglePause, triggerHint, hideHint } = useLevelHint(
    levelNum,
    `${page?.id}-${foundLines.length}`,
    isDone
  );

  useEffect(() => {
    setSelectedCells([]);
    setFoundLines([]);
    setIsDragging(false);
    speak(page?.voicePrompt || 'Tarik garis lurus menghubungkan 3 gambar yang sama ya!', {
      lang: 'id-ID',
      rate: 0.98,
      pitch: 1.24,
    });
    return () => stopSpeech();
  }, [page]);

  const validateSelection = (cells) => {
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
      confetti({ particleCount: 45, spread: 60, origin: { y: 0.65 } });
      const next = [...foundLines, { key, cells: sorted }];
      setFoundLines(next);
      setSelectedCells([]);

      if (next.length >= Math.min(targetLines, Math.max(1, allValidLines.length))) {
        playDing();
        speak(`Hebat sekali ${childName}! Semua garis ketemu!`, {
          lang: 'id-ID',
          rate: 1.0,
          pitch: 1.3,
        });
        setTimeout(() => onPageComplete?.(), 950);
      }
    } else {
      playBoing();
      setShakeBoard(true);
      setSelectedCells([]);
      setTimeout(() => setShakeBoard(false), 420);
    }
  };

  const addCell = (r, c) => {
    if (isDone) return;
    if (selectedCells.some((p) => p.r === r && p.c === c)) return;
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
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-cell]');
    if (!el) return;
    const [r, c] = el.getAttribute('data-cell').split(',').map(Number);
    if (!selectedCells.some((p) => p.r === r && p.c === c)) {
      addCell(r, c);
    }
  };

  const cols = grid[0]?.length || 4;
  const rows = grid.length || 4;
  const goalCount = Math.min(targetLines, Math.max(1, allValidLines.length));

  return (
    <div className="w-full max-w-xl mx-auto text-center space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            playPop();
            speak(page?.voicePrompt || 'Tarik garis 3 gambar yang sama secara lurus!', {
              lang: 'id-ID',
              rate: 0.98,
            });
          }}
          className="inline-flex items-center gap-2 bg-white/95 border-3 border-pink-400 rounded-2xl sm:rounded-full px-4 py-1.5 text-sm sm:text-base font-bold text-slate-800 shadow-xs cursor-pointer"
        >
          <Volume2 className="w-4 h-4 text-pink-500 animate-pulse shrink-0" />
          <span>{page?.title || 'Ayo Menarik Garis (3 Gambar Sama)'}</span>
        </button>

        <span className="bg-pink-100 border-2 border-pink-300 rounded-full px-3 py-1 text-xs font-bold text-pink-700">
          {foundLines.length}/{goalCount} Garis
        </span>

        <HintTimerBar
          showHint={showHint}
          secondsLeft={secondsLeft}
          isPaused={isPaused}
          isSolved={isDone}
          onTogglePause={togglePause}
          onTriggerHint={triggerHint}
          onHideHint={hideHint}
        />
      </div>

      <div
        onPointerMove={handlePointerMove}
        onPointerUp={() => setIsDragging(false)}
        onPointerCancel={() => setIsDragging(false)}
        className={`relative bg-white/95 border-4 border-pink-300 border-b-8 rounded-3xl p-3 sm:p-5 shadow-xl touch-none select-none ${
          shakeBoard ? 'animate-shake' : ''
        }`}
      >
        <div className="relative w-full max-w-[360px] mx-auto aspect-square">
          {/* SVG overlay for found straight lines */}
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
                  strokeWidth="14"
                  strokeLinecap="round"
                  opacity="0.85"
                />
              );
            })}
          </svg>

          <div
            className="grid gap-1.5 sm:gap-2 w-full h-full"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {grid.map((rowArr, r) =>
              rowArr.map((itemKey, c) => {
                const isSelected = selectedCells.some((p) => p.r === r && p.c === c);
                const isInFound = foundLines.some((l) =>
                  l.cells.some((p) => p.r === r && p.c === c)
                );
                const isHintCell =
                  showHint &&
                  !isDone &&
                  hintLine?.cells.some((p) => p.r === r && p.c === c);
                const imgSrc = getArtUrl(itemKey);

                return (
                  <button
                    key={`${r}-${c}`}
                    data-cell={`${r},${c}`}
                    type="button"
                    onPointerDown={() => {
                      setIsDragging(true);
                      addCell(r, c);
                    }}
                    className={`relative rounded-2xl border-3 flex items-center justify-center p-1.5 transition-all cursor-pointer ${
                      isInFound
                        ? 'bg-emerald-100 border-emerald-400'
                        : isSelected
                        ? 'bg-sky-100 border-sky-500 scale-105 ring-2 ring-sky-300'
                        : isHintCell
                        ? 'bg-amber-100 border-amber-400 animate-glow-pulse'
                        : 'bg-amber-50/70 border-slate-200 hover:bg-sky-50'
                    }`}
                  >
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={itemKey}
                        className="w-full h-full object-contain pointer-events-none animate-float-slow"
                        style={{ animationDelay: `${((r + c) % 4) * 0.25}s` }}
                      />
                    ) : (
                      <span className="text-2xl sm:text-3xl pointer-events-none">{itemKey}</span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
