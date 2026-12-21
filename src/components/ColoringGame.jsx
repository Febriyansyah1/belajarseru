import React, { useState, useRef } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw, ArrowLeft, Lock } from 'lucide-react';
import { playPop, playDing } from '../utils/sfx';
import { speak, speakSequence } from '../utils/speech';
import { COLORING_LEVELS } from '../data/coloringTemplates';
import { isLicenseUnlocked } from '../utils/license';

const PALETTE = [
  { name: 'Red', idName: 'Merah', hex: '#ef4444' },
  { name: 'Blue', idName: 'Biru', hex: '#3b82f6' },
  { name: 'Yellow', idName: 'Kuning', hex: '#facc15' },
  { name: 'Green', idName: 'Hijau', hex: '#22c55e' },
  { name: 'Orange', idName: 'Jingga', hex: '#f97316' },
  { name: 'Purple', idName: 'Ungu', hex: '#a855f7' },
  { name: 'Pink', idName: 'Merah Muda', hex: '#ec4899' },
  { name: 'Brown', idName: 'Cokelat', hex: '#a16207' },
  { name: 'Sky Blue', idName: 'Biru Muda', hex: '#38bdf8' },
  { name: 'White', idName: 'Putih', hex: '#ffffff' },
];

export default function ColoringGame({ childName = 'Teman', onLockedClick }) {
  const [selectedLevelId, setSelectedLevelId] = useState(null);
  const [selectedTemplateIdx, setSelectedTemplateIdx] = useState(null);
  const [selectedColor, setSelectedColor] = useState(PALETTE[0]);
  const [fills, setFills] = useState({});
  const praisedRef = useRef(false);
  const unlocked = isLicenseUnlocked();

  const level = COLORING_LEVELS.find((l) => l.id === selectedLevelId);
  const template = level && selectedTemplateIdx !== null ? level.templates[selectedTemplateIdx] : null;

  // Step 1: 3 Level Cards (Dasar, Menengah, Sulit)
  if (!level) {
    return (
      <div className="w-full max-w-2xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {COLORING_LEVELS.map((lvl, idx) => (
            <button
              key={lvl.id}
              type="button"
              onClick={() => {
                playPop();
                setSelectedLevelId(lvl.id);
                setSelectedTemplateIdx(null);
              }}
              style={{ animationDelay: `${(idx % 4) * 0.35}s` }}
              className={`rounded-3xl border-4 border-b-8 ${lvl.color} p-5 text-center shadow-md animate-float-slow hover:scale-[1.03] active:translate-y-1 active:border-b-4 transition-all cursor-pointer flex flex-col items-center gap-2`}
            >
              <span className="text-4xl">{lvl.icon}</span>
              <h3 className="text-xl font-bold text-slate-800">{lvl.title}</h3>
              <p className="text-xs font-bold text-slate-600">{lvl.desc}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Step 2: 40 Picture Choices in Selected Level
  if (!template) {
    return (
      <div className="w-full max-w-2xl mx-auto text-center">
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              playPop();
              setSelectedLevelId(null);
            }}
            className="rounded-full bg-white border-2 border-sky-300 px-3.5 py-1.5 text-xs font-bold text-sky-700 flex items-center gap-1 hover:bg-sky-50 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Pilih Level
          </button>
          <span className="text-sm font-bold text-slate-700">
            {level.icon} Level {level.title} ({level.templates.length} Gambar)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-h-[420px] overflow-y-auto modal-scroll overscroll-contain p-1">
          {level.templates.map((t, idx) => {
            const isLocked = !unlocked && idx >= 2;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  playPop();
                  if (isLocked) {
                    onLockedClick?.();
                    return;
                  }
                  setSelectedTemplateIdx(idx);
                  setFills({});
                  praisedRef.current = false;
                }}
                className={`relative rounded-2xl border-3 border-b-6 p-3 text-center shadow-sm hover:scale-[1.03] active:translate-y-0.5 transition-all cursor-pointer ${
                  isLocked
                    ? 'border-slate-300 bg-slate-100/90 opacity-80'
                    : 'border-pink-300 bg-white/95'
                }`}
              >
                {isLocked && (
                  <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-amber-400 border-2 border-white text-amber-950 flex items-center justify-center shadow z-10">
                    <Lock className="w-3 h-3 stroke-[2.5]" />
                  </span>
                )}
                <svg
                  viewBox="0 0 300 260"
                  className="w-24 h-20 mx-auto rounded-lg border border-slate-200 bg-slate-50"
                >
                  {t.parts.map((part) => {
                    const Tag = part.type;
                    return (
                      <Tag
                        key={part.id}
                        {...part.props}
                        fill="#ffffff"
                        stroke="#334155"
                        strokeWidth="4"
                      />
                    );
                  })}
                </svg>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const coloredCount = Object.keys(fills).length;

  const handleColorPart = (partId) => {
    playPop();
    const nextFills = { ...fills, [partId]: selectedColor.hex };
    setFills(nextFills);

    if (Object.keys(nextFills).length === template.parts.length && !praisedRef.current) {
      praisedRef.current = true;
      playDing();
      confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
      speak(`Pintar ${childName}!`, { lang: 'id-ID', rate: 1.0, pitch: 1.3 });
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto text-center">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            playPop();
            setSelectedTemplateIdx(null);
          }}
          className="rounded-full bg-white border-2 border-sky-300 px-3.5 py-1.5 text-xs font-bold text-sky-700 flex items-center gap-1 hover:bg-sky-50 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Pilih Gambar
        </button>
        <button
          type="button"
          onClick={() => {
            playPop();
            setFills({});
            praisedRef.current = false;
          }}
          className="inline-flex items-center gap-1 rounded-full bg-slate-100 border-2 border-slate-300 px-3 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div className="bg-white/95 rounded-3xl border-4 border-pink-300 border-b-8 p-4 sm:p-5 shadow-md">
        <div className="text-sm sm:text-base font-bold text-slate-800 mb-3">
          🎨 {template.title} ({coloredCount}/{template.parts.length})
        </div>

        <div className="flex justify-center mb-4">
          <svg
            viewBox="0 0 300 260"
            className="w-full max-w-[340px] h-auto rounded-2xl border-4 border-slate-200 bg-white shadow-inner cursor-pointer"
          >
            {template.parts.map((part) => {
              const Tag = part.type;
              return (
                <Tag
                  key={part.id}
                  {...part.props}
                  fill={fills[part.id] || '#f8fafc'}
                  stroke="#334155"
                  strokeWidth="3"
                  onClick={() => handleColorPart(part.id)}
                  className="transition-colors duration-150 hover:opacity-90"
                />
              );
            })}
          </svg>
        </div>

        <p className="text-xs font-bold text-slate-500 mb-2">
          Warna dipilih: <span className="text-slate-800">{selectedColor.name} ({selectedColor.idName})</span>
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {PALETTE.map((c) => {
            const active = c.hex === selectedColor.hex;
            return (
              <button
                key={c.hex}
                type="button"
                aria-label={c.name}
                onClick={() => {
                  playPop();
                  setSelectedColor(c);
                  speakSequence(
                    [
                      { text: c.name, lang: 'en-US', rate: 0.9, pitch: 1.22 },
                      { text: c.idName, lang: 'id-ID', rate: 0.95, pitch: 1.22 },
                    ],
                    150
                  );
                }}
                style={{ backgroundColor: c.hex }}
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-4 transition-transform cursor-pointer shadow-sm ${
                  active ? 'border-slate-800 scale-115 ring-2 ring-amber-300' : 'border-white hover:scale-105'
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
