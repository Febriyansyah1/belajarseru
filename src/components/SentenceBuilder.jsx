import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw, Volume2 } from 'lucide-react';
import { playPop, playDing, playBoing } from '../utils/sfx';
import { speak, speakSequence, stopSpeech } from '../utils/speech';

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildSentence(item, speechLang) {
  if (speechLang === 'zh-CN') {
    return String(item.en || '').split(' ')[0];
  }
  if (item.sentence) return item.sentence;
  const word = item.en.trim();
  if (word.includes(' ')) return word;
  return `This is ${word}`;
}

function tokenizeSentence(sentence, speechLang) {
  if (!sentence) return [];
  if (speechLang === 'zh-CN') {
    const chars = Array.from(sentence.replace(/\s+/g, ''));
    if (chars.length <= 5) return chars;
    const chunks = [];
    for (let i = 0; i < chars.length; i += 2) {
      chunks.push(chars.slice(i, i + 2).join(''));
    }
    return chunks;
  }
  return sentence.split(/\s+/);
}

export default function SentenceBuilder({ items = [], speechLang = 'en-US', childName = 'Teman', onComplete }) {
  const [questions, setQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [tiles, setTiles] = useState([]);
  const [pickedIds, setPickedIds] = useState([]);
  const [shakeTileId, setShakeTileId] = useState(null);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    if (!items.length) return;
    setQuestions(shuffle(items).slice(0, Math.min(4, items.length)));
    setQIndex(0);
  }, [items]);

  const target = questions[qIndex] || null;
  const targetSentence = target ? buildSentence(target, speechLang) : '';
  const words = tokenizeSentence(targetSentence, speechLang);

  const playSentence2x = useCallback(() => {
    if (!targetSentence) return;
    const wordByWord = words.map((w) => ({
      text: w,
      lang: speechLang,
      rate: 0.75,
      pitch: 1.22,
    }));
    speakSequence(
      [
        ...wordByWord,
        { text: targetSentence, lang: speechLang, rate: 0.78, pitch: 1.22 },
      ],
      380
    );
  }, [targetSentence, speechLang, words.join('|')]);

  useEffect(() => {
    if (!targetSentence) return undefined;
    const wordTiles = words.map((w, idx) => ({ id: `${idx}-${w}`, word: w }));
    setTiles(shuffle(wordTiles));
    setPickedIds([]);
    setShakeTileId(null);
    setIsDone(false);

    playSentence2x();
    return () => stopSpeech();
  }, [targetSentence, playSentence2x]);

  const handlePick = async (tile) => {
    if (isDone || pickedIds.includes(tile.id) || !words.length) return;

    const expected = words[pickedIds.length];
    if (tile.word !== expected) {
      setShakeTileId(tile.id);
      playBoing();
      setTimeout(() => setShakeTileId(null), 450);
      return;
    }

    playPop();
    const nextPicked = [...pickedIds, tile.id];
    setPickedIds(nextPicked);

    if (nextPicked.length < words.length) {
      speak(tile.word, { lang: speechLang, rate: 0.92, pitch: 1.22 });
      return;
    }

    setIsDone(true);
    playDing();
    confetti({ particleCount: 40, spread: 60, origin: { y: 0.65 } });

    await speakSequence([
      { text: targetSentence, lang: speechLang, rate: 0.82, pitch: 1.22 },
      { text: targetSentence, lang: speechLang, rate: 0.92, pitch: 1.22 },
      { text: `Hebat sekali, ${childName}!`, lang: 'id-ID', rate: 0.98, pitch: 1.22 },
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
          🧩 Susun Kata ({qIndex + 1}/{questions.length})
        </span>
      </div>

      <div className="flex items-center justify-center gap-3 mb-5">
        <div className="bg-white rounded-3xl border-4 border-indigo-400 border-b-8 p-4 inline-flex flex-col items-center shadow-md">
          <img src={target.image} alt={target.en} className="w-20 h-20 object-contain" />
          <div className="text-sm font-bold text-slate-500 mt-1">{target.idWord}</div>
        </div>
        <button
          type="button"
          onClick={playSentence2x}
          aria-label="Putar ulang kalimat"
          className="w-14 h-14 rounded-full bg-emerald-400 border-4 border-emerald-600 border-b-8 flex items-center justify-center text-white shadow-md active:translate-y-1 active:border-b-4 cursor-pointer"
        >
          <Volume2 className="w-7 h-7" />
        </button>
      </div>

      {/* Sentence Slots */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
        {words.map((_, idx) => {
          const tileId = pickedIds[idx];
          const tile = tiles.find((t) => t.id === tileId);
          return (
            <div
              key={idx}
              className={`min-w-[72px] h-12 px-3 rounded-2xl border-4 flex items-center justify-center text-lg font-bold shadow-inner transition-all ${
                isDone
                  ? 'bg-emerald-300 border-emerald-500 text-emerald-950 animate-bounce'
                  : tile
                  ? 'bg-emerald-100 border-emerald-400 text-emerald-800 animate-pop-in'
                  : 'bg-white/80 border-slate-300 text-slate-300'
              }`}
              style={isDone ? { animationDelay: `${idx * 0.1}s` } : undefined}
            >
              {tile ? tile.word : '___'}
            </div>
          );
        })}
      </div>

      {isDone && (
        <div className="mb-5 animate-pop-in">
          <div className="inline-block bg-emerald-100 border-3 border-emerald-400 rounded-2xl px-5 py-2 text-sm sm:text-base font-bold text-emerald-900 shadow-sm">
            ✅ "{targetSentence}" — <span className="text-sky-700">{target.sentenceId || target.idWord}</span>
          </div>
        </div>
      )}

      {/* Scrambled Word Tiles */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {tiles.map((tile, idx) => {
          const isUsed = pickedIds.includes(tile.id);
          const isShaking = shakeTileId === tile.id;
          return (
            <button
              key={tile.id}
              type="button"
              disabled={isUsed || isDone}
              onClick={() => handlePick(tile)}
              className={`px-5 py-3 rounded-2xl border-4 border-b-8 text-lg font-bold transition-all ${
                isUsed
                  ? 'bg-slate-200 border-slate-300 text-slate-400 opacity-40 cursor-not-allowed'
                  : isShaking
                  ? 'bg-rose-200 border-rose-400 text-rose-800 animate-shake'
                  : 'bg-amber-300 border-amber-500 text-amber-950 animate-wiggle hover:scale-105 active:translate-y-1 active:border-b-4 cursor-pointer shadow-md'
              }`}
              style={!isUsed && !isShaking ? { animationDelay: `${idx * 0.16}s` } : undefined}
            >
              {tile.word}
            </button>
          );
        })}

        {pickedIds.length > 0 && !isDone && (
          <button
            type="button"
            onClick={() => setPickedIds([])}
            aria-label="Ulangi"
            className="w-12 h-12 rounded-full bg-white border-3 border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}
