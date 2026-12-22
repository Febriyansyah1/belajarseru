import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, Sparkles } from 'lucide-react';
import { playPop, playStepNote, playWinFanfare, playBoing } from '../../utils/sfx';
import { speak, stopSpeech } from '../../utils/speech';
import { getArtUrl } from '../../utils/worksheetArt';
import { useLevelHint } from './useLevelHint';
import HintTimerBar from './HintTimerBar';

const DOT_COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

export default function ConnectDotsWorksheet({
  page,
  levelNum = 1,
  childName = 'Teman',
  onPageComplete,
}) {
  const dots = page?.dots || [];
  const [connectedCount, setConnectedCount] = useState(1); // Dot 1 starts lit
  const [isDragging, setIsDragging] = useState(false);
  const [pointerPos, setPointerPos] = useState(null);
  const [completed, setCompleted] = useState(false);
  const svgRef = useRef(null);

  const { showHint, secondsLeft, isPaused, togglePause, triggerHint, hideHint } = useLevelHint(
    levelNum,
    `${page?.id}-${connectedCount}`,
    completed
  );

  useEffect(() => {
    setConnectedCount(1);
    setIsDragging(false);
    setPointerPos(null);
    setCompleted(false);
    speak(page?.voicePrompt || `Hubungkan titik angka 1 sampai ${dots.length} ya!`, {
      lang: 'id-ID',
      rate: 0.98,
      pitch: 1.24,
    });
    return () => stopSpeech();
  }, [page, dots.length]);

  const toSvgCoords = (clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * 100,
      y: ((clientY - rect.top) / rect.height) * 100,
    };
  };

  const advanceToDot = (idx) => {
    if (completed) return;
    if (idx === connectedCount) {
      const nextCount = connectedCount + 1;
      setConnectedCount(nextCount);
      playStepNote(idx - 1);
      if (nextCount >= dots.length) {
        setCompleted(true);
        setIsDragging(false);
        setPointerPos(null);
        playWinFanfare();
        confetti({ particleCount: 75, spread: 75, origin: { y: 0.6 } });
        speak(`Wah, muncul ${page?.revealName || 'gambar'}! Hebat ${childName}!`, {
          lang: 'id-ID',
          rate: 1.0,
          pitch: 1.32,
        });
        setTimeout(() => onPageComplete?.(), 1450);
      }
    } else if (idx > connectedCount) {
      playBoing();
    }
  };

  const handlePointerDown = (e) => {
    if (completed) return;
    const pt = toSvgCoords(e.clientX, e.clientY);
    if (!pt) return;
    setIsDragging(true);
    setPointerPos(pt);
    // Also check if user pressed directly on next dot
    const nextDot = dots[connectedCount];
    if (nextDot && Math.hypot(pt.x - nextDot.x, pt.y - nextDot.y) < 9.5) {
      advanceToDot(connectedCount);
    }
  };

  const handlePointerMove = (e) => {
    if (!isDragging || completed) return;
    const pt = toSvgCoords(e.clientX, e.clientY);
    if (!pt) return;
    setPointerPos(pt);
    const nextDot = dots[connectedCount];
    if (nextDot && Math.hypot(pt.x - nextDot.x, pt.y - nextDot.y) < 9.5) {
      advanceToDot(connectedCount);
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setPointerPos(null);
  };

  const revealImg = getArtUrl(page?.revealArt || 'dots-dino');
  const lastDot = dots[Math.max(0, connectedCount - 1)];
  const nextTargetDot = dots[connectedCount];

  return (
    <div className="w-full max-w-xl mx-auto text-center space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            playPop();
            speak(page?.voicePrompt || `Hubungkan titik dari 1 sampai ${dots.length}!`, {
              lang: 'id-ID',
              rate: 0.98,
            });
          }}
          className="inline-flex items-center gap-2 bg-white/95 border-3 border-sky-300 rounded-2xl sm:rounded-full px-4 py-1.5 text-sm sm:text-base font-bold text-slate-800 shadow-xs cursor-pointer"
        >
          <Volume2 className="w-4 h-4 text-sky-500 animate-pulse shrink-0" />
          <span>{page?.title || `Hubungkan Titik 1–${dots.length}`}</span>
        </button>

        <span className="bg-sky-100 border-2 border-sky-300 rounded-full px-3 py-1 text-xs font-bold text-sky-700">
          {Math.min(connectedCount, dots.length)}/{dots.length}
        </span>

        <HintTimerBar
          showHint={showHint}
          secondsLeft={secondsLeft}
          isPaused={isPaused}
          isSolved={completed}
          onTogglePause={togglePause}
          onTriggerHint={triggerHint}
          onHideHint={hideHint}
        />
      </div>

      {/* Interactive Connect-the-Dots Canvas */}
      <div className="relative bg-gradient-to-b from-sky-50 via-white to-emerald-50 border-4 border-sky-300 border-b-8 rounded-3xl p-3 sm:p-4 shadow-xl overflow-hidden">
        <div className="relative w-full max-w-[360px] aspect-square mx-auto touch-none select-none">
          {/* Faint silhouette / revealed bright artwork */}
          {revealImg && (
            <img
              src={revealImg}
              alt={page?.revealName || 'Gambar'}
              className={`absolute inset-4 w-[calc(100%-2rem)] h-[calc(100%-2rem)] object-contain pointer-events-none transition-all duration-500 ${
                completed
                  ? 'opacity-100 scale-105 animate-bounce'
                  : 'opacity-15 grayscale'
              }`}
            />
          )}

          <svg
            ref={svgRef}
            viewBox="0 0 100 100"
            className="relative z-10 w-full h-full cursor-crosshair"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            {/* Hint dashed line from current dot to next dot */}
            {showHint && !completed && lastDot && nextTargetDot && (
              <line
                x1={lastDot.x}
                y1={lastDot.y}
                x2={nextTargetDot.x}
                y2={nextTargetDot.y}
                stroke="#f59e0b"
                strokeWidth="1.6"
                strokeDasharray="2.5 2"
                opacity="0.85"
              />
            )}

            {/* Connected rainbow segments */}
            {dots.slice(0, Math.max(0, connectedCount - 1)).map((d, i) => {
              const nextD = dots[i + 1];
              if (!nextD) return null;
              return (
                <line
                  key={`seg-${i}`}
                  x1={d.x}
                  y1={d.y}
                  x2={nextD.x}
                  y2={nextD.y}
                  stroke={DOT_COLORS[i % DOT_COLORS.length]}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              );
            })}

            {/* Live dragging beam */}
            {isDragging && !completed && lastDot && pointerPos && (
              <line
                x1={lastDot.x}
                y1={lastDot.y}
                x2={pointerPos.x}
                y2={pointerPos.y}
                stroke="#38bdf8"
                strokeWidth="2"
                strokeDasharray="2 1.5"
                strokeLinecap="round"
              />
            )}

            {/* Numbered Dots */}
            {!completed &&
              dots.map((d, i) => {
                const isDone = i < connectedCount;
                const isNext = i === connectedCount;
                return (
                  <g
                    key={`dot-${i}`}
                    onClick={() => advanceToDot(i)}
                    className="cursor-pointer"
                  >
                    {isNext && showHint && (
                      <circle
                        cx={d.x}
                        cy={d.y}
                        r="7"
                        fill="#fbbf24"
                        opacity="0.35"
                      >
                        <animate attributeName="r" values="5;8.5;5" dur="1.1s" repeatCount="indefinite" />
                      </circle>
                    )}
                    <circle
                      cx={d.x}
                      cy={d.y}
                      r={isNext ? '4.4' : '3.8'}
                      fill={isDone ? '#10b981' : isNext && showHint ? '#f59e0b' : '#ffffff'}
                      stroke={isDone ? '#047857' : isNext ? '#d97706' : '#0284c7'}
                      strokeWidth="1.2"
                    />
                    <text
                      x={d.x}
                      y={d.y + 0.4}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="3.4"
                      fontWeight="bold"
                      fill={isDone || (isNext && showHint) ? '#ffffff' : '#0f172a'}
                    >
                      {i + 1}
                    </text>
                  </g>
                );
              })}
          </svg>

          {showHint && !completed && nextTargetDot && (
            <div
              className="absolute z-20 pointer-events-none text-2xl animate-tap-finger"
              style={{
                left: `calc(${nextTargetDot.x}% - 8px)`,
                top: `calc(${nextTargetDot.y}% - 28px)`,
              }}
            >
              👆
            </div>
          )}
        </div>

        {completed && (
          <div className="mt-2 inline-flex items-center gap-1.5 bg-emerald-400 text-white font-extrabold text-sm px-4 py-1.5 rounded-full shadow animate-pop-in">
            <Sparkles className="w-4 h-4" />
            Yeay! Gambar {page?.revealName} selesai!
          </div>
        )}
      </div>
    </div>
  );
}
