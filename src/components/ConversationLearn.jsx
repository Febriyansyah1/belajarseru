import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Eye, EyeOff, Check } from 'lucide-react';
import { playPop, playDing } from '../utils/sfx';
import { speakSequence, stopSpeech } from '../utils/speech';

function formatSpoken(text, speechLang) {
  if (!text) return '';
  if (speechLang === 'zh-CN') return String(text).split(' ')[0];
  return String(text);
}

export default function ConversationLearn({ items = [], speechLang = 'en-US', childName = 'Teman', onAllLearned }) {
  const [tappedIds, setTappedIds] = useState([]);
  const [showMeaning, setShowMeaning] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const doneRef = useRef(false);

  useEffect(() => {
    setTappedIds([]);
    setActiveId(null);
    doneRef.current = false;
    return () => stopSpeech();
  }, [items]);

  const handlePlayDialog = async (item) => {
    playPop();
    setActiveId(item.id);

    const nextTapped = tappedIds.includes(item.id) ? tappedIds : [...tappedIds, item.id];
    setTappedIds(nextTapped);

    const lineA = formatSpoken(item.en, speechLang);
    const lineB = formatSpoken(item.reply || '', speechLang);

    const seq = [{ text: lineA, lang: speechLang, rate: 0.82, pitch: 1.22 }];
    if (lineB) {
      seq.push({ text: lineB, lang: speechLang, rate: 0.82, pitch: 1.15 });
    }
    await speakSequence(seq);

    if (items.length > 0 && nextTapped.length === items.length && !doneRef.current) {
      doneRef.current = true;
      playDing();
      await speakSequence([
        { text: `Hebat ${childName}! Sekarang kita latihan membalas percakapan yuk!`, lang: 'id-ID', rate: 0.95 },
      ]);
      if (onAllLearned) onAllLearned();
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <span className="bg-white/90 border-2 border-sky-300 rounded-full px-4 py-1 text-xs sm:text-sm font-bold text-sky-700">
          💬 Ketuk percakapan ({tappedIds.length}/{items.length})
        </span>
        <button
          type="button"
          onClick={() => setShowMeaning((s) => !s)}
          className="bg-amber-100 border-2 border-amber-300 rounded-full px-4 py-1 text-xs sm:text-sm font-bold text-amber-800 flex items-center gap-1.5 hover:bg-amber-200 cursor-pointer"
        >
          {showMeaning ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          {showMeaning ? 'Sembunyikan Arti' : 'Lihat Arti'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {items.map((item) => {
          const isTapped = tappedIds.includes(item.id);
          const isActive = activeId === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handlePlayDialog(item)}
              className={`relative text-left rounded-3xl border-4 border-b-8 p-4 bg-white/95 shadow-md transition-all cursor-pointer ${
                isActive
                  ? 'border-emerald-400 scale-[1.02]'
                  : 'border-sky-300 hover:scale-[1.01] active:translate-y-1 active:border-b-4'
              }`}
            >
              {isTapped && (
                <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                  <Check className="w-4 h-4 stroke-[3]" />
                </span>
              )}

              <div className="flex items-center gap-2 mb-2">
                <Volume2 className="w-4 h-4 text-sky-500 shrink-0" />
                <span className="text-sm font-bold text-slate-800">A: "{item.en}"</span>
              </div>
              {item.reply && (
                <div className="bg-sky-50 border-2 border-sky-100 rounded-2xl px-3 py-1.5 text-sm font-bold text-sky-800">
                  B: "{item.reply}"
                </div>
              )}

              {showMeaning && (
                <div className="mt-2 text-xs font-semibold text-slate-500 italic">
                  Arti: {item.idWord}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
