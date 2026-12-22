import React from 'react';

/**
 * Splits a string into visual grapheme clusters (preserving compound emojis like 👩‍🚀, 1️⃣, ⬆️).
 */
export function splitGraphemes(str) {
  if (!str) return [];
  const text = String(str).trim();
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    const seg = new Intl.Segmenter('id', { granularity: 'grapheme' });
    return Array.from(seg.segment(text), (s) => s.segment).filter((g) => g.trim() !== '');
  }
  return Array.from(text).filter((g) => g.trim() !== '');
}

/**
 * Renders a single icon, SVG image, or multi-emoji sequence safely inside its container
 * without overflowing or overlapping neighboring cards on mobile screens.
 */
export default function VisualGlyph({ image, emoji, alt = '', size = 'md' }) {
  if (image) {
    return (
      <img
        src={image}
        alt={alt}
        className="w-full h-full max-w-full max-h-full object-contain drop-shadow-sm select-none"
      />
    );
  }

  const glyphs = splitGraphemes(emoji);

  if (glyphs.length <= 1) {
    const singleSize =
      size === 'lg'
        ? 'text-4xl sm:text-5xl'
        : size === 'sm'
        ? 'text-2xl sm:text-3xl'
        : 'text-3xl sm:text-4xl';
    return (
      <span className={`${singleSize} leading-none select-none`}>
        {glyphs[0] || '⭐'}
      </span>
    );
  }

  const multiSize =
    glyphs.length >= 4
      ? 'text-xl sm:text-2xl'
      : glyphs.length === 3
      ? 'text-2xl sm:text-3xl'
      : 'text-2xl sm:text-3xl';

  return (
    <div className="flex flex-wrap items-center justify-center gap-1 max-w-full overflow-hidden px-1">
      {glyphs.map((g, i) => (
        <span key={`${g}-${i}`} className={`${multiSize} leading-none select-none`}>
          {g}
        </span>
      ))}
    </div>
  );
}
