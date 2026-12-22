import React, { useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { playDing, playOops, playSparkle, playBoing } from '../utils/sfx';
import { speakSequence, stopSpeech } from '../utils/speech';
import { recordLearnedWord } from '../utils/progress';

const QUIZ_CARD_COLORS = [
  'bg-yellow-100 border-yellow-400', // kuning lemon
  'bg-sky-100 border-sky-400',       // biru langit
  'bg-pink-100 border-pink-400',     // pink pastel
  'bg-emerald-100 border-emerald-400', // hijau mint
];

function shuffleArray(arr) {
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

export default function QuizGrid({
  moduleData,
  speechLang = 'en-US',
  childName = 'Teman',
  isSpeaking = false,
  onProgressChange,
  onComplete,
  onWordLearned,
  repeatSignal,
}) {
  const items = moduleData?.items || [];
  const [questions, setQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [options, setOptions] = useState([]);
  const [shakeId, setShakeId] = useState(null);
  const [correctId, setCorrectId] = useState(null);
  const [mistakes, setMistakes] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const introPlayedRef = useRef(false);

  // Initialize shuffled questions
  useEffect(() => {
    if (!items.length) return;
    const shuffled = shuffleArray(items);
    setQuestions(shuffled);
    setQIndex(0);
    setMistakes(0);
    introPlayedRef.current = false;
  }, [items]);

  const currentTarget = questions[qIndex] || null;

  // Build 4 options (2x2) whenever question changes
  useEffect(() => {
    if (!currentTarget || !items.length) return;
    const others = shuffleArray(items.filter((i) => i.id !== currentTarget.id)).slice(0, 3);
    setOptions(shuffleArray([currentTarget, ...others]));
    setCorrectId(null);
    setShakeId(null);
    setIsLocked(false);

    if (onProgressChange) {
      onProgressChange(((qIndex + 1) / questions.length) * 100);
    }
  }, [currentTarget, items, qIndex, questions.length, onProgressChange]);

  const playQuestionAudio = useCallback(
    async (withIntro = false) => {
      if (!currentTarget) return;
      playSparkle();
      const seq = [];
      if (withIntro && moduleData?.introId) {
        seq.push({ text: moduleData.introId, lang: 'id-ID', rate: 0.95 });
      }
      // Ulangi soal & perintah 2 kali agar anak mendengar dengan jelas
      const spoken = formatSpoken(currentTarget.en, speechLang);
      for (let i = 0; i < 2; i += 1) {
        if (speechLang === 'zh-CN') {
          seq.push({ text: spoken, lang: 'zh-CN', rate: 0.85 });
        } else {
          seq.push({ text: `Where is the ${spoken}?`, lang: 'en-US', rate: 0.85 });
        }
        seq.push({
          text: `${childName}, di mana ${currentTarget.idWord.toLowerCase()}? Coba klik!`,
          lang: 'id-ID',
          rate: 0.95,
        });
      }
      await speakSequence(seq);
    },
    [currentTarget, moduleData, speechLang, childName]
  );

  // Speak question automatically on each new question
  useEffect(() => {
    if (!currentTarget) return;
    const shouldPlayIntro = !introPlayedRef.current;
    introPlayedRef.current = true;
    playQuestionAudio(shouldPlayIntro);
    return () => stopSpeech();
  }, [currentTarget, playQuestionAudio]);

  // Repeat audio when Header Speaker button is clicked
  useEffect(() => {
    if (repeatSignal > 0) {
      playQuestionAudio(false);
    }
  }, [repeatSignal, playQuestionAudio]);

  const handleSelectOption = async (option) => {
    if (isLocked || !currentTarget) return;

    if (option.id === currentTarget.id) {
      setIsLocked(true);
      setCorrectId(option.id);
      playDing();
      confetti({
        particleCount: 65,
        spread: 70,
        origin: { y: 0.65 },
      });

      const updated = recordLearnedWord(currentTarget.en);
      if (onWordLearned) onWordLearned(updated);

      const praises = speechLang === 'zh-CN'
        ? ['太棒了', '真聪明']
        : ['Awesome!', 'Great job!', 'You are so smart!', 'Correct!'];
      const praise = praises[Math.floor(Math.random() * praises.length)];
      speakSequence([
        { text: praise, lang: speechLang, rate: 0.9 },
        { text: `Yeay, ${childName} pintar sekali!`, lang: 'id-ID', rate: 1.0 },
      ]);

      setTimeout(() => {
        if (qIndex + 1 < questions.length) {
          setQIndex((prev) => prev + 1);
        } else {
          const starsEarned = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
          onComplete(starsEarned);
        }
      }, 1250);
    } else {
      setMistakes((m) => m + 1);
      setShakeId(option.id);
      playBoing();
      setTimeout(() => setShakeId(null), 500);

      await speakSequence([
        { text: `Belum tepat ${childName}, coba lagi ya!`, lang: 'id-ID', rate: 0.98 },
        speechLang === 'zh-CN'
          ? { text: formatSpoken(currentTarget.en, speechLang), lang: 'zh-CN', rate: 0.85 }
          : { text: `Where is the ${currentTarget.en}?`, lang: 'en-US', rate: 0.85 },
      ]);
    }
  };

  if (!currentTarget) return null;

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="text-center mb-4">
        <p className="inline-block bg-white/90 border-3 border-sky-300 rounded-full px-5 py-1.5 text-lg sm:text-xl font-bold text-slate-800 shadow-sm">
          {speechLang === 'zh-CN' ? 'Di mana ' : 'Where is the '}
          <span className="text-sky-600">{currentTarget.en}</span>?
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:gap-5">
        {options.map((opt, idx) => {
          const colorClass = QUIZ_CARD_COLORS[idx % QUIZ_CARD_COLORS.length];
          const isShaking = shakeId === opt.id;
          const isCorrect = correctId === opt.id;

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelectOption(opt)}
              className={`rounded-3xl border-4 border-b-8 ${colorClass} p-6 sm:p-8 flex flex-col items-center justify-center shadow-md active:translate-y-1 active:border-b-4 transition-all ${
                isShaking
                  ? 'animate-shake ring-4 ring-rose-400'
                  : isCorrect
                  ? 'scale-105 ring-4 ring-emerald-400'
                  : !isSpeaking
                  ? 'animate-float-slow hover:scale-[1.03]'
                  : 'opacity-90'
              } ${isSpeaking ? 'cursor-wait' : 'cursor-pointer'}`}
              style={!isShaking && !isCorrect && !isSpeaking ? { animationDelay: `${idx * 0.2}s` } : undefined}
            >
              <img
                src={opt.image}
                alt={opt.en}
                className="w-24 h-24 sm:w-32 sm:h-32 object-contain drop-shadow-sm"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
