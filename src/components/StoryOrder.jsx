import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { playPop, playDing, playBoing } from '../utils/sfx';
import { speakSequence, stopSpeech } from '../utils/speech';

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function StoryOrder({ items = [], speechLang = 'en-US', childName = 'Teman', onComplete }) {
  const storySlice = items.slice(0, 3);
  const [tiles, setTiles] = useState([]);
  const [pickedIds, setPickedIds] = useState([]);
  const [shakeId, setShakeId] = useState(null);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const ordered = storySlice.map((item, idx) => ({
      id: item.id,
      order: idx,
      text: item.sentence || `${item.en} — ${item.idWord}`,
    }));
    setTiles(shuffle(ordered));
    setPickedIds([]);
    setIsDone(false);
    return () => stopSpeech();
  }, [items]);

  const handlePick = async (tile) => {
    if (isDone || pickedIds.includes(tile.id)) return;
    if (tile.order !== pickedIds.length) {
      setShakeId(tile.id);
      playBoing();
      setTimeout(() => setShakeId(null), 450);
      return;
    }

    playPop();
    const next = [...pickedIds, tile.id];
    setPickedIds(next);

    if (next.length === storySlice.length) {
      setIsDone(true);
      playDing();
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.65 } });
      await speakSequence([
        ...storySlice.map((s) => ({
          text: speechLang === 'zh-CN' ? String(s.en || '').split(' ')[0] : s.sentence || s.en,
          lang: speechLang,
          rate: 0.76,
        })),
        { text: `Luar biasa, ${childName}!`, lang: 'id-ID', rate: 0.9 },
      ]);
      if (onComplete) onComplete(3);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto text-center">
      <div className="mb-3">
        <span className="inline-block bg-white/90 border-2 border-indigo-300 rounded-full px-4 py-1 text-xs font-bold text-indigo-700">
          📜 Susun Cerita ({pickedIds.length}/{storySlice.length})
        </span>
      </div>

      <div className="space-y-2 mb-5">
        {storySlice.map((_, idx) => {
          const id = pickedIds[idx];
          const found = tiles.find((t) => t.id === id);
          return (
            <div
              key={idx}
              className={`rounded-2xl border-3 p-3 text-sm sm:text-base font-bold transition-all ${
                found
                  ? 'bg-emerald-100 border-emerald-400 text-emerald-900 animate-pop-in'
                  : 'bg-white/60 border-dashed border-slate-300 text-slate-400'
              }`}
            >
              {found ? found.text : `Kalimat ${idx + 1}...`}
            </div>
          );
        })}
      </div>

      <div className="space-y-3">
        {tiles.map((t, idx) => {
          const used = pickedIds.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              disabled={used || isDone}
              onClick={() => handlePick(t)}
              className={`w-full rounded-2xl border-4 border-b-8 p-3.5 text-sm sm:text-base font-bold transition-all ${
                used
                  ? 'bg-slate-200 border-slate-300 text-slate-400 opacity-40 cursor-not-allowed'
                  : shakeId === t.id
                  ? 'bg-rose-200 border-rose-400 text-rose-800 animate-shake'
                  : 'bg-amber-200 border-amber-400 text-amber-950 animate-wiggle hover:scale-[1.02] cursor-pointer'
              }`}
              style={!used && shakeId !== t.id ? { animationDelay: `${idx * 0.2}s` } : undefined}
            >
              {t.text}
            </button>
          );
        })}
      </div>
    </div>
  );
}
