import React, { useState, useEffect } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { playPop, playDing } from '../utils/sfx';
import { speakSequence, stopSpeech } from '../utils/speech';

function formatSpoken(text, speechLang) {
  if (!text) return '';
  return speechLang === 'zh-CN' ? String(text).split(' ')[0] : String(text);
}

export default function AutoFlashcard({ items = [], speechLang = 'en-US', onComplete }) {
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const current = items[index] || null;

  useEffect(() => {
    if (!current) return undefined;
    playPop();
    speakSequence([
      { text: formatSpoken(current.en, speechLang), lang: speechLang, rate: 0.85, pitch: 1.22 },
      { text: current.idWord, lang: 'id-ID', rate: 0.95, pitch: 1.22 },
    ]);
    return () => stopSpeech();
  }, [current, speechLang]);

  useEffect(() => {
    if (!isPlaying || items.length === 0) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => {
        if (prev + 1 >= items.length) {
          clearInterval(timer);
          playDing();
          if (onComplete) onComplete();
          return prev;
        }
        return prev + 1;
      });
    }, 3400);
    return () => clearInterval(timer);
  }, [isPlaying, items.length, onComplete]);

  if (!current) return null;

  return (
    <div className="w-full max-w-md mx-auto text-center">
      <div className="mb-3">
        <span className="inline-block bg-white/90 border-2 border-emerald-300 rounded-full px-4 py-1 text-xs font-bold text-emerald-700">
          ▶️ Flashcard Otomatis ({index + 1}/{items.length})
        </span>
      </div>

      <div className="bg-white rounded-3xl border-4 border-sky-400 border-b-8 p-8 shadow-xl animate-pop-in flex flex-col items-center">
        <img
          src={current.image}
          alt={current.en}
          className="w-36 h-36 sm:w-44 sm:h-44 object-contain animate-float-slow mb-4"
        />
        <div className="text-3xl sm:text-4xl font-bold text-slate-800">{current.en}</div>
        <div className="text-lg sm:text-xl font-bold text-sky-600 mt-1">{current.idWord}</div>
      </div>

      <div className="mt-5 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setIndex((prev) => (prev - 1 + items.length) % items.length)}
          className="w-12 h-12 rounded-full bg-white border-4 border-sky-300 border-b-8 flex items-center justify-center text-sky-600 active:translate-y-1 active:border-b-4 cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          className="rounded-full bg-emerald-400 border-4 border-emerald-600 border-b-8 px-6 py-2.5 text-white font-bold flex items-center gap-2 active:translate-y-1 active:border-b-4 cursor-pointer"
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          {isPlaying ? 'Jeda' : 'Putar'}
        </button>

        <button
          type="button"
          onClick={() => setIndex((prev) => (prev + 1) % items.length)}
          className="w-12 h-12 rounded-full bg-white border-4 border-sky-300 border-b-8 flex items-center justify-center text-sky-600 active:translate-y-1 active:border-b-4 cursor-pointer"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {onComplete && (
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              playPop();
              onComplete();
            }}
            className="rounded-full bg-amber-400 border-4 border-amber-600 border-b-8 px-4 py-2.5 text-amber-950 font-bold text-sm flex items-center gap-1 active:translate-y-1 active:border-b-4 cursor-pointer"
          >
            Lanjut Game
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
