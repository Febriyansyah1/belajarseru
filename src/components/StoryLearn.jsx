import React, { useState, useEffect } from 'react';
import { Volume2, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { playPop, playDing } from '../utils/sfx';
import { speak, stopSpeech } from '../utils/speech';

export default function StoryLearn({ items = [], speechLang = 'en-US', childName = 'Teman', onAllLearned }) {
  const storyItems = items.slice(0, 4);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [showMeaning, setShowMeaning] = useState(false);
  const [hasListened, setHasListened] = useState(false);

  useEffect(() => {
    setActiveIdx(-1);
    setHasListened(false);
    return () => stopSpeech();
  }, [items]);

  const handlePlayStory = async () => {
    playPop();
    stopSpeech();
    for (let i = 0; i < storyItems.length; i += 1) {
      setActiveIdx(i);
      const line =
        speechLang === 'zh-CN'
          ? String(storyItems[i].en || '').split(' ')[0]
          : storyItems[i].sentence || `${storyItems[i].en} means ${storyItems[i].idWord}.`;
      await speak(line, { lang: speechLang, rate: 0.76, pitch: 1.2 });
      await new Promise((r) => setTimeout(r, 500));
    }
    setActiveIdx(-1);
    setHasListened(true);
    playDing();
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={handlePlayStory}
          className="rounded-full bg-emerald-400 border-4 border-emerald-600 border-b-8 px-5 py-2 text-white font-bold text-sm flex items-center gap-2 active:translate-y-1 active:border-b-4 cursor-pointer shadow-md"
        >
          <Volume2 className="w-5 h-5" />
          Putar Cerita
        </button>

        <button
          type="button"
          onClick={() => setShowMeaning((s) => !s)}
          className="bg-amber-100 border-2 border-amber-300 rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold text-amber-800 flex items-center gap-1.5 hover:bg-amber-200 cursor-pointer"
        >
          {showMeaning ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          {showMeaning ? 'Sembunyikan Arti' : 'Lihat Arti'}
        </button>
      </div>

      <div className="bg-white/95 rounded-3xl border-4 border-sky-300 border-b-8 p-5 space-y-3 shadow-md">
        {storyItems.map((item, idx) => {
          const line = item.sentence || `${item.en} (${item.idWord})`;
          const isHighlighted = activeIdx === idx;
          return (
            <div
              key={item.id}
              className={`rounded-2xl p-3 transition-all ${
                isHighlighted
                  ? 'bg-amber-100 border-2 border-amber-400 scale-[1.01]'
                  : 'bg-sky-50/70 border border-sky-100'
              }`}
            >
              <p className="text-base sm:text-lg font-bold text-slate-800">{line}</p>
              {showMeaning && (
                <p className="text-xs sm:text-sm font-semibold text-sky-700 mt-1">
                  Arti: {item.sentenceId || item.idWord}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-5 text-center">
        <button
          type="button"
          onClick={() => {
            stopSpeech();
            playPop();
            if (onAllLearned) onAllLearned();
          }}
          className={`rounded-full bg-amber-400 border-4 border-amber-600 border-b-8 px-7 py-3 text-amber-950 font-bold text-base inline-flex items-center gap-2 active:translate-y-1 active:border-b-4 cursor-pointer shadow-md ${
            hasListened ? 'animate-bounce' : ''
          }`}
        >
          Lanjut Paham Bacaan, {childName}
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
