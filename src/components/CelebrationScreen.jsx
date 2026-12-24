import React from 'react';
import { Star, RotateCcw, Grid, ArrowRight } from 'lucide-react';
import Mascot from './Mascot';

export default function CelebrationScreen({
  starsEarned = 3,
  childName = 'Teman',
  moduleTitle,
  hasNextModule = false,
  onNextModule,
  onReplay,
  onChooseModule,
}) {
  return (
    <div className="w-full max-w-md mx-auto bg-white/95 rounded-3xl border-4 border-amber-400 border-b-8 p-7 text-center shadow-xl animate-pop-in">
      <div className="flex justify-center mb-2">
        <Mascot mood={starsEarned >= 3 ? 'celebrate' : 'proud'} size="xl" />
      </div>
      <h2 className="text-3xl font-bold text-slate-800">Hebat Sekali, {childName}!</h2>
      <p className="text-slate-600 font-semibold mt-1">
        Kamu menyelesaikan modul <span className="text-sky-600 font-bold">{moduleTitle}</span>!
      </p>

      <div className="flex items-center justify-center gap-3 my-6">
        {[1, 2, 3].map((idx) => (
          <Star
            key={idx}
            className={`w-14 h-14 transition-transform ${
              idx <= starsEarned
                ? 'text-amber-500 fill-amber-400 scale-110 drop-shadow'
                : 'text-slate-200 fill-slate-100'
            }`}
          />
        ))}
      </div>

      <div className="bg-amber-50 border-3 border-amber-200 rounded-2xl p-3 mb-6 text-amber-800 font-bold text-sm flex items-center justify-center gap-2">
        <img
          src="/assets/images/categories/trophy-gold.webp"
          alt="Piala"
          className="w-8 h-8 object-contain shrink-0"
        />
        <span>+{starsEarned} Bintang Emas &amp; Stiker Baru Tersimpan!</span>
      </div>

      <div className="flex flex-col gap-3">
        {hasNextModule && (
          <button
            type="button"
            onClick={onNextModule}
            className="w-full rounded-full bg-amber-400 border-4 border-amber-600 border-b-8 py-4 px-6 text-amber-950 font-bold text-xl flex items-center justify-center gap-2 animate-bounce active:translate-y-1 active:border-b-4 transition-all cursor-pointer shadow-md"
          >
            Lanjut Modul Berikutnya
            <ArrowRight className="w-6 h-6" />
          </button>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onReplay}
            className="flex-1 rounded-full bg-emerald-400 border-4 border-emerald-600 border-b-8 py-3.5 px-5 text-white font-bold text-lg flex items-center justify-center gap-2 animate-float-slow active:translate-y-1 active:border-b-4 transition-all cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            Main Lagi
          </button>
          <button
            type="button"
            onClick={onChooseModule}
            className="flex-1 rounded-full bg-sky-400 border-4 border-sky-600 border-b-8 py-3.5 px-5 text-white font-bold text-lg flex items-center justify-center gap-2 animate-float-slow active:translate-y-1 active:border-b-4 transition-all cursor-pointer"
            style={{ animationDelay: '0.3s' }}
          >
            <Grid className="w-5 h-5" />
            Pilih Modul Lain
          </button>
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-amber-200/70">
        <a
          href="https://www.instagram.com/appin.id"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-600 bg-pink-50 border border-pink-200 rounded-full px-4 py-1.5 hover:bg-pink-100 transition-colors"
        >
          📸 Yuk follow Instagram @appin.id untuk update modul terbaru!
        </a>
      </div>
    </div>
  );
}
