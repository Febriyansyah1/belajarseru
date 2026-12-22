import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { playDing, playBoing } from '../utils/sfx';
import { speakSequence } from '../utils/speech';

const GRAMMAR_QUESTIONS = [
  {
    prompt: 'Yesterday, I ___ to school.',
    answer: 'went',
    options: ['go', 'went', 'going', 'goes'],
    tip: 'Tips: "Yesterday" (kemarin) memakai Verb 2 (went).',
  },
  {
    prompt: 'She ___ a book every morning.',
    answer: 'reads',
    options: ['read', 'reads', 'reading', 'readed'],
    tip: 'Tips: Untuk "She/He", kata kerja Simple Present ditambah -s (reads).',
  },
  {
    prompt: 'We ___ happy today!',
    answer: 'are',
    options: ['is', 'am', 'are', 'was'],
    tip: 'Tips: "We" selalu berpasangan dengan "are".',
  },
  {
    prompt: 'Tomorrow, I ___ study English.',
    answer: 'will',
    options: ['will', 'did', 'was', 'were'],
    tip: 'Tips: "Tomorrow" (besok) memakai "will" untuk masa depan.',
  },
];

export default function GrammarQuiz({ questions, speechLang = 'en-US', childName = 'Teman', onComplete }) {
  const activeQuestions = Array.isArray(questions) && questions.length > 0 ? questions : GRAMMAR_QUESTIONS;
  const [qIndex, setQIndex] = useState(0);
  const [shakeOpt, setShakeOpt] = useState(null);
  const [showTip, setShowTip] = useState(false);

  const q = activeQuestions[qIndex];

  const handlePick = async (opt) => {
    if (showTip) return;
    if (opt === q.answer) {
      setShowTip(true);
      playDing();
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.65 } });
      const spokenPrompt =
        speechLang === 'zh-CN'
          ? q.prompt.replace('___', q.answer).replace(/\s*\([^)]*\)/g, '').split(' ').filter((w) => /[\u4e00-\u9fff]/.test(w)).join('') || q.answer
          : q.prompt.replace('___', q.answer);
      await speakSequence([
        { text: spokenPrompt, lang: speechLang, rate: 0.78 },
        { text: `Tepat sekali, ${childName}!`, lang: 'id-ID', rate: 0.9 },
      ]);
      setTimeout(() => {
        setShowTip(false);
        if (qIndex + 1 < activeQuestions.length) {
          setQIndex((prev) => prev + 1);
        } else if (onComplete) {
          onComplete(3);
        }
      }, 2500);
    } else {
      setShakeOpt(opt);
      playBoing();
      setTimeout(() => setShakeOpt(null), 450);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto text-center">
      <div className="mb-3">
        <span className="inline-block bg-white/90 border-2 border-teal-300 rounded-full px-4 py-1 text-xs font-bold text-teal-700">
          📐 Tata Bahasa ({qIndex + 1}/{activeQuestions.length})
        </span>
      </div>

      <div className="bg-white rounded-3xl border-4 border-teal-400 border-b-8 p-5 mb-5 shadow-md">
        <p className="text-xl sm:text-2xl font-bold text-slate-800">
          {q.prompt.replace('___', showTip ? `[${q.answer}]` : '_____')}
        </p>
        {showTip && (
          <p className="mt-3 text-xs sm:text-sm font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-2 animate-pop-in">
            💡 {q.tip}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {q.options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => handlePick(opt)}
            className={`rounded-2xl border-4 border-b-8 bg-amber-100 border-amber-400 py-3.5 px-4 text-lg font-bold text-slate-800 shadow-md active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
              shakeOpt === opt ? 'animate-shake ring-4 ring-rose-400' : 'hover:scale-[1.03]'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
