import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { playPop, playDing, playBoing } from '../utils/sfx';
import { speak } from '../utils/speech';

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const TOTAL_ROUNDS = 3;

function formatSpoken(text, speechLang) {
  if (!text) return '';
  return speechLang === 'zh-CN' ? String(text).split(' ')[0] : String(text);
}

export default function MemoryMatch({ items = [], speechLang = 'en-US', childName = 'Teman', onComplete }) {
  const [round, setRound] = useState(1);
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [locked, setLocked] = useState(false);
  const [previewing, setPreviewing] = useState(true);

  useEffect(() => {
    setRound(1);
  }, [items]);

  useEffect(() => {
    if (!items.length) return undefined;
    const picked = shuffle(items).slice(0, 3);
    const deck = shuffle([...picked, ...picked]).map((item, idx) => ({
      ...item,
      uid: `${item.id}-${round}-${idx}`,
    }));
    setCards(deck);
    setFlipped([]);
    setMatched([]);
    setLocked(true);
    setPreviewing(true);
    if (round === 1) {
      speak(`${childName}, lihat dulu gambarnya ya!`, { lang: 'id-ID', rate: 0.95, pitch: 1.22 });
    }

    const timer = setTimeout(() => {
      setPreviewing(false);
      setLocked(false);
      if (round === 1) {
        speak(`Sekarang ${childName} cocokkan kartu kembar!`, { lang: 'id-ID', rate: 0.95, pitch: 1.22 });
      }
    }, 2200);

    return () => clearTimeout(timer);
  }, [items, childName, round]);

  const handleFlip = async (card) => {
    if (locked || flipped.includes(card.uid) || matched.includes(card.id)) return;

    playPop();
    const nextFlipped = [...flipped, card.uid];
    setFlipped(nextFlipped);
    speak(formatSpoken(card.en, speechLang), { lang: speechLang, rate: 0.85, pitch: 1.22 });

    if (nextFlipped.length === 2) {
      setLocked(true);
      const [firstUid, secondUid] = nextFlipped;
      const first = cards.find((c) => c.uid === firstUid);
      const second = cards.find((c) => c.uid === secondUid);

      if (first && second && first.id === second.id) {
        playDing();
        confetti({ particleCount: 40, spread: 55, origin: { y: 0.65 } });
        const nextMatched = [...matched, first.id];
        setMatched(nextMatched);
        setFlipped([]);
        setLocked(false);

        if (nextMatched.length === cards.length / 2) {
          setTimeout(() => {
            if (round < TOTAL_ROUNDS) {
              setRound((r) => r + 1);
            } else if (onComplete) {
              onComplete(3);
            }
          }, 900);
        }
      } else {
        playBoing();
        setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 850);
      }
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto text-center">
      <div className="mb-4">
        <span className="inline-block bg-white/90 border-2 border-purple-300 rounded-full px-5 py-1.5 text-sm font-bold text-purple-700 shadow-xs">
          🃏 Ronde {round}/{TOTAL_ROUNDS} • Cocokkan Kartu ({matched.length}/{cards.length / 2 || 3})
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {cards.map((card) => {
          const isOpen = previewing || flipped.includes(card.uid) || matched.includes(card.id);
          const isDone = matched.includes(card.id);

          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleFlip(card)}
              className={`aspect-square rounded-3xl border-4 border-b-8 flex flex-col items-center justify-center p-3 shadow-md transition-all cursor-pointer ${
                isDone
                  ? 'bg-emerald-100 border-emerald-400 scale-95'
                  : isOpen
                  ? 'bg-white border-sky-400 scale-105'
                  : 'bg-gradient-to-br from-purple-300 to-indigo-400 border-indigo-500 animate-float-slow hover:scale-105'
              }`}
            >
              {isOpen ? (
                <>
                  <img src={card.image} alt={card.en} className="w-16 h-16 sm:w-20 sm:h-20 object-contain" />
                  <span className="text-xs sm:text-sm font-bold text-slate-700 mt-1">{card.en}</span>
                </>
              ) : (
                <span className="text-4xl sm:text-5xl text-white drop-shadow">❓</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
