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

function formatSpoken(text, speechLang) {
  if (!text) return '';
  return speechLang === 'zh-CN' ? String(text).split(' ')[0] : String(text);
}

export default function DialogOrder({ items = [], speechLang = 'en-US', childName = 'Teman', onComplete }) {
  const [questions, setQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [bubbles, setBubbles] = useState([]);
  const [pickedIds, setPickedIds] = useState([]);
  const [shakeId, setShakeId] = useState(null);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    if (!items.length) return;
    setQuestions(shuffle(items).slice(0, Math.min(3, items.length)));
    setQIndex(0);
  }, [items]);

  const target = questions[qIndex] || null;

  useEffect(() => {
    if (!target) return undefined;
    const ordered = [
      { id: 'line-a', order: 0, text: `A: "${target.en}"` },
      { id: 'line-b', order: 1, text: `B: "${target.reply || target.idWord}"` },
    ];
    setBubbles(shuffle(ordered));
    setPickedIds([]);
    setShakeId(null);
    setIsDone(false);
    return () => stopSpeech();
  }, [target]);

  const handlePick = async (b) => {
    if (isDone || pickedIds.includes(b.id) || !target) return;
    if (b.order !== pickedIds.length) {
      setShakeId(b.id);
      playBoing();
      setTimeout(() => setShakeId(null), 450);
      return;
    }

    playPop();
    const next = [...pickedIds, b.id];
    setPickedIds(next);

    if (next.length === 2) {
      setIsDone(true);
      playDing();
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.65 } });
      await speakSequence([
        { text: formatSpoken(target.en, speechLang), lang: speechLang, rate: 0.82 },
        { text: formatSpoken(target.reply || target.idWord, speechLang), lang: target.reply ? speechLang : 'id-ID', rate: 0.82 },
        { text: `Pintar sekali, ${childName}!`, lang: 'id-ID', rate: 0.95 },
      ]);
      if (qIndex + 1 < questions.length) {
        setQIndex((prev) => prev + 1);
      } else if (onComplete) {
        onComplete(3);
      }
    }
  };

  if (!target) return null;

  return (
    <div className="w-full max-w-xl mx-auto text-center">
      <div className="mb-3">
        <span className="inline-block bg-white/90 border-2 border-indigo-300 rounded-full px-4 py-1 text-xs font-bold text-indigo-700">
          🗨️ Susun Dialog ({qIndex + 1}/{questions.length})
        </span>
      </div>

      <div className="space-y-2 mb-5 min-h-[110px]">
        {[0, 1].map((slotIdx) => {
          const id = pickedIds[slotIdx];
          const found = bubbles.find((b) => b.id === id);
          return (
            <div
              key={slotIdx}
              className={`rounded-2xl border-3 p-3 text-sm sm:text-base font-bold transition-all ${
                found
                  ? 'bg-emerald-100 border-emerald-400 text-emerald-900 animate-pop-in'
                  : 'bg-white/60 border-dashed border-slate-300 text-slate-400'
              }`}
            >
              {found ? found.text : `Urutan ${slotIdx + 1}...`}
            </div>
          );
        })}
        {isDone && target.idWord && (
          <div className="bg-sky-50 border-2 border-sky-300 rounded-2xl px-4 py-2 text-xs sm:text-sm font-bold text-sky-800 animate-pop-in">
            Arti: {target.idWord}
          </div>
        )}
      </div>

      <div className="space-y-3">
        {bubbles.map((b, idx) => {
          const used = pickedIds.includes(b.id);
          return (
            <button
              key={b.id}
              type="button"
              disabled={used || isDone}
              onClick={() => handlePick(b)}
              className={`w-full rounded-2xl border-4 border-b-8 p-4 text-base font-bold transition-all ${
                used
                  ? 'bg-slate-200 border-slate-300 text-slate-400 opacity-40 cursor-not-allowed'
                  : shakeId === b.id
                  ? 'bg-rose-200 border-rose-400 text-rose-800 animate-shake'
                  : 'bg-amber-200 border-amber-400 text-amber-950 animate-wiggle hover:scale-[1.02] cursor-pointer'
              }`}
              style={!used && shakeId !== b.id ? { animationDelay: `${idx * 0.2}s` } : undefined}
            >
              {b.text}
            </button>
          );
        })}
      </div>
    </div>
  );
}
