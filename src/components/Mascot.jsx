import React, { useState, useEffect } from 'react';
import { subscribeSpeechMeta } from '../utils/speech';

export default function Mascot({ isSpeaking = false, size = 'md' }) {
  const sizeClass = size === 'lg' ? 'w-24 h-24' : 'w-16 h-16';
  const [meta, setMeta] = useState({ isSpeaking: false, text: '', mood: 'normal' });

  useEffect(() => {
    const unsub = subscribeSpeechMeta(setMeta);
    return unsub;
  }, []);

  const speaking = isSpeaking || meta.isSpeaking;
  const isPraise = speaking && meta.mood === 'praise';
  const isEncourage = speaking && meta.mood === 'encourage';

  return (
    <div className="relative inline-flex items-center shrink-0">
      <div
        className={`relative shrink-0 ${sizeClass} ${
          isEncourage
            ? 'animate-shake'
            : speaking
            ? 'animate-bounce'
            : 'animate-float-slow'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-md">
          {/* Ears */}
          <circle cx="28" cy="30" r="16" fill="#fbbf24" stroke="#d97706" strokeWidth="4" />
          <circle cx="92" cy="30" r="16" fill="#fbbf24" stroke="#d97706" strokeWidth="4" />
          <circle cx="28" cy="30" r="8" fill="#fde68a" />
          <circle cx="92" cy="30" r="8" fill="#fde68a" />

          {/* Head */}
          <circle cx="60" cy="64" r="42" fill="#fcd34d" stroke="#d97706" strokeWidth="4" />

          {/* Cheeks */}
          <circle cx="34" cy="70" r="7" fill="#fda4af" opacity="0.8" />
          <circle cx="86" cy="70" r="7" fill="#fda4af" opacity="0.8" />

          {/* Eyes */}
          <circle cx="44" cy="56" r="6" fill="#1e293b" />
          <circle cx="76" cy="56" r="6" fill="#1e293b" />
          <circle cx="46" cy="54" r="2" fill="#ffffff" />
          <circle cx="78" cy="54" r="2" fill="#ffffff" />

          {/* Mouth */}
          {speaking ? (
            <ellipse cx="60" cy="76" rx="8" ry="9" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
          ) : (
            <path
              d="M 48 72 Q 60 84 72 72"
              fill="none"
              stroke="#92400e"
              strokeWidth="4"
              strokeLinecap="round"
            />
          )}
        </svg>

        {speaking && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-4 w-4 bg-sky-500 border-2 border-white" />
          </span>
        )}

        {isPraise && (
          <>
            <span className="absolute -top-4 -left-2 text-lg animate-float-up-fade pointer-events-none">
              ✨
            </span>
            <span
              className="absolute -top-5 right-0 text-lg animate-float-up-fade pointer-events-none"
              style={{ animationDelay: '0.15s' }}
            >
              🌟
            </span>
          </>
        )}
      </div>

      {/* Interactive Speech Bubble (Floating Top-Center Pill) */}
      {speaking && meta.text && (
        <div
          className={`fixed top-16 sm:top-4 left-1/2 -translate-x-1/2 z-50 pointer-events-none max-w-[90vw] rounded-full border-3 px-5 py-2 text-xs sm:text-sm font-bold shadow-lg animate-pop-in text-center ${
            isPraise
              ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
              : isEncourage
              ? 'bg-amber-100 border-amber-400 text-amber-900'
              : 'bg-white/95 border-sky-300 text-slate-700'
          }`}
        >
          {meta.text}
        </div>
      )}
    </div>
  );
}
