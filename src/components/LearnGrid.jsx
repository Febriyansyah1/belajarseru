import React, { useState, useEffect, useRef } from 'react';
import { Check, Volume2, X } from 'lucide-react';
import { playPop, playDing, playAnimalSound } from '../utils/sfx';
import { speak, speakSequence, stopSpeech } from '../utils/speech';
import { recordLearnedWord } from '../utils/progress';
import { useModalViewport } from '../utils/useModalViewport';

const PASTEL_COLORS = [
  'bg-amber-100 border-amber-400',
  'bg-sky-100 border-sky-400',
  'bg-pink-100 border-pink-400',
  'bg-emerald-100 border-emerald-400',
];

export default function LearnGrid({ items = [], childName = 'Teman', isPhraseMode = false, speechLang = 'en-US', isSpeaking = false, onWordLearned, onAllLearned }) {
  const [activeItem, setActiveItem] = useState(null);
  const [doaModalItem, setDoaModalItem] = useState(null);
  const [tappedIds, setTappedIds] = useState([]);
  const [transitioning, setTransitioning] = useState(false);
  const completedRef = useRef(false);
  const { backdropStyle } = useModalViewport(Boolean(doaModalItem));

  useEffect(() => {
    setTappedIds([]);
    setTransitioning(false);
    completedRef.current = false;
    speak(`Halo ${childName}! Ayo ketuk semua gambar untuk mendengar suaranya!`, {
      lang: 'id-ID',
      rate: 0.95,
      pitch: 1.22,
    });
    return () => stopSpeech();
  }, [items, childName]);

  const playDoaAudio = async (item) => {
    if (item.audioUrl) {
      try {
        const audio = new Audio(item.audioUrl);
        await audio.play();
        return;
      } catch {
        // Fallback to TTS if MP3 file is not yet placed in public/assets/audio/
      }
    }
    await speakSequence([
      { text: item.idWord, lang: 'id-ID', rate: 0.95, pitch: 1.22 },
      ...(item.arabic ? [{ text: item.arabic, lang: 'ar-SA', rate: 0.85, pitch: 1.1 }] : []),
      ...(item.meaning ? [{ text: `Artinya: ${item.meaning}`, lang: 'id-ID', rate: 0.95, pitch: 1.2 }] : []),
    ]);
  };

  const handleTap = async (item) => {
    if (transitioning) return;
    stopSpeech();

    playPop();
    setActiveItem(item.id);

    const updated = recordLearnedWord(item.en);
    if (onWordLearned) onWordLearned(updated);

    const nextTapped = tappedIds.includes(item.id) ? tappedIds : [...tappedIds, item.id];
    setTappedIds(nextTapped);

    const nextUntapped = items.find((it) => !nextTapped.includes(it.id));
    if (nextUntapped) {
      setTimeout(() => {
        document.getElementById(`learn-card-${nextUntapped.id}`)?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }, 250);
    }

    if (item.arabic) {
      setDoaModalItem(item);
      await playDoaAudio(item);
    } else {
      let playedRealAudio = false;
      if (item.audioUrl) {
        try {
          const audio = new Audio(item.audioUrl);
          await audio.play();
          playedRealAudio = true;
        } catch {
          // Fallback to synthesized animal sound
        }
      }
      if (!playedRealAudio) {
        playAnimalSound(item.id);
      }
      const spokenText = speechLang === 'zh-CN' ? item.en.split(' ')[0] : item.en;
      await speakSequence([
        { text: spokenText, lang: speechLang, rate: 0.85, pitch: 1.22 },
        { text: item.idWord, lang: 'id-ID', rate: 0.95, pitch: 1.22 },
      ], 150);
    }

    setTimeout(() => {
      setActiveItem((prev) => (prev === item.id ? null : prev));
    }, 500);

    if (items.length > 0 && nextTapped.length === items.length && !completedRef.current) {
      completedRef.current = true;
      setTransitioning(true);
      playDing();
      await speak(`Pintar sekali ${childName}! Semua sudah dipelajari. Sekarang kita lihat kartu otomatisnya yuk!`, {
        lang: 'id-ID',
        rate: 1.0,
        pitch: 1.4,
      });
      if (onAllLearned) onAllLearned();
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="mb-4 flex items-center justify-center gap-3 min-h-[44px]">
        {transitioning ? (
          <span className="inline-block bg-amber-300 border-4 border-amber-500 border-b-8 rounded-full px-6 py-2 text-lg sm:text-xl font-bold text-amber-950 shadow-md animate-bounce">
            🎉 Hebat! Lanjut ke Mode Kuis...
          </span>
        ) : activeItem ? (
          (() => {
            const found = items.find((i) => i.id === activeItem);
            if (!found) return null;
            return (
              <span className="inline-block bg-white border-4 border-sky-400 border-b-8 rounded-full px-6 py-1.5 text-xl sm:text-2xl font-bold text-slate-800 shadow-md animate-pop-in">
                {found.en} — <span className="text-sky-600">{found.idWord}</span>
              </span>
            );
          })()
        ) : (
          <span className="inline-block bg-white/90 border-2 border-sky-300 rounded-full px-4 py-1 text-sm font-bold text-sky-700 shadow-xs">
            Ketuk semua gambar ({tappedIds.length}/{items.length})
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {items.map((item, idx) => {
          const colorClass = PASTEL_COLORS[idx % PASTEL_COLORS.length];
          const isBouncing = activeItem === item.id;
          const isTapped = tappedIds.includes(item.id);

          return (
            <button
              key={item.id}
              id={`learn-card-${item.id}`}
              type="button"
              onClick={() => handleTap(item)}
              className={`relative rounded-3xl border-4 border-b-8 ${
                isTapped ? colorClass : 'bg-slate-200 border-slate-400'
              } p-4 flex flex-col items-center justify-center gap-2 shadow-md active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
                isBouncing
                  ? 'scale-105 ring-4 ring-white'
                  : !isTapped
                  ? 'animate-wiggle hover:scale-[1.03]'
                  : 'hover:scale-[1.02]'
              } cursor-pointer`}
              style={!isTapped ? { animationDelay: `${(idx % 4) * 0.25}s` } : undefined}
            >
              {isTapped ? (
                <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                  <Check className="w-4 h-4 stroke-[3]" />
                </span>
              ) : (
                <span className="absolute top-2 right-2 bg-white/90 text-amber-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-300 animate-pulse">
                  Ketuk!
                </span>
              )}

              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white/90 border-2 border-white flex items-center justify-center shadow-inner p-1">
                <img
                  src={item.image}
                  alt={item.en}
                  className={`w-18 h-18 sm:w-22 sm:h-22 object-contain drop-shadow-sm transition-all ${
                    isTapped ? '' : 'grayscale opacity-70'
                  }`}
                />
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-slate-800 leading-tight">{item.en}</div>
                <div className="text-sm font-semibold text-slate-600">{item.idWord}</div>
              </div>
            </button>
          );
        })}
      </div>

      {doaModalItem && (
        <div
          style={backdropStyle}
          className="fixed inset-x-0 top-0 h-dvh z-50 bg-slate-900/50 backdrop-blur-xs flex items-start justify-center p-3 sm:p-4 overflow-y-auto overscroll-contain modal-scroll"
        >
          <div className="my-auto w-full max-w-lg bg-white rounded-3xl border-4 border-emerald-400 border-b-8 p-6 shadow-2xl animate-pop-in relative text-center">
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                setDoaModalItem(null);
              }}
              aria-label="Tutup"
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-slate-100 border-2 border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <img
              src={doaModalItem.image}
              alt={doaModalItem.idWord}
              className="w-20 h-20 mx-auto mb-2 object-contain"
            />
            <h3 className="text-2xl font-bold text-slate-800">{doaModalItem.idWord}</h3>
            <p className="text-xs font-bold text-emerald-600 uppercase tracking-wide mb-4">
              {doaModalItem.en}
            </p>

            <div
              dir="rtl"
              className="bg-emerald-50 border-3 border-emerald-200 rounded-2xl p-4 mb-3 text-2xl sm:text-3xl font-bold text-emerald-950 leading-loose"
            >
              {doaModalItem.arabic}
            </div>

            {doaModalItem.latin && (
              <p className="text-sm font-bold text-sky-700 italic mb-2">{doaModalItem.latin}</p>
            )}

            {doaModalItem.meaning && (
              <p className="text-sm text-slate-600 font-semibold bg-slate-50 rounded-2xl p-3 mb-5 border border-slate-200">
                Artinya: "{doaModalItem.meaning}"
              </p>
            )}

            <button
              type="button"
              onClick={() => playDoaAudio(doaModalItem)}
              className="w-full rounded-full bg-emerald-400 border-4 border-emerald-600 border-b-8 py-3 text-white font-bold text-lg flex items-center justify-center gap-2 active:translate-y-1 active:border-b-4 transition-all cursor-pointer"
            >
              <Volume2 className="w-5 h-5" />
              Dengarkan Lagi
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
