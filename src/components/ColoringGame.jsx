import React, { useState, useRef, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw, ArrowLeft, Lock, Download, Sparkles, Undo2 } from 'lucide-react';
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

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function isOutlinePixel(origData, offset) {
  const r = origData[offset];
  const g = origData[offset + 1];
  const b = origData[offset + 2];
  return r < 115 && g < 115 && b < 115;
}

export default function ColoringGame({ childName = 'Teman', onLockedClick }) {
  const [selectedLevelId, setSelectedLevelId] = useState(null);
  const [selectedTemplateIdx, setSelectedTemplateIdx] = useState(null);
  const [selectedColor, setSelectedColor] = useState(PALETTE[0]);
  const [fills, setFills] = useState({});
  const [fillHistory, setFillHistory] = useState([]);
  const [rasterTapCount, setRasterTapCount] = useState(0);
  const [rasterUndoCount, setRasterUndoCount] = useState(0);
  const praisedRef = useRef(false);
  const canvasRef = useRef(null);
  const origPixelsRef = useRef(null);
  const rasterHistoryRef = useRef([]);
  const unlocked = isLicenseUnlocked();

  const level = COLORING_LEVELS.find((l) => l.id === selectedLevelId);
  const template = level && selectedTemplateIdx !== null ? level.templates[selectedTemplateIdx] : null;

  const drawRasterTemplate = useCallback((url) => {
    const canvas = canvasRef.current;
    if (!canvas || !url) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      origPixelsRef.current = new Uint8ClampedArray(
        ctx.getImageData(0, 0, canvas.width, canvas.height).data
      );
    };
    img.src = url;
  }, []);

  useEffect(() => {
    if (template?.imageUrl) {
      setRasterTapCount(0);
      rasterHistoryRef.current = [];
      setRasterUndoCount(0);
      praisedRef.current = false;
      drawRasterTemplate(template.imageUrl);
    }
  }, [template, drawRasterTemplate]);

  const handleCanvasTap = (e) => {
    const canvas = canvasRef.current;
    const orig = origPixelsRef.current;
    if (!canvas || !orig) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const startX = Math.floor(((clientX - rect.left) / rect.width) * canvas.width);
    const startY = Math.floor(((clientY - rect.top) / rect.height) * canvas.height);

    const w = canvas.width;
    const h = canvas.height;
    if (startX < 0 || startX >= w || startY < 0 || startY >= h) return;

    const startOffset = (startY * w + startX) * 4;
    if (isOutlinePixel(orig, startOffset)) {
      playPop();
      return;
    }

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    const [fillR, fillG, fillB] = hexToRgb(selectedColor.hex);
    const targetR = data[startOffset];
    const targetG = data[startOffset + 1];
    const targetB = data[startOffset + 2];

    if (
      Math.abs(targetR - fillR) < 8 &&
      Math.abs(targetG - fillG) < 8 &&
      Math.abs(targetB - fillB) < 8
    ) {
      return;
    }

    playPop();
    // Save snapshot for Undo (keep up to 25 steps)
    const snapshot = ctx.getImageData(0, 0, w, h);
    rasterHistoryRef.current = [...rasterHistoryRef.current.slice(-24), snapshot];
    setRasterUndoCount(rasterHistoryRef.current.length);

    const tol = 46;
    const visited = new Uint8Array(w * h);
    const stack = new Int32Array(w * h);
    let sp = 0;
    stack[sp++] = startY * w + startX;
    visited[startY * w + startX] = 1;

    while (sp > 0) {
      const idx = stack[--sp];
      const off = idx * 4;

      if (isOutlinePixel(orig, off)) continue;

      const dr = Math.abs(data[off] - targetR);
      const dg = Math.abs(data[off + 1] - targetG);
      const db = Math.abs(data[off + 2] - targetB);
      if (dr > tol || dg > tol || db > tol) continue;

      data[off] = fillR;
      data[off + 1] = fillG;
      data[off + 2] = fillB;
      data[off + 3] = 255;

      const px = idx % w;
      const py = (idx - px) / w;

      if (px > 0) {
        const n = idx - 1;
        if (!visited[n]) { visited[n] = 1; stack[sp++] = n; }
      }
      if (px < w - 1) {
        const n = idx + 1;
        if (!visited[n]) { visited[n] = 1; stack[sp++] = n; }
      }
      if (py > 0) {
        const n = idx - w;
        if (!visited[n]) { visited[n] = 1; stack[sp++] = n; }
      }
      if (py < h - 1) {
        const n = idx + w;
        if (!visited[n]) { visited[n] = 1; stack[sp++] = n; }
      }
    }

    ctx.putImageData(imgData, 0, 0);

    const nextCount = rasterTapCount + 1;
    setRasterTapCount(nextCount);
    if (nextCount >= 5 && !praisedRef.current) {
      praisedRef.current = true;
      playDing();
      confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
      speak(`Pintar ${childName}!`, { lang: 'id-ID', rate: 1.0, pitch: 1.3 });
    }
  };

  const handleSaveRasterJpg = () => {
    const canvas = canvasRef.current;
    if (!canvas || !template) return;
    playPop();
    const out = document.createElement('canvas');
    out.width = 600;
    out.height = 660;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(canvas, 0, 0, 600, 600);
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 24px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`🎨 ${template.title} by ${childName}`, 300, 636);
    const a = document.createElement('a');
    a.href = out.toDataURL('image/jpeg', 0.92);
    a.download = `mewarnai-${template.id}-${childName.toLowerCase()}.jpg`;
    a.click();
  };

  // Step 1: 4 Level Cards (Dasar, Menengah, Sulit, Kompleks)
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

  // Step 2: Picture Choices in Selected Level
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
                  setFillHistory([]);
                  setRasterTapCount(0);
                  rasterHistoryRef.current = [];
                  setRasterUndoCount(0);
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
                {t.imageUrl ? (
                  <>
                    <img
                      src={t.imageUrl}
                      alt={t.title}
                      className="w-24 h-24 mx-auto rounded-lg border border-slate-200 bg-white object-contain"
                    />
                    <div className="mt-1 text-[11px] font-bold text-slate-700 truncate">
                      {t.title}
                    </div>
                  </>
                ) : (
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
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const isRaster = Boolean(template.imageUrl);
  const coloredCount = isRaster ? rasterTapCount : Object.keys(fills).length;
  const canUndo = isRaster ? rasterUndoCount > 0 : fillHistory.length > 0;

  const handleUndo = () => {
    if (!canUndo) return;
    playPop();
    if (isRaster) {
      const canvas = canvasRef.current;
      const prev = rasterHistoryRef.current.pop();
      if (canvas && prev) {
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.putImageData(prev, 0, 0);
        setRasterUndoCount(rasterHistoryRef.current.length);
        setRasterTapCount((c) => Math.max(0, c - 1));
      }
    } else {
      const prevFills = fillHistory[fillHistory.length - 1];
      setFillHistory((h) => h.slice(0, -1));
      setFills(prevFills || {});
    }
  };

  const handleColorPart = (partId) => {
    playPop();
    setFillHistory((h) => [...h.slice(-24), fills]);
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
      <div className="mb-3 flex items-center justify-between gap-2">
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

        <div className="flex items-center gap-2">
          {isRaster && (
            <button
              type="button"
              onClick={handleSaveRasterJpg}
              className="inline-flex items-center gap-1 rounded-full bg-sky-400 border-2 border-sky-600 px-3 py-1 text-xs font-bold text-white hover:bg-sky-500 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Simpan JPG
            </button>
          )}
          <button
            type="button"
            disabled={!canUndo}
            onClick={handleUndo}
            className="inline-flex items-center gap-1 rounded-full bg-amber-100 border-2 border-amber-300 px-3 py-1 text-xs font-bold text-amber-900 hover:bg-amber-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Undo
          </button>
          <button
            type="button"
            onClick={() => {
              playPop();
              setFills({});
              setFillHistory([]);
              setRasterTapCount(0);
              rasterHistoryRef.current = [];
              setRasterUndoCount(0);
              praisedRef.current = false;
              if (template.imageUrl) {
                drawRasterTemplate(template.imageUrl);
              }
            }}
            className="inline-flex items-center gap-1 rounded-full bg-slate-100 border-2 border-slate-300 px-3 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="bg-white/95 rounded-3xl border-4 border-pink-300 border-b-8 p-4 sm:p-5 shadow-md">
        <div className="text-sm sm:text-base font-bold text-slate-800 mb-3">
          🎨 {template.title} {isRaster ? `(${coloredCount} bagian diwarnai)` : `(${coloredCount}/${template.parts.length})`}
        </div>

        <div className="flex justify-center mb-4">
          {isRaster ? (
            <canvas
              ref={canvasRef}
              width={600}
              height={600}
              onClick={handleCanvasTap}
              className="w-full max-w-[340px] aspect-square rounded-2xl border-4 border-slate-200 bg-white shadow-inner cursor-pointer touch-manipulation"
            />
          ) : (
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
          )}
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

        {isRaster && (
          <div className="mt-4">
            <button
              type="button"
              onClick={() => {
                playDing();
                confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
                speak(`Pintar ${childName}!`, { lang: 'id-ID', rate: 1.0, pitch: 1.3 });
              }}
              className="rounded-full bg-emerald-400 border-4 border-emerald-600 border-b-6 px-6 py-2 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer hover:bg-emerald-300"
            >
              <Sparkles className="w-4 h-4" />
              Selesai Mewarnai!
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
