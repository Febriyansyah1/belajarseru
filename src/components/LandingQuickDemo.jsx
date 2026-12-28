import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, Sparkles, CheckCircle2 } from 'lucide-react';
import { speak } from '../utils/speech';
import { playPop, playDing, playOops } from '../utils/sfx';
import { trackDemoTap, trackDemoCompleted } from '../utils/tracking';

export default function LandingQuickDemo({ onDemoProgress, onDemoCompleted }) {
  const [triedIds, setTriedIds] = useState([]);
  const [quizSolved, setQuizSolved] = useState(false);
  const [wrongOpt, setWrongOpt] = useState(false);
  const [completedFired, setCompletedFired] = useState(false);

  const registerTry = (id, solvedNow = quizSolved) => {
    const next = triedIds.includes(id) ? triedIds : [...triedIds, id];
    setTriedIds(next);
    onDemoProgress?.(next.length);
    if (!completedFired && (next.length >= 2 || solvedNow)) {
      setCompletedFired(true);
      trackDemoCompleted('homepage_10s_demo');
      onDemoCompleted?.();
    }
  };

  const handleTapEnglish = () => {
    playPop();
    speak('Lion', { lang: 'en-US', rate: 0.75 });
    trackDemoTap('english_lion');
    registerTry('en');
  };

  const handleTapMandarin = () => {
    playPop();
    speak('熊猫', { lang: 'zh-CN', rate: 0.75 });
    trackDemoTap('mandarin_panda');
    registerTry('zh');
  };

  const handleQuizAnswer = (isCorrect) => {
    if (isCorrect) {
      playDing();
      setQuizSolved(true);
      setWrongOpt(false);
      speak('Apple! Great job!', { lang: 'en-US', rate: 0.78 });
      trackDemoTap('mini_quiz_apple');
      try {
        confetti({ particleCount: 35, spread: 50, origin: { y: 0.65 } });
      } catch {}
      registerTry('quiz', true);
    } else {
      playOops();
      setWrongOpt(true);
      setTimeout(() => setWrongOpt(false), 600);
    }
  };

  return (
    <div className="mb-4 w-full bg-white/95 border-3 border-sky-300 rounded-3xl p-3 sm:p-3.5 shadow-sm text-left">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="text-xs sm:text-sm font-extrabold text-sky-900 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
          <span>Coba 10 Detik Sekarang! (Ketuk Kartunya)</span>
        </div>
        <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
          {triedIds.length}/3 Dicoba
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {/* 1. English Voice Card */}
        <button
          type="button"
          onClick={handleTapEnglish}
          className={`relative rounded-2xl border-2 p-2.5 flex items-center gap-2.5 text-left transition-all cursor-pointer active:scale-95 ${
            triedIds.includes('en')
              ? 'bg-sky-50 border-sky-400 shadow-xs'
              : 'bg-sky-50/60 border-sky-200 hover:border-sky-400'
          }`}
        >
          <span className="text-3xl shrink-0">🦁</span>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-bold text-sky-600 uppercase">English</div>
            <div className="text-sm font-extrabold text-slate-800 leading-tight">Lion • Singa</div>
            <div className="text-[10px] font-bold text-sky-700 flex items-center gap-1 mt-0.5">
              <Volume2 className="w-3 h-3" /> Ketuk &amp; dengar
            </div>
          </div>
          {triedIds.includes('en') && (
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          )}
        </button>

        {/* 2. Mandarin Voice Card */}
        <button
          type="button"
          onClick={handleTapMandarin}
          className={`relative rounded-2xl border-2 p-2.5 flex items-center gap-2.5 text-left transition-all cursor-pointer active:scale-95 ${
            triedIds.includes('zh')
              ? 'bg-rose-50 border-rose-400 shadow-xs'
              : 'bg-rose-50/60 border-rose-200 hover:border-rose-400'
          }`}
        >
          <span className="text-3xl shrink-0">🐼</span>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-bold text-rose-600 uppercase">Mandarin</div>
            <div className="text-sm font-extrabold text-slate-800 leading-tight">熊猫 • Panda</div>
            <div className="text-[10px] font-bold text-rose-700 flex items-center gap-1 mt-0.5">
              <Volume2 className="w-3 h-3" /> Ketuk &amp; dengar
            </div>
          </div>
          {triedIds.includes('zh') && (
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          )}
        </button>

        {/* 3. Interactive Mini Quiz */}
        <div
          className={`rounded-2xl border-2 p-2.5 flex flex-col justify-between transition-all ${
            quizSolved
              ? 'bg-emerald-50 border-emerald-400'
              : wrongOpt
              ? 'bg-rose-50 border-rose-400 animate-wiggle'
              : 'bg-amber-50/70 border-amber-200'
          }`}
        >
          <div className="flex items-center justify-between gap-1 mb-1.5">
            <span className="text-[11px] font-extrabold text-slate-800">
              🍎 Apel = ...?
            </span>
            {quizSolved && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
          </div>
          {quizSolved ? (
            <div className="text-[11px] font-extrabold text-emerald-700">
              🎉 Benar! Apple! Hebat!
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => handleQuizAnswer(true)}
                className="rounded-xl bg-white border-2 border-amber-300 hover:border-emerald-400 py-1 text-xs font-extrabold text-slate-800 cursor-pointer active:scale-95"
              >
                Apple
              </button>
              <button
                type="button"
                onClick={() => handleQuizAnswer(false)}
                className="rounded-xl bg-white border-2 border-amber-300 hover:border-rose-300 py-1 text-xs font-extrabold text-slate-800 cursor-pointer active:scale-95"
              >
                Banana
              </button>
            </div>
          )}
        </div>
      </div>

      {completedFired && (
        <div className="mt-2.5 bg-emerald-50 border border-emerald-200 rounded-2xl px-3 py-1.5 text-[11px] sm:text-xs font-bold text-emerald-800 flex items-center justify-between gap-2 animate-pop-in">
          <span>✨ Seru kan? Si kecil pasti suka! Klik <strong>MULAI BELAJAR</strong> di bawah untuk 1.800+ tema lainnya!</span>
        </div>
      )}
    </div>
  );
}
