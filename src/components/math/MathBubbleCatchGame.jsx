import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, Flame } from 'lucide-react';
import { playDing, playBoing, playCollectStar, playSparkle } from '../../utils/sfx';
import { speak, stopSpeech } from '../../utils/speech';
import VisualGlyph from '../coding/VisualGlyph';

const BUBBLE_COLORS = [
  'from-amber-100 to-yellow-200 border-amber-400',
  'from-sky-100 to-cyan-200 border-sky-400',
  'from-pink-100 to-rose-200 border-pink-400',
  'from-emerald-100 to-teal-200 border-emerald-400',
];

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function MathBubbleCatchGame({
  items = [],
  levelNum = 1,
  childName = 'Teman',
  onComplete,
}) {
  const [targets, setTargets] = useState([]);
  const [round, setRound] = useState(0);
  const [options, setOptions] = useState([]);
  const [shakeId, setShakeId] = useState(null);
  const [combo, setCombo] = useState(0);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (!items.length) return;
    setTargets(shuffle(items).slice(0, Math.min(5, items.length)));
    setRound(0);
    setCombo(0);
  }, [items]);

  const target = targets[round] || null;

  const speakGoal = useCallback(() => {
    if (!target) return;
    playSparkle();
    speak(`${childName}, tangkap ${target.en}!`, {
      lang: 'id-ID',
      rate: 0.98,
      pitch: 1.25,
    });
  }, [target, childName]);

  useEffect(() => {
    if (!target || !items.length) return undefined;
    const others = shuffle(items.filter((i) => i.id !== target.id)).slice(0, 3);
    setOptions(shuffle([target, ...others]));
    setLocked(false);
    setShakeId(null);
    speakGoal();
    return () => stopSpeech();
  }, [target, items, speakGoal]);

  const handleCatch = (item) => {
    if (locked || !target) return;
    if (item.id === target.id) {
      setLocked(true);
      setCombo((c) => c + 1);
      playCollectStar();
      confetti({ particleCount: 45, spread: 60, origin: { y: 0.65 } });

      setTimeout(() => {
        if (round + 1 < targets.length) {
          setRound((r) => r + 1);
        } else {
          playDing();
          speak(`Hebat ${childName}! Sekarang waktunya kuis bintang!`, {
            lang: 'id-ID',
            rate: 1.0,
            pitch: 1.3,
          });
          if (onComplete) onComplete();
        }
      }, 650);
    } else {
      setCombo(0);
      setShakeId(item.id);
      playBoing();
      setTimeout(() => setShakeId(null), 450);
    }
  };

  if (!target) return null;

  return (
    <div className="w-full max-w-2xl mx-auto text-center">
      <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={speakGoal}
          className="inline-flex items-center gap-2 bg-white/95 border-3 border-pink-400 rounded-2xl sm:rounded-full px-4 sm:px-5 py-2 text-base sm:text-xl font-bold text-slate-800 shadow-sm cursor-pointer hover:scale-[1.02]"
        >
          <Volume2 className="w-5 h-5 text-pink-500 animate-pulse shrink-0" />
          <span>
            🎯 Tangkap <span className="text-pink-600">{target.en}</span>
            {levelNum > 1 && target.idWord ? ` (${target.idWord})` : ''}!
          </span>
        </button>

        <span className="bg-pink-100 border-2 border-pink-300 rounded-full px-3 py-1 text-xs font-bold text-pink-700">
          {round + 1}/{targets.length}
        </span>

        {combo >= 2 && (
          <span className="bg-amber-300 border-2 border-amber-500 rounded-full px-3 py-1 text-xs font-extrabold text-amber-950 inline-flex items-center gap-1 animate-bounce">
            <Flame className="w-3.5 h-3.5 text-rose-600 fill-rose-500" />
            Combo x{combo}!
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:gap-5 p-3.5 sm:p-5 bg-white/60 rounded-3xl border-4 border-white shadow-inner">
        {options.map((item, idx) => {
          const colorClass = BUBBLE_COLORS[idx % BUBBLE_COLORS.length];
          const isShaking = shakeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleCatch(item)}
              className={`min-w-0 rounded-3xl border-4 border-b-8 bg-gradient-to-br ${colorClass} p-4 sm:p-6 flex flex-col items-center justify-center gap-2 shadow-md active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
                isShaking ? 'animate-shake ring-4 ring-rose-400' : 'animate-wiggle hover:scale-105'
              }`}
              style={!isShaking ? { animationDelay: `${idx * 0.2}s` } : undefined}
            >
              <div className="w-full min-h-[80px] sm:min-h-[96px] rounded-2xl bg-white/85 flex items-center justify-center p-2 overflow-hidden shadow-inner">
                <VisualGlyph image={item.image} emoji={item.emoji} alt={item.en} size="lg" />
              </div>
              <span className="text-sm sm:text-base font-extrabold text-slate-800 leading-tight break-words max-w-full">
                {item.en}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
