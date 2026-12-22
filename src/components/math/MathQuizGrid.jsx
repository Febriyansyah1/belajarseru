import React, { useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Volume2 } from 'lucide-react';
import { playDing, playBoing, playSparkle } from '../../utils/sfx';
import { speak, speakSequence, stopSpeech } from '../../utils/speech';
import { recordLearnedWord } from '../../utils/progress';
import VisualGlyph from '../coding/VisualGlyph';

const QUIZ_CARD_COLORS = [
  'bg-yellow-100 border-yellow-400',
  'bg-sky-100 border-sky-400',
  'bg-pink-100 border-pink-400',
  'bg-emerald-100 border-emerald-400',
];

export default function MathQuizGrid({
  moduleData,
  levelNum = 1,
  childName = 'Teman',
  isSpeaking = false,
  onProgressChange,
  onComplete,
  onWordLearned,
  repeatSignal,
}) {
  const questions = moduleData?.quiz || [];
  const [qIndex, setQIndex] = useState(0);
  const [shakeId, setShakeId] = useState(null);
  const [correctId, setCorrectId] = useState(null);
  const [mistakes, setMistakes] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const introPlayedRef = useRef(false);

  const isToddler = levelNum === 1;
  const current = questions[qIndex] || null;

  useEffect(() => {
    setQIndex(0);
    setMistakes(0);
    introPlayedRef.current = false;
  }, [moduleData?.id]);

  useEffect(() => {
    if (!current || !questions.length) return;
    setCorrectId(null);
    setShakeId(null);
    setIsLocked(false);
    setShowHint(false);
    if (onProgressChange) {
      onProgressChange(((qIndex + 1) / questions.length) * 100);
    }
  }, [current, qIndex, questions.length, onProgressChange]);

  const playQuestionAudio = useCallback(
    async (withIntro = false) => {
      if (!current) return;
      playSparkle();
      const seq = [];
      if (withIntro && moduleData?.introId) {
        seq.push({ text: moduleData.introId, lang: 'id-ID', rate: 0.96, pitch: 1.22 });
      }
      seq.push({
        text: current.voicePrompt || current.question,
        lang: 'id-ID',
        rate: 0.96,
        pitch: 1.24,
      });
      await speakSequence(seq);
    },
    [current, moduleData]
  );

  useEffect(() => {
    if (!current) return undefined;
    const shouldPlayIntro = !introPlayedRef.current;
    introPlayedRef.current = true;
    playQuestionAudio(shouldPlayIntro);
    const hintTimer = setTimeout(() => {
      if (isToddler) setShowHint(true);
    }, 5500);
    return () => {
      clearTimeout(hintTimer);
      stopSpeech();
    };
  }, [current, playQuestionAudio, isToddler]);

  useEffect(() => {
    if (repeatSignal > 0) {
      playQuestionAudio(false);
    }
  }, [repeatSignal, playQuestionAudio]);

  const handleSelectOption = (opt) => {
    if (isLocked || !current) return;

    if (opt.id === current.correctId) {
      setIsLocked(true);
      setCorrectId(opt.id);
      playDing();
      confetti({ particleCount: 65, spread: 70, origin: { y: 0.65 } });

      const updated = recordLearnedWord(opt.label || current.topic || 'Angka & Logika');
      if (onWordLearned) onWordLearned(updated);

      speak(`Yeay, ${childName} pintar sekali!`, { lang: 'id-ID', rate: 1.0, pitch: 1.3 });

      setTimeout(() => {
        if (qIndex + 1 < questions.length) {
          setQIndex((prev) => prev + 1);
        } else {
          const starsEarned = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
          onComplete(starsEarned);
        }
      }, 850);
    } else {
      setMistakes((m) => m + 1);
      setShakeId(opt.id);
      setShowHint(true);
      playBoing();
      setTimeout(() => setShakeId(null), 500);
      speak(`Belum tepat ${childName}, coba ketuk yang lain ya!`, {
        lang: 'id-ID',
        rate: 0.98,
        pitch: 1.22,
      });
    }
  };

  if (!current) return null;

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="text-center mb-4 space-y-2">
        <button
          type="button"
          onClick={() => playQuestionAudio(false)}
          className="inline-flex items-center gap-2 bg-white/95 border-3 border-sky-300 rounded-2xl sm:rounded-full px-4 sm:px-5 py-2 text-sm sm:text-xl font-bold text-slate-800 shadow-sm cursor-pointer hover:scale-[1.02] transition-transform text-left sm:text-center max-w-full"
        >
          <Volume2 className="w-5 h-5 text-sky-500 animate-pulse shrink-0" />
          <span>{current.question}</span>
        </button>

        {current.visualPrompt && (
          <div className="flex flex-wrap items-center justify-center gap-2 bg-white/90 border-3 border-amber-300 rounded-3xl px-4 py-2.5 mx-auto max-w-md shadow-xs overflow-hidden">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-800 animate-float-slow">
              {current.visualPrompt}
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        {current.options.map((opt, idx) => {
          const colorClass = QUIZ_CARD_COLORS[idx % QUIZ_CARD_COLORS.length];
          const isShaking = shakeId === opt.id;
          const isCorrect = correctId === opt.id;
          const isHint = showHint && !isCorrect && opt.id === current.correctId;

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelectOption(opt)}
              className={`relative min-w-0 rounded-3xl border-4 border-b-8 ${colorClass} p-3.5 sm:p-6 flex flex-col items-center justify-center gap-2 shadow-md active:translate-y-1 active:border-b-4 transition-all ${
                isShaking
                  ? 'animate-shake ring-4 ring-rose-400'
                  : isCorrect
                  ? 'scale-105 ring-4 ring-emerald-400'
                  : isHint
                  ? 'animate-glow-pulse ring-4 ring-amber-400'
                  : !isSpeaking
                  ? 'animate-float-slow hover:scale-[1.03]'
                  : 'opacity-90'
              } cursor-pointer`}
              style={
                !isShaking && !isCorrect && !isSpeaking
                  ? { animationDelay: `${idx * 0.2}s` }
                  : undefined
              }
            >
              {isHint && (
                <span className="absolute top-1.5 right-2 text-xl sm:text-2xl animate-tap-finger pointer-events-none z-10">
                  👆
                </span>
              )}
              <div className="w-full min-h-[78px] sm:min-h-[98px] rounded-2xl bg-white/85 flex items-center justify-center p-2 overflow-hidden shadow-inner">
                {opt.image || opt.emoji ? (
                  <VisualGlyph
                    image={opt.image}
                    emoji={opt.emoji}
                    alt={opt.label || ''}
                    size="lg"
                  />
                ) : (
                  <span className="text-2xl sm:text-4xl font-extrabold text-slate-800 break-words">
                    {opt.label}
                  </span>
                )}
              </div>
              {opt.label && (opt.image || opt.emoji) && (
                <span className="text-xs sm:text-base font-extrabold text-slate-800 leading-tight text-center">
                  {opt.label}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
