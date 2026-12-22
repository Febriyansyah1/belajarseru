import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, Check } from 'lucide-react';
import { playPop, playDing, playBoing, playCollectStar } from '../../utils/sfx';
import { speak, stopSpeech } from '../../utils/speech';
import { useLevelHint } from './useLevelHint';
import HintTimerBar from './HintTimerBar';

function AnalogClock({ hour = 3, minute = 0, solved = false, active = false }) {
  const hourAngle = ((hour % 12) + minute / 60) * 30;
  const minuteAngle = minute * 6;

  return (
    <svg viewBox="0 0 120 120" className="w-24 h-24 sm:w-28 sm:h-28 mx-auto drop-shadow-xs">
      <circle
        cx="60"
        cy="60"
        r="54"
        fill={solved ? '#ecfdf5' : '#ffffff'}
        stroke={solved ? '#10b981' : active ? '#f59e0b' : '#38bdf8'}
        strokeWidth="6"
      />
      {Array.from({ length: 12 }).map((_, i) => {
        const num = i + 1;
        const rad = ((num * 30 - 90) * Math.PI) / 180;
        const tx = 60 + Math.cos(rad) * 40;
        const ty = 60 + Math.sin(rad) * 40;
        return (
          <text
            key={num}
            x={tx}
            y={ty + 1}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="10.5"
            fontWeight="bold"
            fill="#334155"
          >
            {num}
          </text>
        );
      })}
      {/* Hour Hand */}
      <line
        x1="60"
        y1="60"
        x2="60"
        y2="34"
        stroke="#0f172a"
        strokeWidth="4.5"
        strokeLinecap="round"
        transform={`rotate(${hourAngle} 60 60)`}
      />
      {/* Minute Hand */}
      <line
        x1="60"
        y1="60"
        x2="60"
        y2="22"
        stroke="#ef4444"
        strokeWidth="3"
        strokeLinecap="round"
        transform={`rotate(${minuteAngle} 60 60)`}
      />
      <circle cx="60" cy="60" r="4.5" fill="#0284c7" />
    </svg>
  );
}

export default function ClockReadWorksheet({
  page,
  levelNum = 1,
  childName = 'Teman',
  onPageComplete,
}) {
  const clocks = page?.clocks || [];
  const [activeIdx, setActiveIdx] = useState(0);
  const [solvedMap, setSolvedMap] = useState({});
  const [shakeKey, setShakeKey] = useState(null);

  const isAllDone = clocks.length > 0 && Object.keys(solvedMap).length === clocks.length;
  const { showHint, secondsLeft, isPaused, togglePause, triggerHint, hideHint } = useLevelHint(
    levelNum,
    `${page?.id}-${activeIdx}`,
    isAllDone
  );

  useEffect(() => {
    setActiveIdx(0);
    setSolvedMap({});
    setShakeKey(null);
    speak(page?.voicePrompt || 'Jam berapa sekarang? Pilih waktu yang cocok dengan jarum jam!', {
      lang: 'id-ID',
      rate: 0.98,
      pitch: 1.24,
    });
    return () => stopSpeech();
  }, [page]);

  const handlePick = (cIdx, clock, opt) => {
    if (solvedMap[cIdx] !== undefined) return;
    if (opt === clock.answer) {
      playCollectStar();
      confetti({ particleCount: 40, spread: 55, origin: { y: 0.65 } });
      const next = { ...solvedMap, [cIdx]: opt };
      setSolvedMap(next);
      const nextOpen = clocks.findIndex((_, i) => next[i] === undefined);
      if (nextOpen !== -1) {
        setActiveIdx(nextOpen);
      } else {
        playDing();
        speak(`Hebat ${childName}! Kamu pintar membaca jam!`, {
          lang: 'id-ID',
          rate: 1.0,
          pitch: 1.3,
        });
        setTimeout(() => onPageComplete?.(), 950);
      }
    } else {
      setShakeKey(`${cIdx}-${opt}`);
      playBoing();
      setTimeout(() => setShakeKey(null), 450);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            playPop();
            speak(page?.voicePrompt || 'Lihat jarum jam lalu pilih pukul yang tepat!', {
              lang: 'id-ID',
              rate: 0.98,
            });
          }}
          className="inline-flex items-center gap-2 bg-white/95 border-3 border-sky-400 rounded-2xl sm:rounded-full px-4 py-1.5 text-sm sm:text-base font-bold text-slate-800 shadow-xs cursor-pointer"
        >
          <Volume2 className="w-4 h-4 text-sky-500 animate-pulse shrink-0" />
          <span>{page?.title || 'Jam Berapa Sekarang?'}</span>
        </button>

        <HintTimerBar
          showHint={showHint}
          secondsLeft={secondsLeft}
          isPaused={isPaused}
          isSolved={isAllDone}
          onTogglePause={togglePause}
          onTriggerHint={triggerHint}
          onHideHint={hideHint}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {clocks.map((clock, cIdx) => {
          const isSolved = solvedMap[cIdx] !== undefined;
          const isCurrent = !isSolved && cIdx === activeIdx;

          return (
            <div
              key={cIdx}
              className={`rounded-3xl border-4 border-b-8 p-4 shadow-md transition-all ${
                isSolved
                  ? 'bg-emerald-50 border-emerald-400'
                  : isCurrent
                  ? 'bg-white border-amber-400 ring-4 ring-amber-200/80'
                  : 'bg-white/90 border-sky-200'
              }`}
            >
              <div className="relative mb-3">
                {isSolved && (
                  <span className="absolute top-0 right-0 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </span>
                )}
                <div className={!isSolved ? 'animate-float-slow' : ''}>
                  <AnalogClock
                    hour={clock.hour}
                    minute={clock.minute}
                    solved={isSolved}
                    active={isCurrent}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {clock.options.map((opt) => {
                  const isChosen = solvedMap[cIdx] === opt;
                  const isShaking = shakeKey === `${cIdx}-${opt}`;
                  const isHint = showHint && isCurrent && opt === clock.answer;

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isSolved}
                      onClick={() => handlePick(cIdx, clock, opt)}
                      className={`relative rounded-2xl border-3 px-3.5 py-2 text-sm sm:text-base font-extrabold transition-all cursor-pointer ${
                        isChosen
                          ? 'bg-emerald-400 border-emerald-600 text-white scale-105'
                          : isShaking
                          ? 'bg-rose-200 border-rose-500 text-rose-900 animate-shake'
                          : isHint
                          ? 'bg-amber-300 border-amber-500 text-amber-950 animate-glow-pulse'
                          : 'bg-sky-50 border-sky-300 text-slate-800 hover:bg-sky-100'
                      }`}
                    >
                      {isHint && (
                        <span className="absolute -top-3 -right-1 text-lg animate-tap-finger pointer-events-none">
                          👆
                        </span>
                      )}
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
