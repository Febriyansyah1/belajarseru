import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Volume2 } from 'lucide-react';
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

export default function QuickReply({ items = [], speechLang = 'en-US', childName = 'Teman', onComplete }) {
  const [questions, setQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [options, setOptions] = useState([]);
  const [shakeId, setShakeId] = useState(null);
  const [locked, setLocked] = useState(false);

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
    setLocked(false);
    setShakeId(null);

    speakSequence([{ text: formatSpoken(target.en, speechLang), lang: speechLang, rate: 0.82, pitch: 1.22 }]);
    return () => stopSpeech();
  }, [target, items, speechLang]);

  const handlePick = async (opt) => {
    if (locked || !target) return;
    if (opt.id === target.id) {
      setLocked(true);
      playDing();
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.65 } });
      await speakSequence([
        { text: formatSpoken(opt.reply || opt.idWord, speechLang), lang: opt.reply ? speechLang : 'id-ID', rate: 0.85, pitch: 1.2 },
        { text: `Keren ${childName}!`, lang: 'id-ID', rate: 0.95 },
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
          💬 Balas Cepat ({qIndex + 1}/{questions.length})
        </span>
      </div>

      <div className="bg-white rounded-3xl border-4 border-purple-400 border-b-8 p-5 mb-5 shadow-md flex items-center justify-center gap-3">
        <span className="text-3xl">🗣️</span>
        <div className="text-left">
          <div className="text-xs font-bold text-purple-600 uppercase">Teman bertanya:</div>
          <div className="text-xl font-bold text-slate-800">"{target.en}"</div>
        </div>
        <button
          type="button"
          onClick={() => speakSequence([{ text: formatSpoken(target.en, speechLang), lang: speechLang, rate: 0.82 }])}
          className="w-11 h-11 rounded-full bg-emerald-400 border-3 border-emerald-600 text-white flex items-center justify-center shrink-0 cursor-pointer"
        >
          <Volume2 className="w-5 h-5" />
        </button>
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
            "{opt.reply || opt.idWord}"
          </button>
        ))}
      </div>
    </div>
  );
}
