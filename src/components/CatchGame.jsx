import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { playDing, playBoing, playSparkle } from '../utils/sfx';
import { speakSequence, stopSpeech } from '../utils/speech';

const TOTAL_ROUNDS = 5;

const CARD_COLORS = [
  'bg-amber-100 border-amber-400',
  'bg-sky-100 border-sky-400',
  'bg-pink-100 border-pink-400',
  'bg-emerald-100 border-emerald-400',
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

export default function CatchGame({ items = [], speechLang = 'en-US', childName = 'Teman', isSpeaking = false, onComplete }) {
  const [targets, setTargets] = useState([]);
  const [round, setRound] = useState(0);
  const [visibleItems, setVisibleItems] = useState([]);
  const [shakeId, setShakeId] = useState(null);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (!items.length) return;
    setTargets(shuffleArray(items).slice(0, Math.min(TOTAL_ROUNDS, items.length)));
    setRound(0);
  }, [items]);

  const currentTarget = targets[round] || null;

  useEffect(() => {
    if (!currentTarget || !items.length) return;
    const others = shuffleArray(items.filter((i) => i.id !== currentTarget.id)).slice(0, 3);
    setVisibleItems(shuffleArray([currentTarget, ...others]));
    setLocked(false);
    setShakeId(null);

    playSparkle();
    const spoken = formatSpoken(currentTarget.en, speechLang);
    speakSequence([
      ...(speechLang === 'zh-CN'
        ? [{ text: spoken, lang: 'zh-CN', rate: 0.85 }]
        : [{ text: `Catch the ${spoken}!`, lang: 'en-US', rate: 0.88 }]),
      { text: `${childName}, tangkap ${currentTarget.idWord.toLowerCase()} yang bergerak!`, lang: 'id-ID', rate: 0.98 },
    ]);

    return () => stopSpeech();
  }, [currentTarget, items, speechLang, childName]);

  const handleCatch = useCallback(
    async (item) => {
      if (locked || !currentTarget) return;

      if (item.id === currentTarget.id) {
        setLocked(true);
        playDing();
        confetti({ particleCount: 45, spread: 60, origin: { y: 0.65 } });

        if (round + 1 < targets.length) {
          setTimeout(() => setRound((r) => r + 1), 900);
        } else {
          await speakSequence([
            ...(speechLang === 'zh-CN'
              ? [{ text: '太棒了', lang: 'zh-CN', rate: 0.9 }]
              : [{ text: 'Awesome!', lang: 'en-US', rate: 0.92 }]),
            { text: `Hebat ${childName}! Sekarang kita main cocokkan kartu yuk!`, lang: 'id-ID', rate: 0.98 },
          ]);
          if (onComplete) onComplete();
        }
      } else {
        setShakeId(item.id);
        playBoing();
        setTimeout(() => setShakeId(null), 450);
      }
    },
    [locked, currentTarget, round, targets.length, onComplete]
  );

  if (!currentTarget) return null;

  return (
    <div className="w-full max-w-2xl mx-auto text-center">
      <div className="mb-4 flex items-center justify-center gap-3">
        <span className="inline-block bg-white/95 border-3 border-pink-400 rounded-full px-5 py-1.5 text-lg sm:text-xl font-bold text-slate-800 shadow-sm">
          🎯 Tangkap <span className="text-pink-600">{currentTarget.en}</span> ({currentTarget.idWord})!
        </span>
        <span className="bg-pink-100 border-2 border-pink-300 rounded-full px-3 py-1 text-xs font-bold text-pink-700">
          {round + 1}/{targets.length}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-5 p-4 bg-white/50 rounded-3xl border-4 border-white shadow-inner">
        {visibleItems.map((item, idx) => {
          const colorClass = CARD_COLORS[idx % CARD_COLORS.length];
          const isShaking = shakeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleCatch(item)}
              className={`rounded-3xl border-4 border-b-8 ${colorClass} p-6 flex flex-col items-center justify-center shadow-md active:translate-y-1 active:border-b-4 transition-all ${
                isShaking
                  ? 'animate-shake ring-4 ring-rose-400'
                  : !isSpeaking
                  ? 'animate-bounce hover:scale-105'
                  : 'opacity-90'
              } ${isSpeaking ? 'cursor-wait' : 'cursor-pointer'}`}
              style={!isShaking && !isSpeaking ? { animationDuration: `${1.4 + (idx % 3) * 0.35}s` } : undefined}
            >
              <img
                src={item.image}
                alt={item.en}
                className="w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-sm"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
