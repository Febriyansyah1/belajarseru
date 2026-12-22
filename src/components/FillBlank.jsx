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

export default function FillBlank({ items = [], speechLang = 'en-US', childName = 'Teman', onComplete }) {
  const [questions, setQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [options, setOptions] = useState([]);
  const [shakeId, setShakeId] = useState(null);
  const [filled, setFilled] = useState(false);

  useEffect(() => {
    if (!items.length) return;
    setQuestions(shuffle(items).slice(0, Math.min(4, items.length)));
    setQIndex(0);
  }, [items]);

  const target = questions[qIndex] || null;

  useEffect(() => {
    if (!target || !items.length) return undefined;
    const others = shuffle(items.filter((i) => i.id !== target.id)).slice(0, 3);
    setOptions(shuffle([target, ...others]));
    setFilled(false);
    setShakeId(null);

    speakSequence([
      { text: `${childName}, lengkapi kalimatnya ya!`, lang: 'id-ID', rate: 0.95 },
    ]);
    return () => stopSpeech();
  }, [target, items, childName]);

  const handlePick = async (opt) => {
    if (filled || !target) return;

    if (opt.id === target.id) {
      setFilled(true);
      playDing();
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.65 } });
      await speakSequence([
        {
          text: speechLang === 'zh-CN' ? String(target.en).split(' ')[0] : `This is ${target.en}`,
          lang: speechLang,
          rate: 0.88,
        },
        { text: `Keren ${childName}!`, lang: 'id-ID', rate: 0.98 },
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
        <span className="inline-block bg-white/90 border-2 border-teal-300 rounded-full px-4 py-1 text-xs font-bold text-teal-700">
          ✍️ Lengkapi Kalimat ({qIndex + 1}/{questions.length})
        </span>
      </div>

      <div className="bg-white rounded-3xl border-4 border-teal-400 border-b-8 p-5 mb-6 shadow-md">
        <img src={target.image} alt={target.en} className="w-20 h-20 mx-auto mb-2 object-contain" />
        <div className="text-xl sm:text-2xl font-bold text-slate-800">
          {speechLang === 'zh-CN' ? 'Pilih kalimat:' : 'This is'}{' '}
          <span
            className={`inline-block px-3 py-0.5 rounded-xl border-2 ${
              filled
                ? 'bg-emerald-200 border-emerald-400 text-emerald-900'
                : 'bg-amber-100 border-amber-300 text-amber-700'
            }`}
          >
            {filled ? target.en : '_____'}
          </span>
        </div>
        <div className="text-xs font-semibold text-slate-500 mt-1">({target.idWord})</div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => handlePick(opt)}
            className={`rounded-2xl border-4 border-b-8 bg-sky-100 border-sky-400 py-3.5 px-4 text-lg font-bold text-slate-800 shadow-md active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
              shakeId === opt.id ? 'animate-shake ring-4 ring-rose-400' : 'hover:scale-[1.03]'
            }`}
          >
            {opt.en}
          </button>
        ))}
      </div>
    </div>
  );
}
