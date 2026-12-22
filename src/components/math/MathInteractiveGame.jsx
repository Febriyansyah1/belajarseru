import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, Lightbulb } from 'lucide-react';
import { playPop, playDing, playBoing, playStepNote, playSparkle } from '../../utils/sfx';
import { speak, stopSpeech } from '../../utils/speech';
import VisualGlyph from '../coding/VisualGlyph';

const CARD_COLORS = [
  'bg-amber-100 border-amber-400',
  'bg-sky-100 border-sky-400',
  'bg-pink-100 border-pink-400',
  'bg-emerald-100 border-emerald-400',
];

export default function MathInteractiveGame({
  activities = [],
  levelNum = 1,
  childName = 'Teman',
  onComplete,
}) {
  const [idx, setIdx] = useState(0);
  const [countedIndices, setCountedIndices] = useState([]);
  const [shakeId, setShakeId] = useState(null);
  const [solved, setSolved] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const current = activities[idx] || null;
  const isToddler = levelNum === 1;

  const playPrompt = useCallback(() => {
    if (!current) return;
    playSparkle();
    speak(current.voicePrompt || current.question, {
      lang: 'id-ID',
      rate: 0.98,
      pitch: 1.24,
    });
  }, [current]);

  useEffect(() => {
    if (!current) return undefined;
    setCountedIndices([]);
    setShakeId(null);
    setSolved(false);
    setShowHint(false);
    playPrompt();

    const t = setTimeout(() => setShowHint(true), isToddler ? 4500 : 7000);
    return () => {
      clearTimeout(t);
      stopSpeech();
    };
  }, [current, playPrompt, isToddler]);

  const advanceNext = useCallback(() => {
    setTimeout(() => {
      if (idx + 1 < activities.length) {
        setIdx((i) => i + 1);
      } else if (onComplete) {
        onComplete();
      }
    }, 800);
  }, [idx, activities.length, onComplete]);

  const handleTapObject = (objIdx) => {
    if (!current || solved || countedIndices.includes(objIdx)) return;
    const next = [...countedIndices, objIdx];
    setCountedIndices(next);
    playStepNote(next.length - 1);
    speak(String(next.length), { lang: 'id-ID', rate: 1.05, pitch: 1.3 });
  };

  const handlePickOption = (opt) => {
    if (solved || !current) return;
    if (opt.id === current.correctId) {
      setSolved(true);
      playDing();
      confetti({ particleCount: 55, spread: 70, origin: { y: 0.65 } });
      speak(current.praiseVoice || `Pintar sekali ${childName}!`, {
        lang: 'id-ID',
        rate: 1.02,
        pitch: 1.3,
      });
      advanceNext();
    } else {
      setShakeId(opt.id);
      setShowHint(true);
      playBoing();
      setTimeout(() => setShakeId(null), 460);
    }
  };

  if (!current) return null;

  const isTapCount = current.type === 'tap-count';
  const countItems = current.countItems || [];
  const allCounted = !isTapCount || countedIndices.length >= countItems.length;

  return (
    <div className="w-full max-w-2xl mx-auto text-center">
      {/* Banner */}
      <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={playPrompt}
          className="inline-flex items-center gap-2 bg-white/95 border-3 border-emerald-400 rounded-2xl sm:rounded-full px-4 py-2 text-sm sm:text-base font-bold text-slate-800 shadow-sm hover:scale-[1.02] transition-transform cursor-pointer text-left sm:text-center max-w-full"
        >
          <Volume2 className="w-4 h-4 text-emerald-600 animate-pulse shrink-0" />
          <span>{current.question}</span>
        </button>
        <span className="bg-emerald-100 border-2 border-emerald-300 rounded-full px-3 py-1 text-xs font-bold text-emerald-700">
          {idx + 1}/{activities.length}
        </span>
        {!showHint && (
          <button
            type="button"
            onClick={() => {
              playPop();
              setShowHint(true);
            }}
            className="bg-amber-100 border-2 border-amber-300 rounded-full px-3 py-1 text-xs font-bold text-amber-800 flex items-center gap-1 cursor-pointer hover:bg-amber-200"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            Bantuan
          </button>
        )}
      </div>

      {/* Visual Interactive Stage */}
      <div className="bg-white/95 rounded-3xl border-4 border-emerald-300 border-b-8 p-4 sm:p-6 shadow-lg mb-5">
        {isTapCount ? (
          <div className="space-y-3">
            <div className="text-xs sm:text-sm font-bold text-emerald-700">
              {allCounted
                ? `🎉 Total ada ${countItems.length}! Sekarang ketuk angkanya di bawah!`
                : `👆 Ketuk semua gambar untuk menghitung (${countedIndices.length}/${countItems.length})`}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              {countItems.map((emoji, oIdx) => {
                const isCounted = countedIndices.includes(oIdx);
                const orderNum = countedIndices.indexOf(oIdx) + 1;
                return (
                  <button
                    key={oIdx}
                    type="button"
                    onClick={() => handleTapObject(oIdx)}
                    className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-3 flex items-center justify-center transition-all cursor-pointer ${
                      isCounted
                        ? 'bg-emerald-100 border-emerald-500 scale-105'
                        : 'bg-amber-50 border-amber-300 animate-wiggle hover:scale-110'
                    }`}
                    style={!isCounted ? { animationDelay: `${(oIdx % 4) * 0.2}s` } : undefined}
                  >
                    <span className="text-3xl sm:text-4xl">{emoji}</span>
                    {isCounted && (
                      <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center border-2 border-white shadow">
                        {orderNum}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              {(current.visualTokens || []).map((tok, tIdx) => (
                <div
                  key={tIdx}
                  className={`min-w-[56px] sm:min-w-[68px] min-h-[56px] sm:min-h-[68px] px-2.5 py-1.5 rounded-2xl border-3 ${
                    tok.bg || 'bg-sky-50 border-sky-300'
                  } flex flex-col items-center justify-center shadow-xs animate-float-slow overflow-hidden`}
                  style={{ animationDelay: `${(tIdx % 4) * 0.2}s` }}
                >
                  {tok.text ? (
                    <span className="text-xl sm:text-2xl font-extrabold text-slate-800 whitespace-nowrap">
                      {tok.text}
                    </span>
                  ) : (
                    <VisualGlyph emoji={tok.emoji} size="sm" />
                  )}
                  {tok.sub && (
                    <span className="text-[11px] font-bold text-slate-600 leading-none mt-0.5 whitespace-nowrap">
                      {tok.sub}
                    </span>
                  )}
                </div>
              ))}

              {!current.hideQuestionBox && (
                <div
                  className={`min-w-[64px] sm:min-w-[76px] min-h-[64px] sm:min-h-[76px] px-3 rounded-2xl border-4 border-dashed flex items-center justify-center overflow-hidden transition-all ${
                    solved
                      ? 'bg-emerald-100 border-emerald-500 border-solid animate-pop-in'
                      : 'bg-amber-50 border-amber-400 animate-glow-pulse'
                  }`}
                >
                  {solved ? (
                    (() => {
                      const ans = current.options.find((o) => o.id === current.correctId);
                      return ans?.label && !ans?.emoji ? (
                        <span className="text-2xl font-extrabold text-emerald-700">{ans.label}</span>
                      ) : (
                        <VisualGlyph emoji={ans?.emoji || ans?.label} size="md" />
                      );
                    })()
                  ) : (
                    <span className="text-3xl font-extrabold text-amber-500 animate-bounce">?</span>
                  )}
                </div>
              )}
            </div>

            {current.visualNote && (
              <div className="inline-block bg-emerald-50 border-2 border-emerald-200 rounded-2xl sm:rounded-full px-4 py-1 text-xs sm:text-sm font-bold text-emerald-800">
                {current.visualNote}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Options */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        {current.options.map((opt, oIdx) => {
          const isShaking = shakeId === opt.id;
          const isCorrectSolved = solved && opt.id === current.correctId;
          const isHint = showHint && !solved && opt.id === current.correctId && allCounted;
          const colorClass = CARD_COLORS[oIdx % CARD_COLORS.length];
          const isLastOdd = current.options.length === 3 && oIdx === 2;

          return (
            <button
              key={opt.id}
              type="button"
              disabled={solved}
              onClick={() => handlePickOption(opt)}
              className={`relative min-w-0 rounded-3xl border-4 border-b-8 ${colorClass} ${
                isLastOdd ? 'col-span-2 sm:col-span-1' : ''
              } p-3.5 sm:p-5 flex flex-col items-center justify-center gap-1.5 shadow-md active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
                isShaking
                  ? 'animate-shake ring-4 ring-rose-400'
                  : isCorrectSolved
                  ? 'scale-105 ring-4 ring-emerald-400'
                  : isHint
                  ? 'animate-glow-pulse ring-4 ring-amber-400'
                  : 'animate-float-slow hover:scale-[1.04]'
              }`}
              style={{ animationDelay: `${oIdx * 0.2}s` }}
            >
              {isHint && (
                <span className="absolute top-1.5 right-2 text-xl sm:text-2xl animate-tap-finger pointer-events-none z-10">
                  👆
                </span>
              )}
              <div className="w-full min-h-[72px] sm:min-h-[84px] rounded-2xl bg-white/95 flex items-center justify-center shadow-inner p-2 overflow-hidden">
                {opt.emoji ? (
                  <VisualGlyph emoji={opt.emoji} size="lg" />
                ) : (
                  <span className="text-2xl sm:text-3xl font-extrabold text-slate-800 break-words">
                    {opt.label}
                  </span>
                )}
              </div>
              {opt.emoji && opt.label && (
                <span className="text-sm sm:text-base font-extrabold text-slate-800 leading-tight text-center">
                  {opt.label}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
