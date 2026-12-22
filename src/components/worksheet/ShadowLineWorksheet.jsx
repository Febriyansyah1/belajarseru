import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Volume2 } from 'lucide-react';
import { playPop, playDing, playBoing, playAnimalSound } from '../../utils/sfx';
import { speak, stopSpeech } from '../../utils/speech';
import { getArtUrl } from '../../utils/worksheetArt';
import { useLevelHint } from './useLevelHint';
import HintTimerBar from './HintTimerBar';

const LINE_COLORS = ['#ec4899', '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6'];

export default function ShadowLineWorksheet({
  page,
  levelNum = 1,
  childName = 'Teman',
  onPageComplete,
}) {
  const leftItems = page?.leftItems || [];
  const rightItems = page?.rightItems || [];
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [dragPos, setDragPos] = useState(null);
  const [shakeId, setShakeId] = useState(null);
  const [coords, setCoords] = useState({ left: {}, right: {} });

  const containerRef = useRef(null);
  const leftDotRefs = useRef({});
  const rightDotRefs = useRef({});

  const isAllDone = leftItems.length > 0 && matchedIds.length === leftItems.length;
  const nextUnmatched = leftItems.find((it) => !matchedIds.includes(it.id));
  const { showHint, secondsLeft, isPaused, togglePause, triggerHint, hideHint } = useLevelHint(
    levelNum,
    `${page?.id}-${matchedIds.length}`,
    isAllDone
  );

  const measureDots = () => {
    const box = containerRef.current;
    if (!box) return;
    const br = box.getBoundingClientRect();
    const lMap = {};
    const rMap = {};
    leftItems.forEach((it) => {
      const el = leftDotRefs.current[it.id];
      if (el) {
        const r = el.getBoundingClientRect();
        lMap[it.id] = { x: r.left - br.left + r.width / 2, y: r.top - br.top + r.height / 2 };
      }
    });
    rightItems.forEach((it) => {
      const el = rightDotRefs.current[it.id];
      if (el) {
        const r = el.getBoundingClientRect();
        rMap[it.id] = { x: r.left - br.left + r.width / 2, y: r.top - br.top + r.height / 2 };
      }
    });
    setCoords({ left: lMap, right: rMap });
  };

  useEffect(() => {
    setSelectedLeft(null);
    setMatchedIds([]);
    setDragPos(null);
    setShakeId(null);
    speak(page?.voicePrompt || 'Tarik garis dari gambar ke bayangannya yang tepat ya!', {
      lang: 'id-ID',
      rate: 0.98,
      pitch: 1.24,
    });
    const t = setTimeout(measureDots, 120);
    window.addEventListener('resize', measureDots);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', measureDots);
      stopSpeech();
    };
  }, [page]);

  useEffect(() => {
    const t = setTimeout(measureDots, 80);
    return () => clearTimeout(t);
  }, [leftItems.length, rightItems.length, matchedIds.length]);

  const tryMatch = (leftId, rightId) => {
    if (!leftId || !rightId || matchedIds.includes(leftId)) return;
    if (leftId === rightId) {
      const played = playAnimalSound(leftId);
      if (!played) playDing();
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.65 } });
      const next = [...matchedIds, leftId];
      setMatchedIds(next);
      setSelectedLeft(null);
      setDragPos(null);
      if (next.length === leftItems.length) {
        playDing();
        speak(`Hebat ${childName}! Semua bayangan cocok!`, {
          lang: 'id-ID',
          rate: 1.0,
          pitch: 1.3,
        });
        setTimeout(() => onPageComplete?.(), 950);
      }
    } else {
      setShakeId(rightId);
      playBoing();
      setSelectedLeft(null);
      setDragPos(null);
      setTimeout(() => setShakeId(null), 450);
    }
  };

  const handlePointerMove = (e) => {
    if (!selectedLeft || !containerRef.current) return;
    const br = containerRef.current.getBoundingClientRect();
    setDragPos({ x: e.clientX - br.left, y: e.clientY - br.top });
  };

  const handlePointerUp = (e) => {
    if (!selectedLeft) return;
    // Check if pointer ended over any right item card/dot
    const targetEl = document.elementFromPoint(e.clientX, e.clientY);
    const rightEl = targetEl?.closest('[data-right-id]');
    if (rightEl) {
      tryMatch(selectedLeft, rightEl.getAttribute('data-right-id'));
      return;
    }
    setDragPos(null);
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            playPop();
            speak(page?.voicePrompt || 'Tarik garis dari gambar ke bayangan yang cocok!', {
              lang: 'id-ID',
              rate: 0.98,
            });
          }}
          className="inline-flex items-center gap-2 bg-white/95 border-3 border-amber-400 rounded-2xl sm:rounded-full px-4 py-1.5 text-sm sm:text-base font-bold text-slate-800 shadow-xs cursor-pointer"
        >
          <Volume2 className="w-4 h-4 text-amber-600 animate-pulse shrink-0" />
          <span>{page?.title || 'Cocokkan Gambar & Bayangannya'}</span>
        </button>

        <span className="bg-amber-100 border-2 border-amber-300 rounded-full px-3 py-1 text-xs font-bold text-amber-800">
          {matchedIds.length}/{leftItems.length}
        </span>

        <HintTimerBar
          showHint={showHint}
          secondsLeft={secondsLeft}
          isPaused={isPaused}
          isSolved={isAllDone}
          onTogglePause={togglePause}
          onTriggerHint={triggerHint}
          onHideHint={hideHint}
        />
      </div>

      {/* Left Column + SVG Line Layer + Right Column */}
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => setDragPos(null)}
        className="relative bg-white/90 border-4 border-amber-300 border-b-8 rounded-3xl p-3 sm:p-5 shadow-xl touch-none select-none"
      >
        <svg className="pointer-events-none absolute inset-0 w-full h-full z-10">
          {matchedIds.map((id, idx) => {
            const p1 = coords.left[id];
            const p2 = coords.right[id];
            if (!p1 || !p2) return null;
            return (
              <line
                key={id}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                strokeWidth="5"
                strokeLinecap="round"
              />
            );
          })}

          {showHint && !isAllDone && nextUnmatched && coords.left[nextUnmatched.id] && coords.right[nextUnmatched.id] && (
            <line
              x1={coords.left[nextUnmatched.id].x}
              y1={coords.left[nextUnmatched.id].y}
              x2={coords.right[nextUnmatched.id].x}
              y2={coords.right[nextUnmatched.id].y}
              stroke="#f59e0b"
              strokeWidth="4"
              strokeDasharray="8 6"
              opacity="0.7"
            />
          )}

          {selectedLeft && dragPos && coords.left[selectedLeft] && (
            <line
              x1={coords.left[selectedLeft].x}
              y1={coords.left[selectedLeft].y}
              x2={dragPos.x}
              y2={dragPos.y}
              stroke="#38bdf8"
              strokeWidth="5"
              strokeDasharray="6 4"
              strokeLinecap="round"
            />
          )}
        </svg>

        <div className="relative z-20 flex items-stretch justify-between gap-10 sm:gap-20">
          {/* Left Colorful Images */}
          <div className="flex flex-col gap-3 w-28 sm:w-36">
            {leftItems.map((it, idx) => {
              const isMatched = matchedIds.includes(it.id);
              const isSelected = selectedLeft === it.id;
              const isHint = showHint && !selectedLeft && nextUnmatched?.id === it.id;
              const imgSrc = getArtUrl(it.artKey) || it.image;

              return (
                <button
                  key={it.id}
                  type="button"
                  disabled={isMatched}
                  onPointerDown={() => {
                    if (isMatched) return;
                    playPop();
                    setSelectedLeft(it.id);
                  }}
                  onClick={() => {
                    if (isMatched) return;
                    playPop();
                    setSelectedLeft(it.id);
                  }}
                  className={`relative rounded-2xl border-3 p-2 flex items-center justify-between gap-1 transition-all cursor-pointer ${
                    isMatched
                      ? 'bg-emerald-100 border-emerald-400 opacity-75'
                      : isSelected
                      ? 'bg-sky-100 border-sky-500 ring-4 ring-sky-200 scale-105'
                      : isHint
                      ? 'bg-amber-100 border-amber-400 animate-glow-pulse'
                      : 'bg-white border-sky-200 hover:bg-sky-50 animate-float-slow'
                  }`}
                  style={!isMatched && !isSelected ? { animationDelay: `${idx * 0.2}s` } : undefined}
                >
                  {isHint && (
                    <span className="absolute -top-3 left-1 text-xl animate-tap-finger pointer-events-none">
                      👆
                    </span>
                  )}
                  <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center overflow-hidden mx-auto">
                    {imgSrc ? (
                      <img src={imgSrc} alt={it.label} className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-4xl">{it.emoji}</span>
                    )}
                  </div>
                  <span
                    ref={(el) => {
                      leftDotRefs.current[it.id] = el;
                    }}
                    className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                      isMatched
                        ? 'bg-emerald-500 border-emerald-700'
                        : isSelected
                        ? 'bg-sky-500 border-sky-700'
                        : 'bg-amber-300 border-amber-600'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right Silhouettes */}
          <div className="flex flex-col gap-3 w-28 sm:w-36">
            {rightItems.map((it, idx) => {
              const isMatched = matchedIds.includes(it.id);
              const isShaking = shakeId === it.id;
              const isHintTarget =
                showHint &&
                ((selectedLeft && selectedLeft === it.id) ||
                  (!selectedLeft && nextUnmatched?.id === it.id));
              const imgSrc = getArtUrl(it.artKey) || it.image;

              return (
                <button
                  key={it.id}
                  data-right-id={it.id}
                  type="button"
                  disabled={isMatched}
                  onClick={() => {
                    if (!isMatched && selectedLeft) {
                      tryMatch(selectedLeft, it.id);
                    }
                  }}
                  className={`relative rounded-2xl border-3 p-2 flex items-center justify-between gap-1 transition-all cursor-pointer ${
                    isMatched
                      ? 'bg-emerald-100 border-emerald-400'
                      : isShaking
                      ? 'bg-rose-100 border-rose-400 animate-shake'
                      : isHintTarget
                      ? 'bg-amber-100 border-amber-400 animate-glow-pulse'
                      : 'bg-slate-50 border-slate-300 hover:bg-amber-50 animate-float-slow'
                  }`}
                  style={!isMatched && !isShaking ? { animationDelay: `${(idx + 1) * 0.22}s` } : undefined}
                >
                  {isHintTarget && selectedLeft === it.id && (
                    <span className="absolute -top-3 right-1 text-xl animate-tap-finger pointer-events-none">
                      👆
                    </span>
                  )}
                  <span
                    ref={(el) => {
                      rightDotRefs.current[it.id] = el;
                    }}
                    className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                      isMatched ? 'bg-emerald-500 border-emerald-700' : 'bg-slate-300 border-slate-600'
                    }`}
                  />
                  <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center overflow-hidden mx-auto">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt="Bayangan"
                        className={`w-full h-full object-contain transition-all ${
                          isMatched ? '' : 'brightness-0 opacity-85'
                        }`}
                      />
                    ) : (
                      <span className={`text-4xl ${isMatched ? '' : 'brightness-0 opacity-85'}`}>
                        {it.emoji}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
