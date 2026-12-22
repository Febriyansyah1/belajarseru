import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, Check } from 'lucide-react';
import { playPop, playDing, playBoing, playStepNote } from '../../utils/sfx';
import { speak, stopSpeech } from '../../utils/speech';
import { getArtUrl } from '../../utils/worksheetArt';
import { useLevelHint } from './useLevelHint';
import HintTimerBar from './HintTimerBar';

const ROW_COLORS = [
  'bg-amber-50/90 border-amber-300',
  'bg-pink-50/90 border-pink-300',
  'bg-sky-50/90 border-sky-300',
];

export default function StoryAddWorksheet({
  page,
  levelNum = 1,
  childName = 'Teman',
  onPageComplete,
}) {
  const rows = page?.rows || [];
  const [activeRow, setActiveRow] = useState(0);
  const [answeredRows, setAnsweredRows] = useState({});
  const [tappedCounts, setTappedCounts] = useState({});
  const [shakeKey, setShakeKey] = useState(null);

  const isAllDone = rows.length > 0 && Object.keys(answeredRows).length === rows.length;
  const { showHint, secondsLeft, isPaused, togglePause, triggerHint, hideHint } = useLevelHint(
    levelNum,
    `${page?.id}-${activeRow}`,
    isAllDone
  );

  useEffect(() => {
    setActiveRow(0);
    setAnsweredRows({});
    setTappedCounts({});
    setShakeKey(null);
    speak(page?.voicePrompt || `Yuk bantu ${page?.heroName || 'Kiko'} menghitung benda!`, {
      lang: 'id-ID',
      rate: 0.98,
      pitch: 1.24,
    });
    return () => stopSpeech();
  }, [page]);

  const handleTapItem = (rowIdx, side, itemIdx) => {
    const key = `${rowIdx}-${side}-${itemIdx}`;
    if (tappedCounts[key]) return;
    const next = { ...tappedCounts, [key]: true };
    setTappedCounts(next);
    const totalTappedInRow = Object.keys(next).filter((k) => k.startsWith(`${rowIdx}-`)).length;
    playStepNote(totalTappedInRow - 1);
    speak(String(totalTappedInRow), { lang: 'id-ID', rate: 1.05, pitch: 1.3 });
  };

  const handlePickAnswer = (rowIdx, row, optVal) => {
    if (answeredRows[rowIdx] !== undefined) return;
    if (optVal === row.answer) {
      playDing();
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.65 } });
      const nextAnswered = { ...answeredRows, [rowIdx]: optVal };
      setAnsweredRows(nextAnswered);

      const nextOpen = rows.findIndex((_, i) => nextAnswered[i] === undefined);
      if (nextOpen !== -1) {
        setActiveRow(nextOpen);
      } else {
        speak(`Hebat sekali ${childName}! Semua penjumlahan benar!`, {
          lang: 'id-ID',
          rate: 1.02,
          pitch: 1.3,
        });
        setTimeout(() => onPageComplete?.(), 900);
      }
    } else {
      setShakeKey(`${rowIdx}-${optVal}`);
      playBoing();
      setTimeout(() => setShakeKey(null), 450);
    }
  };

  const heroImg = getArtUrl(page?.heroArt || 'bunny-kiko');

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      {/* Header Banner */}
      <div className="bg-white/95 border-4 border-amber-300 border-b-8 rounded-3xl p-4 shadow-md flex items-center gap-3">
        {heroImg && (
          <img
            src={heroImg}
            alt={page?.heroName || 'Kiko'}
            className="w-18 h-18 sm:w-22 sm:h-22 object-contain shrink-0 animate-float-slow drop-shadow-sm"
          />
        )}
        <div className="flex-1 min-w-0">
          <h3 className="text-lg sm:text-xl font-extrabold text-amber-800 leading-tight">
            {page?.title || 'Penjumlahan Cerita Seru'}
          </h3>
          <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-0.5">
            {page?.subtitle || 'Ketuk gambar untuk menghitung, lalu pilih jumlahnya!'}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              playPop();
              speak(page?.voicePrompt || page?.title, { lang: 'id-ID', rate: 0.98 });
            }}
            className="w-10 h-10 rounded-full bg-emerald-400 border-2 border-emerald-600 text-white flex items-center justify-center cursor-pointer shadow-xs"
            aria-label="Dengar instruksi"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex justify-center">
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

      {/* Story Addition Rows */}
      <div className="space-y-3.5">
        {rows.map((row, rIdx) => {
          const isSolved = answeredRows[rIdx] !== undefined;
          const isCurrent = !isSolved && rIdx === activeRow;
          const rowColor = ROW_COLORS[rIdx % ROW_COLORS.length];

          return (
            <div
              key={rIdx}
              className={`rounded-3xl border-4 border-b-8 p-3.5 sm:p-4 shadow-md transition-all ${
                isSolved
                  ? 'bg-emerald-50 border-emerald-400'
                  : isCurrent
                  ? `${rowColor} ring-4 ring-amber-300/70`
                  : `${rowColor} opacity-85`
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2.5">
                <p className="text-xs sm:text-sm font-bold text-slate-700 leading-snug">
                  {row.story}
                </p>
                {isSolved && (
                  <span className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </span>
                )}
              </div>

              {/* Left Group + Plus + Right Group */}
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-3">
                <div className="flex flex-wrap items-center justify-center gap-1 bg-white rounded-2xl border-2 border-slate-200 px-2.5 py-2 min-w-[90px] shadow-inner">
                  {Array.from({ length: row.left }).map((_, i) => {
                    const tapped = tappedCounts[`${rIdx}-L-${i}`];
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleTapItem(rIdx, 'L', i)}
                        className={`text-2xl sm:text-3xl transition-transform cursor-pointer ${
                          tapped ? 'scale-115 opacity-60' : 'animate-float-slow hover:scale-125'
                        }`}
                        style={{ animationDelay: `${i * 0.15}s` }}
                      >
                        {row.leftEmoji}
                      </button>
                    );
                  })}
                </div>

                <span className="text-2xl sm:text-3xl font-extrabold text-amber-600">+</span>

                <div className="flex flex-wrap items-center justify-center gap-1 bg-white rounded-2xl border-2 border-slate-200 px-2.5 py-2 min-w-[90px] shadow-inner">
                  {Array.from({ length: row.right }).map((_, i) => {
                    const tapped = tappedCounts[`${rIdx}-R-${i}`];
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleTapItem(rIdx, 'R', i)}
                        className={`text-2xl sm:text-3xl transition-transform cursor-pointer ${
                          tapped ? 'scale-115 opacity-60' : 'animate-float-slow hover:scale-125'
                        }`}
                        style={{ animationDelay: `${(i + 2) * 0.15}s` }}
                      >
                        {row.rightEmoji || row.leftEmoji}
                      </button>
                    );
                  })}
                </div>

                <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600">=</span>

                <div
                  className={`w-14 h-12 rounded-2xl border-3 flex items-center justify-center text-xl font-extrabold ${
                    isSolved
                      ? 'bg-emerald-400 border-emerald-600 text-white animate-pop-in'
                      : 'bg-white border-dashed border-amber-400 text-amber-500 animate-pulse'
                  }`}
                >
                  {isSolved ? row.answer : '?'}
                </div>
              </div>

              {/* Answer Pills */}
              {!isSolved && (
                <div className="flex items-center justify-center gap-2.5">
                  {row.options.map((opt) => {
                    const isHintTarget = showHint && isCurrent && opt === row.answer;
                    const isShaking = shakeKey === `${rIdx}-${opt}`;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handlePickAnswer(rIdx, row, opt)}
                        className={`relative min-w-[64px] rounded-2xl border-3 border-b-6 px-4 py-2 text-lg font-extrabold shadow-sm active:translate-y-0.5 active:border-b-3 transition-all cursor-pointer ${
                          isShaking
                            ? 'bg-rose-200 border-rose-500 text-rose-900 animate-shake'
                            : isHintTarget
                            ? 'bg-amber-300 border-amber-500 text-amber-950 animate-glow-pulse'
                            : 'bg-white border-sky-300 text-slate-800 hover:bg-sky-50 animate-float-slow'
                        }`}
                      >
                        {isHintTarget && (
                          <span className="absolute -top-3 -right-1 text-lg animate-tap-finger pointer-events-none">
                            👆
                          </span>
                        )}
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
