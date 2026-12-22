import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw, Volume2 } from 'lucide-react';
import { playPop, playDing, playBoing } from '../utils/sfx';
import { speak, speakSequence, stopSpeech } from '../utils/speech';

const PRAISES_EN = ['Awesome!', 'Great job!', 'You are so smart!', 'Well done!'];
const PRAISES_ZH = ['太棒了', '真聪明'];

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function WordScramble({ items = [], speechLang = 'en-US', childName = 'Teman', onComplete }) {
  const isZh = speechLang === 'zh-CN';
  const eligible = isZh
    ? items.filter((i) => Array.from(String(i.en || '').split(' ')[0]).length >= 2)
    : items.filter((i) => /^[a-zA-Z]{2,7}$/.test(i.en.trim()));
  const pool = eligible.length >= 3 ? eligible : items.slice(0, 3);

  const [questions, setQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [tiles, setTiles] = useState([]);
  const [pickedIds, setPickedIds] = useState([]);
  const [shakeTileId, setShakeTileId] = useState(null);
  const [isCompletedWord, setIsCompletedWord] = useState(false);
  const [activeSpellIdx, setActiveSpellIdx] = useState(-1);

  useEffect(() => {
    if (!pool.length) return;
    setQuestions(shuffle(pool).slice(0, Math.min(4, pool.length)));
    setQIndex(0);
  }, [items, isZh]);

  const target = questions[qIndex] || null;
  const targetWord = target
    ? isZh
      ? String(target.en).split(' ')[0]
      : target.en.trim().replace(/\s+/g, '').toUpperCase()
    : '';
  const targetChars = Array.from(targetWord);

  const playTargetWord2x = useCallback(() => {
    if (!target || !targetWord) return;
    speakSequence([
      { text: targetWord, lang: speechLang, rate: 0.82, pitch: 1.22 },
      { text: targetWord, lang: speechLang, rate: 0.9, pitch: 1.22 },
    ]);
  }, [target, targetWord, speechLang]);

  useEffect(() => {
    if (!targetChars.length) return undefined;
    const letters = targetChars.map((ch, idx) => ({ id: `${idx}-${ch}`, ch }));
    setTiles(shuffle(letters));
    setPickedIds([]);
    setShakeTileId(null);
    setIsCompletedWord(false);
    setActiveSpellIdx(-1);

    playTargetWord2x();
    return () => stopSpeech();
  }, [targetWord, playTargetWord2x]);

  const handlePickTile = async (tile) => {
    if (isCompletedWord || pickedIds.includes(tile.id) || !targetChars.length) return;

    const nextExpectedChar = targetChars[pickedIds.length];
    if (tile.ch !== nextExpectedChar) {
      setShakeTileId(tile.id);
      playBoing();
      setTimeout(() => setShakeTileId(null), 450);
      return;
    }

    playPop();
    const nextPicked = [...pickedIds, tile.id];
    setPickedIds(nextPicked);

    if (nextPicked.length < targetChars.length) {
      speak(tile.ch, { lang: speechLang, rate: 0.95, pitch: 1.25 });
      return;
    }

    // Completed!
    setIsCompletedWord(true);
    playDing();
    confetti({ particleCount: 55, spread: 65, origin: { y: 0.65 } });

    // Repetition: spell each letter with active highlight, then say word 2x + praise
    for (let i = 0; i < targetChars.length; i += 1) {
      setActiveSpellIdx(i);
      await speak(targetChars[i], { lang: speechLang, rate: 0.9, pitch: 1.25 });
    }
    setActiveSpellIdx(-1);

    const praises = isZh ? PRAISES_ZH : PRAISES_EN;
    const praise = praises[Math.floor(Math.random() * praises.length)];
    await speakSequence([
      { text: targetWord, lang: speechLang, rate: 0.78, pitch: 1.22 },
      { text: targetWord, lang: speechLang, rate: 0.92, pitch: 1.22 },
      { text: `${target.idWord}! ${praise} Yeay, ${childName} pintar sekali!`, lang: 'id-ID', rate: 0.98, pitch: 1.22 },
    ]);

    if (qIndex + 1 < questions.length) {
      setQIndex((prev) => prev + 1);
    } else if (onComplete) {
      onComplete(3);
    }
  };

  if (!target) return null;

  return (
    <div className="w-full max-w-xl mx-auto text-center">
      <div className="mb-3">
        <span className="inline-block bg-white/90 border-2 border-indigo-300 rounded-full px-4 py-1 text-xs font-bold text-indigo-700">
          🔤 Susun Huruf ({qIndex + 1}/{questions.length})
        </span>
      </div>

      <div className="flex items-center justify-center gap-3 mb-5">
        <div className="bg-white rounded-3xl border-4 border-indigo-400 border-b-8 p-4 inline-flex flex-col items-center shadow-md">
          <img src={target.image} alt={target.en} className="w-24 h-24 object-contain" />
          <div className="text-sm font-bold text-slate-500 mt-1">{target.idWord}</div>
        </div>

        <button
          type="button"
          onClick={playTargetWord2x}
          aria-label="Putar ulang suara kata"
          className="w-14 h-14 rounded-full bg-emerald-400 border-4 border-emerald-600 border-b-8 flex items-center justify-center text-white shadow-md active:translate-y-1 active:border-b-4 hover:scale-105 transition-all cursor-pointer"
        >
          <Volume2 className="w-7 h-7" />
        </button>
      </div>

      {/* Answer Slots */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-6">
        {targetChars.map((_, idx) => {
          const tileId = pickedIds[idx];
          const tile = tiles.find((t) => t.id === tileId);
          const isHighlighted = activeSpellIdx === idx;

          return (
            <div
              key={idx}
              className={`w-13 h-15 sm:w-16 sm:h-18 rounded-2xl border-4 flex items-center justify-center text-2xl sm:text-3xl font-bold shadow-inner transition-all ${
                isHighlighted
                  ? 'bg-amber-300 border-amber-500 text-amber-950 scale-115 ring-4 ring-amber-200'
                  : isCompletedWord
                  ? 'bg-emerald-300 border-emerald-500 text-emerald-950 animate-bounce'
                  : tile
                  ? 'bg-emerald-100 border-emerald-400 text-emerald-800 animate-pop-in'
                  : 'bg-white/80 border-slate-300 text-slate-300'
              }`}
              style={isCompletedWord && !isHighlighted ? { animationDelay: `${idx * 0.1}s` } : undefined}
            >
              {tile ? tile.ch : '_'}
            </div>
          );
        })}
      </div>

      {/* Scrambled Letter Tiles */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {tiles.map((tile, idx) => {
          const isUsed = pickedIds.includes(tile.id);
          const isShaking = shakeTileId === tile.id;

          return (
            <button
              key={tile.id}
              type="button"
              disabled={isUsed || isCompletedWord}
              onClick={() => handlePickTile(tile)}
              className={`w-15 h-15 sm:w-17 sm:h-17 rounded-2xl border-4 border-b-8 text-2xl sm:text-3xl font-bold transition-all ${
                isUsed
                  ? 'bg-slate-200 border-slate-300 text-slate-400 opacity-40 scale-90 cursor-not-allowed'
                  : isShaking
                  ? 'bg-rose-200 border-rose-400 text-rose-800 animate-shake'
                  : 'bg-amber-300 border-amber-500 text-amber-950 animate-wiggle hover:scale-110 active:translate-y-1 active:border-b-4 cursor-pointer shadow-md'
              }`}
              style={!isUsed && !isShaking ? { animationDelay: `${idx * 0.18}s` } : undefined}
            >
              {tile.ch}
            </button>
          );
        })}

        {pickedIds.length > 0 && !isCompletedWord && (
          <button
            type="button"
            onClick={() => setPickedIds([])}
            aria-label="Ulangi huruf"
            className="w-12 h-12 rounded-full bg-white border-3 border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}
