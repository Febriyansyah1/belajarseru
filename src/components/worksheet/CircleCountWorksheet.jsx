import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Volume2 } from 'lucide-react';
import { playPop, playDing, playBoing, playStepNote, playCollectStar } from '../../utils/sfx';
import { speak, stopSpeech } from '../../utils/speech';
import { useLevelHint } from './useLevelHint';
import HintTimerBar from './HintTimerBar';

const CARD_THEMES = [
  'bg-emerald-50 border-emerald-300',
  'bg-amber-50 border-amber-300',
  'bg-sky-50 border-sky-300',
  'bg-pink-50 border-pink-300',
];

export default function CircleCountWorksheet({
  page,
  levelNum = 1,
  childName = 'Teman',
  onPageComplete,
}) {
  const cards = page?.cards || [];
  const [activeCard, setActiveCard] = useState(0);
  const [circled, setCircled] = useState({});
  const [tappedObjs, setTappedObjs] = useState({});
  const [shakeKey, setShakeKey] = useState(null);

  const isAllDone = cards.length > 0 && Object.keys(circled).length === cards.length;
  const { showHint, secondsLeft, isPaused, togglePause, triggerHint, hideHint } = useLevelHint(
    levelNum,
    `${page?.id}-${activeCard}`,
    isAllDone
  );

  useEffect(() => {
    setActiveCard(0);
    setCircled({});
    setTappedObjs({});
    setShakeKey(null);
    speak(page?.voicePrompt || 'Hitung gambar di kotak, lalu lingkari angka yang tepat!', {
      lang: 'id-ID',
      rate: 0.98,
      pitch: 1.24,
    });
    return () => stopSpeech();
  }, [page]);

  const handleTapTreat = (cIdx, oIdx) => {
    const k = `${cIdx}-${oIdx}`;
    if (tappedObjs[k]) return;
    const next = { ...tappedObjs, [k]: true };
    setTappedObjs(next);
    const total = Object.keys(next).filter((x) => x.startsWith(`${cIdx}-`)).length;
    playStepNote(total - 1);
    speak(String(total), { lang: 'id-ID', rate: 1.05, pitch: 1.3 });
  };

  const handleCirclePick = (cIdx, card, val) => {
    if (circled[cIdx] !== undefined) return;
    if (val === card.count) {
      playCollectStar();
      confetti({ particleCount: 35, spread: 55, origin: { y: 0.65 } });
      const next = { ...circled, [cIdx]: val };
      setCircled(next);
      const nextOpen = cards.findIndex((_, i) => next[i] === undefined);
      if (nextOpen !== -1) {
        setActiveCard(nextOpen);
      } else {
        playDing();
        speak(`Pintar ${childName}! Semua angka sudah dilingkari!`, {
          lang: 'id-ID',
          rate: 1.0,
          pitch: 1.3,
        });
        setTimeout(() => onPageComplete?.(), 900);
      }
    } else {
      setShakeKey(`${cIdx}-${val}`);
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
            speak(page?.voicePrompt || 'Hitung gambarnya lalu lingkari angkanya!', {
              lang: 'id-ID',
              rate: 0.98,
            });
          }}
          className="inline-flex items-center gap-2 bg-white/95 border-3 border-emerald-400 rounded-2xl sm:rounded-full px-4 py-1.5 text-sm sm:text-base font-bold text-slate-800 shadow-xs cursor-pointer"
        >
          <Volume2 className="w-4 h-4 text-emerald-600 animate-pulse shrink-0" />
          <span>{page?.title || 'Hitung & Lingkari Angkanya'}</span>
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
        {cards.map((card, cIdx) => {
          const isSolved = circled[cIdx] !== undefined;
          const isCurrent = !isSolved && cIdx === activeCard;
          const theme = CARD_THEMES[cIdx % CARD_THEMES.length];

          return (
            <div
              key={cIdx}
              className={`rounded-3xl border-4 border-b-8 p-4 shadow-md transition-all ${
                isSolved
                  ? 'bg-emerald-100 border-emerald-500'
                  : isCurrent
                  ? `${theme} ring-4 ring-amber-300/80`
                  : `${theme} opacity-90`
              }`}
            >
              <div className="bg-white rounded-2xl border-2 border-slate-200 p-3 min-h-[96px] flex flex-wrap items-center justify-center gap-1.5 mb-3 shadow-inner">
                {Array.from({ length: card.count }).map((_, oIdx) => {
                  const tapped = tappedObjs[`${cIdx}-${oIdx}`];
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => handleTapTreat(cIdx, oIdx)}
                      className={`text-2xl sm:text-3xl transition-transform cursor-pointer ${
                        tapped ? 'scale-110 opacity-60' : 'animate-float-slow hover:scale-125'
                      }`}
                      style={{ animationDelay: `${(oIdx % 4) * 0.18}s` }}
                    >
                      {card.emoji}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-center gap-3">
                {card.options.map((val) => {
                  const isCircled = circled[cIdx] === val;
                  const isShaking = shakeKey === `${cIdx}-${val}`;
                  const isHint = showHint && isCurrent && val === card.count;

                  return (
                    <button
                      key={val}
                      type="button"
                      disabled={isSolved}
                      onClick={() => handleCirclePick(cIdx, card, val)}
                      className={`relative w-13 h-12 rounded-2xl border-3 font-extrabold text-lg flex items-center justify-center transition-all cursor-pointer ${
                        isCircled
                          ? 'bg-emerald-400 border-emerald-600 text-white scale-110'
                          : isShaking
                          ? 'bg-rose-200 border-rose-500 text-rose-900 animate-shake'
                          : isHint
                          ? 'bg-amber-300 border-amber-500 text-amber-950 animate-glow-pulse'
                          : 'bg-white border-slate-300 text-slate-800 hover:bg-sky-50'
                      }`}
                    >
                      {isHint && (
                        <span className="absolute -top-3 -right-1 text-lg animate-tap-finger pointer-events-none">
                          👆
                        </span>
                      )}
                      {isCircled && (
                        <span className="absolute -inset-1 rounded-full border-4 border-rose-500 pointer-events-none animate-pop-in" />
                      )}
                      {val}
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
