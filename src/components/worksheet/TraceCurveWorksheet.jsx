import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, Sparkles } from 'lucide-react';
import { playPop, playStepNote, playWinFanfare } from '../../utils/sfx';
import { speak, stopSpeech } from '../../utils/speech';
import { getArtUrl } from '../../utils/worksheetArt';
import { useLevelHint } from './useLevelHint';
import HintTimerBar from './HintTimerBar';

export default function TraceCurveWorksheet({
  page,
  levelNum = 1,
  childName = 'Teman',
  onPageComplete,
}) {
  const waypoints = page?.waypoints || [
    { x: 18, y: 74, icon: '💊' },
    { x: 38, y: 34, icon: '💊' },
    { x: 60, y: 70, icon: '💊' },
    { x: 82, y: 30, icon: '🏆' },
  ];
  const obstacles = page?.obstacles || [
    { x: 36, y: 66, icon: '🦠' },
    { x: 62, y: 32, icon: '🦠' },
  ];

  const [reachedCount, setReachedCount] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [completed, setCompleted] = useState(false);
  const svgRef = useRef(null);

  const { showHint, secondsLeft, isPaused, togglePause, triggerHint, hideHint } = useLevelHint(
    levelNum,
    `${page?.id}-${reachedCount}`,
    completed
  );

  useEffect(() => {
    setReachedCount(1);
    setIsDragging(false);
    setCompleted(false);
    speak(page?.voicePrompt || 'Ikuti jalur melengkung sampai tujuan tanpa menyentuh rintangan!', {
      lang: 'id-ID',
      rate: 0.98,
      pitch: 1.24,
    });
    return () => stopSpeech();
  }, [page]);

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

  const advanceTo = (idx) => {
    if (completed || idx !== reachedCount) return;
    const next = reachedCount + 1;
    setReachedCount(next);
    playStepNote(idx - 1);
    if (next >= waypoints.length) {
      setCompleted(true);
      setIsDragging(false);
      playWinFanfare();
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
      speak(`Hebat ${childName}! Berhasil sampai tujuan!`, {
        lang: 'id-ID',
        rate: 1.0,
        pitch: 1.32,
      });
      setTimeout(() => onPageComplete?.(), 1200);
    }
  };

  const handlePointer = (e) => {
    if (completed) return;
    const pt = toSvgCoords(e.clientX, e.clientY);
    if (!pt) return;
    const target = waypoints[reachedCount];
    if (target && Math.hypot(pt.x - target.x, pt.y - target.y) < 12) {
      advanceTo(reachedCount);
    }
  };

  const heroImg = getArtUrl(page?.heroArt || 'doctor-hero');
  const nextPoint = waypoints[reachedCount];
  const pathD = waypoints
    .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
    .join(' ');
  const activeD = waypoints
    .slice(0, reachedCount)
    .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
    .join(' ');

  return (
    <div className="w-full max-w-2xl mx-auto text-center space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            playPop();
            speak(page?.voicePrompt || 'Ikuti jalur sampai tujuan ya!', {
              lang: 'id-ID',
              rate: 0.98,
            });
          }}
          className="inline-flex items-center gap-2 bg-white/95 border-3 border-sky-400 rounded-2xl sm:rounded-full px-4 py-1.5 text-sm sm:text-base font-bold text-slate-800 shadow-xs cursor-pointer"
        >
          <Volume2 className="w-4 h-4 text-sky-500 animate-pulse shrink-0" />
          <span>{page?.title || 'Ikuti Jalur Menuju Tujuan'}</span>
        </button>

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

      <div className="relative bg-gradient-to-br from-sky-100 via-cyan-50 to-indigo-100 border-4 border-sky-300 border-b-8 rounded-3xl p-4 shadow-xl overflow-hidden">
        <div className="relative w-full aspect-[16/10] max-h-[340px] touch-none select-none">
          <svg
            ref={svgRef}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="w-full h-full cursor-pointer"
            onPointerDown={(e) => {
              setIsDragging(true);
              handlePointer(e);
            }}
            onPointerMove={(e) => {
              if (isDragging) handlePointer(e);
            }}
            onPointerUp={() => setIsDragging(false)}
            onPointerCancel={() => setIsDragging(false)}
          >
            {/* Outer Road */}
            <path
              d={pathD}
              fill="none"
              stroke="#ffffff"
              strokeWidth="15"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={pathD}
              fill="none"
              stroke="#cbd5e1"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
            {/* Glowing Completed Ribbon */}
            {reachedCount > 1 && (
              <path
                d={activeD}
                fill="none"
                stroke="#10b981"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>

          {/* Animated Obstacles beside the road */}
          {obstacles.map((ob, i) => (
            <div
              key={`ob-${i}`}
              className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl sm:text-3xl pointer-events-none animate-wiggle"
              style={{ left: `${ob.x}%`, top: `${ob.y}%`, animationDelay: `${i * 0.3}s` }}
            >
              {ob.icon}
            </div>
          ))}

          {/* Interactive Waypoint Nodes */}
          {waypoints.map((wp, i) => {
            const isStart = i === 0;
            const isDone = i < reachedCount;
            const isNext = i === reachedCount && !completed;

            return (
              <button
                key={`wp-${i}`}
                type="button"
                onClick={() => advanceTo(i)}
                style={{ left: `${wp.x}%`, top: `${wp.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 sm:w-14 sm:h-14 rounded-full border-3 flex items-center justify-center shadow-md transition-all cursor-pointer ${
                  isDone
                    ? 'bg-emerald-400 border-emerald-600 scale-105'
                    : isNext && showHint
                    ? 'bg-amber-300 border-amber-500 animate-glow-pulse z-20'
                    : 'bg-white border-sky-400 animate-float-slow z-10'
                }`}
              >
                {isNext && showHint && (
                  <span className="absolute -top-5 -right-2 text-xl animate-tap-finger pointer-events-none">
                    👆
                  </span>
                )}
                {isStart && heroImg ? (
                  <img src={heroImg} alt="Hero" className="w-10 h-10 object-contain" />
                ) : (
                  <span className="text-2xl sm:text-3xl">{wp.icon}</span>
                )}
              </button>
            );
          })}
        </div>

        {completed && (
          <div className="mt-2 inline-flex items-center gap-1.5 bg-emerald-400 text-white font-extrabold text-sm px-4 py-1.5 rounded-full shadow animate-pop-in">
            <Sparkles className="w-4 h-4" />
            Jalur selesai! Hebat!
          </div>
        )}
      </div>
    </div>
  );
}
