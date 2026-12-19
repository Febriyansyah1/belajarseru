import React, { useState, useEffect } from 'react';
import { subscribeSpeechMeta } from '../utils/speech';

const VALID_MOODS = new Set([
  'happy',
  'thinking',
  'celebrate',
  'oops',
  'reading',
  'wow',
  'proud',
  'sleepy',
  'cheer',
]);

const SIZE_CLASSES = {
  sm: 'w-14 h-14',
  md: 'w-16 h-16 sm:w-20 sm:h-20',
  lg: 'w-28 h-28 sm:w-32 sm:h-32',
  xl: 'w-32 h-32 sm:w-36 sm:h-36',
};

export default function Mascot({ mood = 'happy', isSpeaking = false, size = 'md' }) {
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const [meta, setMeta] = useState({ isSpeaking: false, text: '', mood: 'normal' });

  useEffect(() => {
    const unsub = subscribeSpeechMeta(setMeta);
    return unsub;
  }, []);

  const speaking = isSpeaking || meta.isSpeaking;
  const isPraise = speaking && meta.mood === 'praise';
  const isEncourage = speaking && meta.mood === 'encourage';

  let effectiveMood = VALID_MOODS.has(mood) ? mood : 'happy';
  if (isPraise) effectiveMood = 'celebrate';
  else if (isEncourage) effectiveMood = 'oops';

  const animClass =
    effectiveMood === 'oops'
      ? 'animate-shake'
      : speaking || effectiveMood === 'celebrate'
      ? 'animate-bounce'
      : effectiveMood === 'happy' || effectiveMood === 'cheer'
      ? 'animate-pulse'
      : 'animate-float-slow';

  return (
    <div className="relative inline-flex items-center justify-center shrink-0">
      <div className={`relative shrink-0 ${sizeClass} ${animClass}`} aria-hidden="true">
        <img
          src={`/assets/images/mascot/mascot-${effectiveMood}.webp`}
          alt="Maskot Appin.id"
          className="w-full h-full object-contain drop-shadow-md select-none pointer-events-none"
        />

        {speaking && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-4 w-4 bg-sky-500 border-2 border-white" />
          </span>
        )}

        {(isPraise || effectiveMood === 'celebrate') && (
          <>
            <span className="absolute -top-3 -left-2 text-lg animate-float-up-fade pointer-events-none">
              ✨
            </span>
            <span
              className="absolute -top-4 right-0 text-lg animate-float-up-fade pointer-events-none"
              style={{ animationDelay: '0.15s' }}
            >
              🌟
            </span>
          </>
        )}
      </div>
    </div>
  );
}
