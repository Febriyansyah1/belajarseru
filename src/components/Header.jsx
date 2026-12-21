import React from 'react';
import { Volume2, Maximize2, Minimize2, Star, Home, UserCheck, Music, ArrowLeft, Crown, Shield } from 'lucide-react';

export default function Header({
  stars = 0,
  progressPercent = 0,
  showProgress = false,
  showHome = false,
  onHome,
  showBack = false,
  onBack,
  onOpenPromo,
  promoLabel = 'Langganan',
  onOpenAdmin,
  onRepeatAudio,
  showAudioBtn = false,
  isBgmMuted = false,
  onToggleBgm,
  isFullscreen = false,
  onToggleFullscreen,
  onOpenParent,
}) {
  return (
    <header className="w-full max-w-4xl mx-auto px-3 pt-3 pb-2 flex items-center justify-between gap-2 z-20">
      <div className="flex items-center gap-2">
        {showBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali"
            className="h-11 rounded-full bg-white border-4 border-rose-400 border-b-8 px-3 flex items-center justify-center gap-1 text-rose-600 font-bold text-xs sm:text-sm active:translate-y-1 active:border-b-4 transition-all shadow-sm cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 stroke-[3]" />
            <span className="hidden sm:inline">Kembali</span>
          </button>
        )}

        {showHome ? (
          <button
            type="button"
            onClick={onHome}
            aria-label="Kembali ke beranda"
            className="w-12 h-12 rounded-full bg-white border-4 border-sky-400 border-b-8 flex items-center justify-center text-sky-600 active:translate-y-1 active:border-b-4 transition-all shadow-sm cursor-pointer"
          >
            <Home className="w-6 h-6" />
          </button>
        ) : (
          <img
            src="/assets/images/logo-appin.webp"
            alt="Appin.id"
            className="w-11 h-11 object-contain drop-shadow-xs shrink-0"
          />
        )}

        <div className="flex items-center gap-1.5 bg-amber-100 border-4 border-amber-400 border-b-8 rounded-full px-3.5 py-1.5 shadow-sm">
          <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
          <span className="font-bold text-amber-800 text-lg leading-none">{stars}</span>
        </div>
      </div>

      {showProgress ? (
        <div className="flex-1 max-w-xs mx-2">
          <div className="h-5 bg-white/90 rounded-full border-3 border-sky-300 overflow-hidden p-0.5 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-sky-400 transition-all duration-500"
              style={{ width: `${Math.max(8, Math.min(100, progressPercent))}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="flex-1" />
      )}

      <div className="flex items-center gap-2">
        {showAudioBtn && (
          <button
            type="button"
            onClick={onRepeatAudio}
            aria-label="Ulangi suara"
            className="w-12 h-12 rounded-full bg-emerald-400 border-4 border-emerald-600 border-b-8 flex items-center justify-center text-white active:translate-y-1 active:border-b-4 transition-all shadow-sm cursor-pointer"
          >
            <Volume2 className="w-6 h-6" />
          </button>
        )}

        {onOpenAdmin && (
          <button
            type="button"
            onClick={onOpenAdmin}
            aria-label="Panel Admin"
            className="h-11 rounded-full bg-indigo-500 border-4 border-indigo-700 border-b-8 px-3 flex items-center justify-center gap-1 text-white font-bold text-xs sm:text-sm active:translate-y-1 active:border-b-4 transition-all shadow-md cursor-pointer"
          >
            <Shield className="w-4 h-4" />
            <span className="hidden sm:inline">Admin</span>
          </button>
        )}

        {onOpenPromo && (
          <button
            type="button"
            onClick={onOpenPromo}
            aria-label="Langganan Promo"
            className="h-11 rounded-full bg-gradient-to-r from-amber-300 to-rose-400 border-4 border-rose-500 border-b-8 px-3 flex items-center justify-center gap-1 text-white font-bold text-xs sm:text-sm animate-wiggle active:translate-y-1 active:border-b-4 transition-all shadow-md cursor-pointer"
          >
            <Crown className="w-4 h-4 fill-amber-100" />
            <span className="hidden sm:inline">{promoLabel}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleBgm}
          aria-label={isBgmMuted ? 'Nyalakan musik' : 'Matikan musik'}
          title={isBgmMuted ? 'Nyalakan musik' : 'Matikan musik'}
          className={`w-11 h-11 rounded-full border-4 border-b-8 flex items-center justify-center active:translate-y-1 active:border-b-4 transition-all shadow-sm cursor-pointer ${
            isBgmMuted
              ? 'bg-slate-200 border-slate-400 text-slate-500'
              : 'bg-amber-300 border-amber-500 text-amber-900'
          }`}
        >
          <Music className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label="Layar penuh"
          className="w-11 h-11 rounded-full bg-white border-4 border-indigo-300 border-b-8 flex items-center justify-center text-indigo-600 active:translate-y-1 active:border-b-4 transition-all shadow-sm cursor-pointer"
        >
          {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
        </button>

        <button
          type="button"
          onClick={onOpenParent}
          aria-label="Laporan Orang Tua"
          title="Orang Tua"
          className="w-11 h-11 rounded-full bg-white border-4 border-rose-300 border-b-8 flex items-center justify-center text-rose-500 active:translate-y-1 active:border-b-4 transition-all shadow-sm cursor-pointer"
        >
          <UserCheck className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
