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

function formatSpoken(text, speechLang) {
  if (!text) return '';
  return speechLang === 'zh-CN' ? String(text).split(' ')[0] : String(text);
}

export default function ShadowMatch({ items = [], speechLang = 'en-US', childName = 'Teman', onComplete }) {
  const [questions, setQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [options, setOptions] = useState([]);
  const [shakeId, setShakeId] = useState(null);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (!items.length) return;
    setQuestions(shuffle(items).slice(0, Math.min(5, items.length)));
    setQIndex(0);
  }, [items]);

  const target = questions[qIndex] || null;

  useEffect(() => {
    if (!target || !items.length) return;
    const others = shuffle(items.filter((i) => i.id !== target.id)).slice(0, 3);
    setOptions(shuffle([target, ...others]));
    setLocked(false);
    setShakeId(null);

    const spoken = formatSpoken(target.en, speechLang);
    speakSequence([
      ...(speechLang === 'zh-CN'
        ? [{ text: spoken, lang: 'zh-CN', rate: 0.85 }]
        : [{ text: `Find the shadow of ${spoken}!`, lang: 'en-US', rate: 0.88 }]),
      { text: `${childName}, cari bayangan ${target.idWord.toLowerCase()}!`, lang: 'id-ID', rate: 0.95 },
    ]);

    return () => stopSpeech();
  }, [target, items, childName, speechLang]);

  const handlePick = (opt) => {
    if (locked || !target) return;
    if (opt.id === target.id) {
      setLocked(true);
      playDing();
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.65 } });
      setTimeout(() => {
        if (qIndex + 1 < questions.length) {
          setQIndex((prev) => prev + 1);
        } else if (onComplete) {
          onComplete(3);
        }
      }, 950);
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
        <span className="inline-block bg-white/90 border-2 border-amber-300 rounded-full px-4 py-1 text-xs font-bold text-amber-800">
          👤 Tebak Bayangan ({qIndex + 1}/{questions.length})
        </span>
      </div>

      <div className="bg-white rounded-3xl border-4 border-amber-400 border-b-8 p-5 mb-5 inline-flex flex-col items-center shadow-md">
        <img src={target.image} alt={target.en} className="w-24 h-24 object-contain animate-float-slow" />
        <span className="text-lg font-bold text-slate-800 mt-1">{target.en}</span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => handlePick(opt)}
            className={`rounded-3xl border-4 border-b-8 bg-sky-100 border-sky-400 p-5 flex items-center justify-center shadow-md active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
              shakeId === opt.id ? 'animate-shake ring-4 ring-rose-400' : 'hover:scale-105'
            }`}
          >
            <img
              src={opt.image}
              alt="Bayangan"
              className="w-20 h-20 sm:w-24 sm:h-24 object-contain brightness-0 opacity-80"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
