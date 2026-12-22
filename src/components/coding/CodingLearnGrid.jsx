import React, { useState, useEffect, useRef } from 'react';
import { Check, Sparkles } from 'lucide-react';
import {
  playPop,
  playDing,
  playDirectionSound,
  playCollectStar,
  playSparkle,
  playBoing,
} from '../../utils/sfx';
import { speak, stopSpeech } from '../../utils/speech';
import { recordLearnedWord } from '../../utils/progress';

const PASTEL_COLORS = [
  'bg-amber-100 border-amber-400',
  'bg-sky-100 border-sky-400',
  'bg-pink-100 border-pink-400',
  'bg-emerald-100 border-emerald-400',
  'bg-purple-100 border-purple-400',
  'bg-cyan-100 border-cyan-400',
];

function triggerCodingSfx(sfxType) {
  switch (sfxType) {
    case 'up':
    case 'down':
    case 'left':
    case 'right':
      playDirectionSound(sfxType);
      break;
    case 'star':
      playCollectStar();
      break;
    case 'sparkle':
      playSparkle();
      break;
    case 'boing':
      playBoing();
      break;
    default:
      playPop();
      break;
  }
}

export default function CodingLearnGrid({
  items = [],
  levelNum = 1,
  childName = 'Teman',
  onWordLearned,
  onAllLearned,
}) {
  const [activeItem, setActiveItem] = useState(null);
  const [tappedIds, setTappedIds] = useState([]);
  const [transitioning, setTransitioning] = useState(false);
  const completedRef = useRef(false);
  const transitionTimerRef = useRef(null);

  const isToddlerMode = levelNum === 1;
  const nextUntappedId = items.find((it) => !tappedIds.includes(it.id))?.id;

  useEffect(() => {
    clearTimeout(transitionTimerRef.current);
    setTappedIds([]);
    setTransitioning(false);
    completedRef.current = false;
    speak(
      isToddlerMode
        ? `Halo ${childName}! Ayo ketuk gambar yang bergerak ya!`
        : `Halo ${childName}! Ketuk semua kartu kode untuk mengenalinya!`,
      { lang: 'id-ID', rate: 0.95, pitch: 1.24 }
    );
    return () => {
      clearTimeout(transitionTimerRef.current);
      stopSpeech();
    };
  }, [items, childName, isToddlerMode]);

  const handleTap = (item) => {
    if (transitioning) return;
    stopSpeech();

    triggerCodingSfx(item.sfxType);
    setActiveItem(item.id);

    const updated = recordLearnedWord(item.label || item.en || item.idWord);
    if (onWordLearned) onWordLearned(updated);

    const nextTapped = tappedIds.includes(item.id) ? tappedIds : [...tappedIds, item.id];
    setTappedIds(nextTapped);

    const nextUntapped = items.find((it) => !nextTapped.includes(it.id));
    if (nextUntapped) {
      setTimeout(() => {
        document.getElementById(`coding-learn-${nextUntapped.id}`)?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }, 180);
    }

    setTimeout(() => {
      setActiveItem((prev) => (prev === item.id ? null : prev));
    }, 450);

    if (items.length > 0 && nextTapped.length === items.length && !completedRef.current) {
      completedRef.current = true;
      setTransitioning(true);
      playDing();
      speak(
        `Hebat ${childName}! Lanjut ke latihan logika!`,
        { lang: 'id-ID', rate: 1.02, pitch: 1.3 }
      );
      transitionTimerRef.current = setTimeout(() => {
        if (onAllLearned) onAllLearned();
      }, 750);
      return;
    }

    speak(item.voiceHint || item.idWord || item.en, {
      lang: 'id-ID',
      rate: 0.98,
      pitch: 1.24,
    });
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="mb-4 flex items-center justify-center gap-3 min-h-[44px]">
        {transitioning ? (
          <span className="inline-flex items-center gap-2 bg-amber-300 border-4 border-amber-500 border-b-8 rounded-2xl sm:rounded-full px-5 py-2 text-base sm:text-xl font-bold text-amber-950 shadow-md animate-bounce text-center">
            <Sparkles className="w-5 h-5 shrink-0" />
            Hebat! Lanjut ke Latihan Logika...
          </span>
        ) : activeItem ? (
          (() => {
            const found = items.find((i) => i.id === activeItem);
            if (!found) return null;
            return (
              <span className="inline-flex flex-wrap items-center justify-center gap-1.5 bg-white border-4 border-sky-400 border-b-8 rounded-2xl sm:rounded-full px-5 py-1.5 text-base sm:text-2xl font-bold text-slate-800 shadow-md animate-pop-in text-center max-w-full">
                <span>{found.emoji || '✨'}</span>
                <span>{found.idWord}</span>
                {!isToddlerMode && found.en && (
                  <span className="text-sky-600 text-sm sm:text-base">({found.en})</span>
                )}
              </span>
            );
          })()
        ) : (
          <span className="inline-flex items-center gap-2 bg-white/95 border-2 border-sky-300 rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold text-sky-700 shadow-xs">
            <span className="animate-tap-finger">👆</span>
            Ketuk semua gambar bergerak ({tappedIds.length}/{items.length})
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        {items.map((item, idx) => {
          const colorClass = PASTEL_COLORS[idx % PASTEL_COLORS.length];
          const isBouncing = activeItem === item.id;
          const isTapped = tappedIds.includes(item.id);
          const isNextGuide = item.id === nextUntappedId;

          return (
            <button
              key={item.id}
              id={`coding-learn-${item.id}`}
              type="button"
              onClick={() => handleTap(item)}
              className={`relative min-w-0 rounded-3xl border-4 border-b-8 ${
                isTapped ? colorClass : 'bg-white/90 border-sky-300'
              } p-3.5 sm:p-5 flex flex-col items-center justify-center gap-2 shadow-md active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
                isBouncing
                  ? 'scale-105 ring-4 ring-amber-300'
                  : isNextGuide
                  ? 'animate-glow-pulse ring-4 ring-amber-300/80'
                  : !isTapped
                  ? 'animate-wiggle hover:scale-[1.03]'
                  : 'animate-float-slow hover:scale-[1.03]'
              }`}
              style={{ animationDelay: `${(idx % 4) * 0.25}s` }}
            >
              {isTapped ? (
                <span className="absolute top-2 right-2 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-emerald-500 border-2 border-white text-white flex items-center justify-center shadow-xs z-10">
                  <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
                </span>
              ) : isNextGuide ? (
                <span
                  className="absolute top-1.5 right-2 text-xl sm:text-2xl animate-tap-finger drop-shadow pointer-events-none z-10"
                  aria-hidden="true"
                >
                  👆
                </span>
              ) : (
                <span className="absolute top-2 right-2 bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-300 animate-pulse z-10">
                  Ketuk!
                </span>
              )}

              <div
                className={`rounded-2xl bg-white/95 border-2 border-white flex items-center justify-center shadow-inner p-2 overflow-hidden ${
                  isToddlerMode ? 'w-20 h-20 sm:w-28 sm:h-28' : 'w-18 h-18 sm:w-24 sm:h-24'
                }`}
              >
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.idWord}
                    className={`w-full h-full object-contain drop-shadow-sm transition-transform ${
                      isBouncing ? 'scale-110' : 'animate-float-slow'
                    }`}
                    style={{ animationDelay: `${(idx % 3) * 0.3}s` }}
                  />
                ) : (
                  <span className="text-5xl sm:text-6xl">{item.emoji || '🤖'}</span>
                )}
              </div>

              {isToddlerMode ? (
                <div className="text-center">
                  <div className="text-sm sm:text-base font-bold text-slate-700 leading-tight">
                    {item.idWord}
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <div className="text-base sm:text-lg font-bold text-slate-800 leading-tight">
                    {item.idWord}
                  </div>
                  {item.en && (
                    <div className="text-xs font-bold text-sky-600">{item.en}</div>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
