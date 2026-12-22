import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { playDing, playBoing } from '../utils/sfx';
import { speakSequence, stopSpeech } from '../utils/speech';

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function ReadingComp({ items = [], speechLang = 'en-US', childName = 'Teman', onComplete }) {
  const [questions, setQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [options, setOptions] = useState([]);
  const [shakeId, setShakeId] = useState(null);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (!items.length) return;
    setQuestions(shuffle(items).slice(0, Math.min(3, items.length)));
    setQIndex(0);
  }, [items]);

  const target = questions[qIndex] || null;

  useEffect(() => {
    if (!target || !items.length) return undefined;
    const others = shuffle(items.filter((i) => i.id !== target.id)).slice(0, 3);
    setOptions(shuffle([target, ...others]));
    setLocked(false);
    setShakeId(null);
    return () => stopSpeech();
  }, [target, items]);

  const handlePick = async (opt) => {
    if (locked || !target) return;
    if (opt.id === target.id) {
      setLocked(true);
      playDing();
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.65 } });
      await speakSequence([
        speechLang === 'zh-CN'
          ? { text: `Hebat ${childName}!`, lang: 'id-ID', rate: 0.95 }
          : { text: `Awesome ${childName}!`, lang: 'en-US', rate: 0.82 },
      ]);
      if (qIndex + 1 < questions.length) {
        setQIndex((prev) => prev + 1);
      } else if (onComplete) {
        onComplete(3);
      }
    } else {
      setShakeId(opt.id);
      playBoing();
      setTimeout(() => setShakeId(null), 450);
    }
  };

  if (!target) return null;

  return (
    <div className="w-full max-w-xl mx-auto text-center">
      <div className="mb-3">
        <span className="inline-block bg-white/90 border-2 border-purple-300 rounded-full px-4 py-1 text-xs font-bold text-purple-700">
          🧠 Paham Bacaan ({qIndex + 1}/{questions.length})
        </span>
      </div>

      <div className="bg-white rounded-3xl border-4 border-purple-400 border-b-8 p-5 mb-5 shadow-md">
        <p className="text-xs font-bold text-purple-600 uppercase mb-1">Apa arti dari:</p>
        <p className="text-xl sm:text-2xl font-bold text-slate-800">"{target.en}"</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => handlePick(opt)}
            className={`rounded-2xl border-4 border-b-8 bg-sky-100 border-sky-400 p-4 text-base font-bold text-slate-800 shadow-md active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
              shakeId === opt.id ? 'animate-shake ring-4 ring-rose-400' : 'hover:scale-[1.02]'
            }`}
          >
            {opt.idWord}
          </button>
        ))}
      </div>
    </div>
  );
}
