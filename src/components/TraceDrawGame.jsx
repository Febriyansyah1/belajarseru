import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw, Sparkles, ArrowLeft, Download, ArrowRight, Lock, Undo2 } from 'lucide-react';
import { playPop, playDing } from '../utils/sfx';
import { speak, speakSequence } from '../utils/speech';
import { isLicenseUnlocked } from '../utils/license';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) => ({
  id: `letter-${ch}`,
  en: `Letter ${ch}`,
  idName: `Huruf ${ch}`,
  speakEn: ch,
  type: 'text',
  text: ch,
}));

const NUMBERS = '0123456789'.split('').map((num) => ({
  id: `num-${num}`,
  en: `Number ${num}`,
  idName: `Angka ${num}`,
  speakEn: num,
  type: 'text',
  text: num,
}));

const FRUITS = [
  { id: 'apple', en: 'Apple', idName: 'Apel', imageUrl: '/assets/images/trace/banana-apple.webp' },
  { id: 'orange', en: 'Orange', idName: 'Jeruk', type: 'circle', props: { cx: 150, cy: 135, r: 72 } },
  { id: 'banana', en: 'Banana', idName: 'Pisang', type: 'path', props: { d: 'M75 170 Q150 230 225 90 Q195 145 75 170 Z' } },
  { id: 'watermelon', en: 'Watermelon', idName: 'Semangka', type: 'path', props: { d: 'M65 110 L235 110 A85 85 0 0 1 65 110 Z' } },
  { id: 'strawberry', en: 'Strawberry', idName: 'Stroberi', type: 'path', props: { d: 'M95 90 Q150 75 205 90 Q210 175 150 218 Q90 175 95 90 Z M120 82 L150 55 L180 82' } },
  { id: 'cherry', en: 'Cherry', idName: 'Ceri', type: 'path', props: { d: 'M105 160 A26 26 0 1 0 105 212 A26 26 0 1 0 105 160 M195 160 A26 26 0 1 0 195 212 A26 26 0 1 0 195 160 M105 160 L150 60 L195 160' } },
  { id: 'pear', en: 'Pear', idName: 'Pir', type: 'path', props: { d: 'M150 55 C175 55 175 100 190 130 C215 175 190 218 150 218 C110 218 85 175 110 130 C125 100 125 55 150 55 Z' } },
  { id: 'lemon', en: 'Lemon', idName: 'Lemon', type: 'ellipse', props: { cx: 150, cy: 130, rx: 82, ry: 54 } },
];

const SHAPES = [
  { id: 'circle', en: 'Circle', idName: 'Lingkaran', type: 'circle', props: { cx: 150, cy: 130, r: 78 } },
  { id: 'square', en: 'Square', idName: 'Persegi', type: 'rect', props: { x: 75, y: 55, width: 150, height: 150, rx: 12 } },
  { id: 'star', en: 'Star', idName: 'Bintang', imageUrl: '/assets/images/trace/banana-star.webp' },
  { id: 'circle', en: 'Circle', idName: 'Lingkaran', type: 'circle', props: { cx: 150, cy: 130, r: 78 } },
  { id: 'square', en: 'Square', idName: 'Persegi', type: 'rect', props: { x: 75, y: 55, width: 150, height: 150, rx: 12 } },
  { id: 'triangle', en: 'Triangle', idName: 'Segitiga', type: 'polygon', props: { points: '150,40 235,205 65,205' } },
  { id: 'diamond', en: 'Diamond', idName: 'Berlian', type: 'polygon', props: { points: '150,35 230,130 150,225 70,130' } },
  { id: 'heart', en: 'Heart', idName: 'Hati', type: 'path', props: { d: 'M150 212 C150 212 60 155 60 95 C60 62 88 45 114 45 C134 45 145 58 150 70 C155 58 166 45 186 45 C212 45 240 62 240 95 C240 155 150 212 150 212 Z' } },
  { id: 'moon', en: 'Moon', idName: 'Bulan Sabit', type: 'path', props: { d: 'M180 50 C115 55 85 110 105 165 C125 215 185 215 205 190 C155 195 130 155 135 110 C140 75 165 58 180 50 Z' } },
  { id: 'cloud', en: 'Cloud', idName: 'Awan', type: 'path', props: { d: 'M85 185 L215 185 C240 185 250 155 232 138 C236 108 205 88 180 102 C168 72 120 75 110 108 C82 108 65 135 72 160 C72 175 78 185 85 185 Z' } },
  { id: 'house', en: 'House', idName: 'Rumah', type: 'path', props: { d: 'M65 120 L150 45 L235 120 M85 120 L85 215 L215 215 L215 120 M132 215 L132 160 L168 160 L168 215' } },
  { id: 'rocket', en: 'Rocket', idName: 'Roket', type: 'path', props: { d: 'M120 85 L150 32 L180 85 L180 185 L120 185 Z M120 145 L88 195 L120 185 M180 145 L212 195 L180 185 M132 185 L150 225 L168 185' } },
];

const ANIMALS = [
  { id: 'butterfly', en: 'Butterfly', idName: 'Kupu-Kupu', imageUrl: '/assets/images/trace/banana-butterfly.webp' },
  { id: 'fish', en: 'Fish', idName: 'Ikan', type: 'path', props: { d: 'M70 130 Q140 65 205 130 Q140 195 70 130 M205 130 L248 92 L248 168 Z' } },
  { id: 'cat', en: 'Cat', idName: 'Kucing', type: 'path', props: { d: 'M90 100 L95 45 L130 78 L170 78 L205 45 L210 100 C225 145 205 205 150 205 C95 205 75 145 90 100 Z' } },
  { id: 'rabbit', en: 'Rabbit', idName: 'Kelinci', type: 'path', props: { d: 'M115 95 C100 35 125 30 135 90 M185 95 C200 35 175 30 165 90 M100 145 A50 50 0 1 0 200 145 A50 50 0 1 0 100 145' } },
  { id: 'bird', en: 'Bird', idName: 'Burung', type: 'path', props: { d: 'M80 145 Q130 80 195 105 L230 115 L200 135 Q180 185 115 180 L70 195 Z' } },
  { id: 'turtle', en: 'Turtle', idName: 'Kura-Kura', type: 'path', props: { d: 'M75 160 C75 95 205 95 205 160 Z M205 145 Q240 125 238 155 Q235 175 205 160 M95 160 L95 195 M185 160 L185 195' } },
];

const VEHICLES = [
  { id: 'rocket', en: 'Rocket', idName: 'Roket', imageUrl: '/assets/images/trace/banana-rocket.webp' },
  { id: 'car', en: 'Car', idName: 'Mobil', type: 'path', props: { d: 'M55 165 L55 125 L95 125 L115 85 L185 85 L205 125 L245 125 L245 165 Z M95 165 A20 20 0 1 0 95 205 A20 20 0 1 0 95 165 M205 165 A20 20 0 1 0 205 205 A20 20 0 1 0 205 165' } },
  { id: 'boat', en: 'Boat', idName: 'Perahu', type: 'path', props: { d: 'M60 165 L240 165 L210 210 L90 210 Z M150 165 L150 55 L215 150 L150 150' } },
  { id: 'plane', en: 'Airplane', idName: 'Pesawat', type: 'path', props: { d: 'M55 130 L235 130 L250 115 L235 145 L55 145 Z M130 130 L165 65 L185 65 L165 130 M130 145 L165 205 L185 205 L165 145' } },
  { id: 'train', en: 'Train', idName: 'Kereta', type: 'path', props: { d: 'M60 110 L175 110 L175 175 L60 175 Z M175 80 L235 80 L235 175 L175 175 Z M85 110 L85 75 L110 75 L110 110' } },
  { id: 'balloon', en: 'Hot Air Balloon', idName: 'Balon Udara', type: 'path', props: { d: 'M150 35 C100 35 85 85 115 145 L185 145 C215 85 200 35 150 35 Z M125 145 L130 185 L170 185 L175 145 M130 185 L130 215 L170 215 L170 185' } },
];

const NATURE = [
  { id: 'tree', en: 'Tree', idName: 'Pohon', imageUrl: '/assets/images/trace/banana-tree.webp' },
  { id: 'flower', en: 'Flower', idName: 'Bunga', type: 'path', props: { d: 'M150 105 A22 22 0 1 0 150 149 A22 22 0 1 0 150 105 M150 105 C130 60 170 60 150 105 M172 127 C215 107 215 147 172 127 M150 149 C170 195 130 195 150 149 M128 127 C85 147 85 107 128 127 M150 149 L150 225' } },
  { id: 'leaf', en: 'Leaf', idName: 'Daun', type: 'path', props: { d: 'M80 195 Q85 75 220 55 Q205 190 80 195 Z M80 195 L180 95' } },
  { id: 'mountain', en: 'Mountain', idName: 'Gunung', type: 'path', props: { d: 'M40 205 L120 65 L180 160 L215 105 L265 205 Z' } },
  { id: 'rainbow', en: 'Rainbow', idName: 'Pelangi', type: 'path', props: { d: 'M55 185 A95 95 0 0 1 245 185 M85 185 A65 65 0 0 1 215 185 M115 185 A35 35 0 0 1 185 185' } },
  { id: 'sun', en: 'Sun', idName: 'Matahari', type: 'path', props: { d: 'M150 82 A48 48 0 1 0 150 178 A48 48 0 1 0 150 82 M150 40 L150 65 M150 195 L150 220 M60 130 L85 130 M215 130 L240 130' } },
];

const OBJECTS = [
  { id: 'house', en: 'House', idName: 'Rumah', imageUrl: '/assets/images/trace/banana-house.webp' },
  { id: 'cup', en: 'Cup', idName: 'Cangkir', type: 'path', props: { d: 'M85 85 L195 85 L185 195 L95 195 Z M195 105 C235 105 235 160 188 160' } },
  { id: 'umbrella', en: 'Umbrella', idName: 'Payung', type: 'path', props: { d: 'M55 130 A95 85 0 0 1 245 130 Z M150 130 L150 205 C150 225 125 225 125 205' } },
  { id: 'gift', en: 'Gift Box', idName: 'Kotak Kado', type: 'path', props: { d: 'M75 95 L225 95 L225 210 L75 210 Z M150 95 L150 210 M75 145 L225 145' } },
  { id: 'clock', en: 'Clock', idName: 'Jam', type: 'path', props: { d: 'M150 55 A75 75 0 1 0 150 205 A75 75 0 1 0 150 55 M150 130 L150 85 M150 130 L185 130' } },
  { id: 'key', en: 'Key', idName: 'Kunci', type: 'path', props: { d: 'M95 100 A35 35 0 1 0 95 170 A35 35 0 1 0 95 100 M130 135 L235 135 L235 165 M200 135 L200 160' } },
];

const FEATURED_DRAWINGS = [
  { id: 'banana-apple', en: 'Smiling Apple', idName: 'Apel Lucu', imageUrl: '/assets/images/trace/banana-apple.webp' },
  { id: 'banana-rocket', en: 'Space Rocket', idName: 'Roket Angkasa', imageUrl: '/assets/images/trace/banana-rocket.webp' },
  { id: 'banana-star', en: 'Smiling Star', idName: 'Bintang Ceria', imageUrl: '/assets/images/trace/banana-star.webp' },
  { id: 'banana-butterfly', en: 'Butterfly', idName: 'Kupu-Kupu', imageUrl: '/assets/images/trace/banana-butterfly.webp' },
  { id: 'banana-house', en: 'Cozy House', idName: 'Rumah Hangat', imageUrl: '/assets/images/trace/banana-house.webp' },
  { id: 'banana-tree', en: 'Fluffy Tree', idName: 'Pohon Rindang', imageUrl: '/assets/images/trace/banana-tree.webp' },
];

const TRACE_CATEGORIES = [
  { id: 'featured', title: 'Gambar Seru', icon: '🎨', desc: 'Mulai Jiplak Gambar Lucu!', color: 'border-pink-400 bg-pink-50', items: FEATURED_DRAWINGS },
  { id: 'numbers', title: 'Angka', icon: '🔢', desc: '0 sampai 9', color: 'border-sky-400 bg-sky-50', items: NUMBERS },
  { id: 'letters', title: 'Huruf', icon: '🔤', desc: 'A sampai Z (26 Huruf)', color: 'border-purple-400 bg-purple-50', items: LETTERS },
  { id: 'fruits', title: 'Buah', icon: '🍎', desc: '8 Gambar Buah', color: 'border-rose-400 bg-rose-50', items: FRUITS },
  { id: 'shapes', title: 'Bentuk', icon: '⭐', desc: '10 Bentuk Seru', color: 'border-amber-400 bg-amber-50', items: SHAPES },
  { id: 'animals', title: 'Hewan', icon: '🐾', desc: '6 Hewan Lucu', color: 'border-emerald-400 bg-emerald-50', items: ANIMALS },
  { id: 'vehicles', title: 'Kendaraan', icon: '🚗', desc: '6 Kendaraan Seru', color: 'border-indigo-400 bg-indigo-50', items: VEHICLES },
  { id: 'nature', title: 'Alam', icon: '🌿', desc: '6 Pemandangan Alam', color: 'border-teal-400 bg-teal-50', items: NATURE },
  { id: 'objects', title: 'Benda', icon: '🏠', desc: '6 Benda Sekitar', color: 'border-orange-400 bg-orange-50', items: OBJECTS },
];

const BRUSH_COLORS = [
  { name: 'Red', idName: 'Merah', hex: '#ef4444' },
  { name: 'Blue', idName: 'Biru', hex: '#3b82f6' },
  { name: 'Yellow', idName: 'Kuning', hex: '#eab308' },
  { name: 'Green', idName: 'Hijau', hex: '#22c55e' },
  { name: 'Orange', idName: 'Jingga', hex: '#f97316' },
  { name: 'Purple', idName: 'Ungu', hex: '#a855f7' },
  { name: 'Pink', idName: 'Merah Muda', hex: '#ec4899' },
  { name: 'Black', idName: 'Hitam', hex: '#1e293b' },
];

function renderDashedGuide(tpl, strokeWidth = 6) {
  if (tpl.type === 'text') {
    return (
      <text
        x="150"
        y="142"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="190"
        fontWeight="bold"
        fontFamily="Fredoka, Nunito, sans-serif"
        fill="none"
        stroke="#64748b"
        strokeWidth={strokeWidth}
        strokeDasharray="10 8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {tpl.text}
      </text>
    );
  }
  const Tag = tpl.type;
  return (
    <Tag
      {...tpl.props}
      fill="none"
      stroke="#64748b"
      strokeWidth={strokeWidth}
      strokeDasharray="10 8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

export default function TraceDrawGame({ childName = 'Teman', onLockedClick }) {
  const [catId, setCatId] = useState(null);
  const [itemIdx, setItemIdx] = useState(null);
  const [brushColor, setBrushColor] = useState(BRUSH_COLORS[0]);
  const [brushSize, setBrushSize] = useState(10);
  const [isDrawing, setIsDrawing] = useState(false);
  const [doneDraw, setDoneDraw] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const canvasRef = useRef(null);
  const strokeHistoryRef = useRef([]);
  const unlocked = isLicenseUnlocked();

  const category = TRACE_CATEGORIES.find((c) => c.id === catId);
  const tpl = category && itemIdx !== null ? category.items[itemIdx] : null;

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    strokeHistoryRef.current = [];
    setCanUndo(false);
    setDoneDraw(false);
  };

  useEffect(() => {
    if (!tpl) return;
    clearCanvas();
    speakSequence(
      [
        { text: tpl.speakEn || tpl.en, lang: 'en-US', rate: 0.88, pitch: 1.22 },
        { text: tpl.idName, lang: 'id-ID', rate: 0.95, pitch: 1.22 },
      ],
      150
    );
  }, [tpl]);

  // Step 1: 4 Category Cards (Angka, Huruf, Buah, Bentuk)
  if (!category) {
    return (
      <div className="w-full max-w-2xl mx-auto text-center">
        <p className="text-sm font-bold text-slate-700 mb-3">
          ✏️ Pilih Kategori Jiplak!
        </p>
        <div className="grid grid-cols-2 gap-4">
          {TRACE_CATEGORIES.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                playPop();
                setCatId(c.id);
                setItemIdx(null);
              }}
              style={{ animationDelay: `${(idx % 4) * 0.35}s` }}
              className={`rounded-3xl border-4 border-b-8 ${c.color} p-5 text-center shadow-md animate-float-slow hover:scale-[1.03] active:translate-y-1 active:border-b-4 transition-all cursor-pointer flex flex-col items-center gap-2`}
            >
              <span className="text-4xl">{c.icon}</span>
              <h3 className="text-xl font-bold text-slate-800">{c.title}</h3>
              <p className="text-xs font-bold text-slate-600">{c.desc}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Step 2: List of items in selected category (e.g. A, B, C... Z)
  if (!tpl) {
    return (
      <div className="w-full max-w-2xl mx-auto text-center">
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              playPop();
              setCatId(null);
            }}
            className="rounded-full bg-white border-2 border-sky-300 px-3.5 py-1.5 text-xs font-bold text-sky-700 flex items-center gap-1 hover:bg-sky-50 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kategori
          </button>
          <span className="text-sm font-bold text-slate-700">
            {category.icon} Jiplak {category.title}
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 max-h-[440px] overflow-y-auto modal-scroll overscroll-contain p-1">
          {category.items.map((t, idx) => {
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
                  setItemIdx(idx);
                }}
                className={`relative rounded-2xl border-3 border-b-6 p-2.5 text-center shadow-sm hover:scale-[1.03] active:translate-y-0.5 transition-all cursor-pointer flex flex-col items-center gap-1 ${
                  isLocked
                    ? 'border-slate-300 bg-slate-100/90 opacity-80'
                    : 'border-teal-300 bg-white/95'
                }`}
              >
                {isLocked && (
                  <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-amber-400 border-2 border-white text-amber-950 flex items-center justify-center shadow z-10">
                    <Lock className="w-3 h-3 stroke-[2.5]" />
                  </span>
                )}
                {t.imageUrl ? (
                  <img
                    src={t.imageUrl}
                    alt={t.idName}
                    className="w-18 h-18 rounded-lg bg-white border border-slate-200 object-contain"
                  />
                ) : (
                  <svg viewBox="0 0 300 260" className="w-18 h-16 rounded-lg bg-slate-50 border border-slate-200">
                    {renderDashedGuide(t, 7)}
                  </svg>
                )}
                <span className="text-xs font-bold text-slate-800">{t.text || t.idName}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    strokeHistoryRef.current = [...strokeHistoryRef.current.slice(-24), snapshot];
    setCanUndo(true);
    const { x, y } = getPos(e);
    ctx.strokeStyle = brushColor.hex;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || strokeHistoryRef.current.length === 0) return;
    playPop();
    const prev = strokeHistoryRef.current.pop();
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.putImageData(prev, 0, 0);
    setCanUndo(strokeHistoryRef.current.length > 0);
    setDoneDraw(false);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDraw = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
  };

  const handleFinish = () => {
    playDing();
    setDoneDraw(true);
    confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
    speak(`Pintar ${childName}!`, { lang: 'id-ID', rate: 1.0, pitch: 1.3 });
  };

  const handleNext = () => {
    playPop();
    const nextIdx = (itemIdx + 1) % category.items.length;
    if (!unlocked && nextIdx >= 2) {
      onLockedClick?.();
      return;
    }
    setItemIdx(nextIdx);
  };

  const handleSaveJpg = () => {
    const drawCanvas = canvasRef.current;
    if (!drawCanvas) return;
    playPop();
    const imgH = tpl.imageUrl ? 600 : 520;
    const out = document.createElement('canvas');
    out.width = 600;
    out.height = imgH + 60;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, out.width, out.height);

    const finalize = () => {
      ctx.drawImage(drawCanvas, 0, 0, 600, imgH);
      ctx.fillStyle = '#334155';
      ctx.font = 'bold 26px Fredoka, Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`✏️ ${tpl.en} by ${childName}`, 300, imgH + 36);
      const a = document.createElement('a');
      a.href = out.toDataURL('image/jpeg', 0.92);
      a.download = `trace-${tpl.id}-${childName.toLowerCase()}.jpg`;
      a.click();
    };

    if (tpl.imageUrl) {
      const bgImg = new Image();
      bgImg.crossOrigin = 'anonymous';
      bgImg.onload = () => {
        ctx.save();
        ctx.globalAlpha = 0.45;
        ctx.drawImage(bgImg, 0, 0, 600, imgH);
        ctx.restore();
        finalize();
      };
      bgImg.onerror = finalize;
      bgImg.src = tpl.imageUrl;
    } else {
      finalize();
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto text-center">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            playPop();
            setItemIdx(null);
          }}
          className="rounded-full bg-white border-2 border-sky-300 px-3.5 py-1.5 text-xs font-bold text-sky-700 flex items-center gap-1 hover:bg-sky-50 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Daftar {category.title}
        </button>
        <span className="text-sm font-bold text-slate-700">
          ✏️ {tpl.idName} ({itemIdx + 1}/{category.items.length})
        </span>
      </div>

      <div className="bg-white/95 rounded-3xl border-4 border-teal-300 border-b-8 p-4 sm:p-5 shadow-md">
        <div className="relative w-full max-w-[360px] mx-auto mb-4 rounded-2xl border-4 border-slate-200 bg-white shadow-inner overflow-hidden touch-none">
          {tpl.imageUrl ? (
            <img
              src={tpl.imageUrl}
              alt={tpl.idName}
              className="w-full aspect-square object-contain pointer-events-none select-none block"
            />
          ) : (
            <svg viewBox="0 0 300 260" className="w-full h-auto pointer-events-none select-none block">
              {renderDashedGuide(tpl, 6)}
            </svg>
          )}
          <canvas
            ref={canvasRef}
            width={600}
            height={tpl.imageUrl ? 600 : 520}
            onMouseDown={startDraw}
            onMouseMove={draw}
            onMouseUp={stopDraw}
            onMouseLeave={stopDraw}
            onTouchStart={startDraw}
            onTouchMove={draw}
            onTouchEnd={stopDraw}
            className="absolute inset-0 w-full h-full cursor-crosshair"
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
          {BRUSH_COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => {
                playPop();
                setBrushColor(c);
                speakSequence(
                  [
                    { text: c.name, lang: 'en-US', rate: 0.9, pitch: 1.22 },
                    { text: c.idName, lang: 'id-ID', rate: 0.95, pitch: 1.22 },
                  ],
                  150
                );
              }}
              style={{ backgroundColor: c.hex }}
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border-4 cursor-pointer transition-transform ${
                brushColor.hex === c.hex ? 'border-slate-800 scale-115' : 'border-white shadow-sm'
              }`}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
          {[6, 12, 20].map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => {
                playPop();
                setBrushSize(size);
              }}
              className={`rounded-full px-3 py-1 text-xs font-bold border-2 cursor-pointer ${
                brushSize === size
                  ? 'bg-teal-500 border-teal-700 text-white'
                  : 'bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              {size === 6 ? 'Tipis' : size === 12 ? 'Sedang' : 'Tebal'}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            disabled={!canUndo}
            onClick={handleUndo}
            className="rounded-full bg-amber-100 border-2 border-amber-300 px-4 py-2 text-xs font-bold text-amber-900 inline-flex items-center gap-1 hover:bg-amber-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Undo
          </button>
          <button
            type="button"
            onClick={() => {
              playPop();
              clearCanvas();
            }}
            className="rounded-full bg-slate-100 border-2 border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 inline-flex items-center gap-1 hover:bg-slate-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Ulang
          </button>
          <button
            type="button"
            onClick={handleSaveJpg}
            className="rounded-full bg-sky-400 border-4 border-sky-600 border-b-6 px-4 py-1.5 text-white font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Simpan JPG
          </button>
          <button
            type="button"
            onClick={handleFinish}
            className="rounded-full bg-emerald-400 border-4 border-emerald-600 border-b-6 px-5 py-1.5 text-white font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Selesai!
          </button>
          <button
            type="button"
            onClick={handleNext}
            className={`rounded-full border-4 border-b-6 px-5 py-1.5 font-bold text-xs inline-flex items-center gap-1 cursor-pointer ${
              doneDraw
                ? 'bg-amber-300 border-amber-500 text-amber-950 animate-bounce'
                : 'bg-amber-100 border-amber-300 text-amber-900 hover:bg-amber-200'
            }`}
          >
            Lanjut
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
