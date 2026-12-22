import React from 'react';
import { Lightbulb, Pause, Play, Clock, EyeOff } from 'lucide-react';
import { playPop } from '../../utils/sfx';

export default function HintTimerBar({
  showHint,
  secondsLeft,
  isPaused,
  isSolved,
  onTogglePause,
  onTriggerHint,
  onHideHint,
}) {
  if (isSolved) return null;

  if (showHint) {
    return (
      <button
        type="button"
        onClick={() => {
          playPop();
          onHideHint?.();
        }}
        className="inline-flex items-center gap-1.5 bg-amber-300 hover:bg-amber-400 border-2 border-amber-500 rounded-full px-3 py-1 text-xs font-extrabold text-amber-950 cursor-pointer transition-all shadow-sm"
        title="Klik untuk menonaktifkan petunjuk dan mengulang hitung mundur"
      >
        <Lightbulb className="w-3.5 h-3.5 animate-pulse" />
        <span>Petunjuk Aktif</span>
        <span className="inline-flex items-center gap-0.5 bg-white/80 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold text-amber-900">
          <EyeOff className="w-2.5 h-2.5" />
          Matikan
        </span>
      </button>
    );
  }

  return (
    <div className="inline-flex flex-wrap items-center justify-center gap-1.5">
      <span
        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold border-2 ${
          isPaused
            ? 'bg-slate-100 border-slate-300 text-slate-700'
            : 'bg-amber-50 border-amber-300 text-amber-800'
        }`}
      >
        <Clock className="w-3.5 h-3.5" />
        {isPaused ? `Dijeda (${secondsLeft}d)` : `Petunjuk ${secondsLeft}d`}
      </span>

      <button
        type="button"
        onClick={() => {
          playPop();
          onTogglePause?.();
        }}
        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold border-2 cursor-pointer transition-all ${
          isPaused
            ? 'bg-emerald-400 border-emerald-600 text-white'
            : 'bg-sky-100 border-sky-300 text-sky-800 hover:bg-sky-200'
        }`}
      >
        {isPaused ? <Play className="w-3 h-3 fill-white" /> : <Pause className="w-3 h-3" />}
        {isPaused ? 'Lanjut' : 'Jeda'}
      </button>

      <button
        type="button"
        onClick={() => {
          playPop();
          onTriggerHint?.();
        }}
        className="inline-flex items-center gap-1 bg-amber-100 border-2 border-amber-300 rounded-full px-2.5 py-1 text-xs font-bold text-amber-900 hover:bg-amber-200 cursor-pointer"
        title="Tampilkan petunjuk sekarang"
      >
        <Lightbulb className="w-3.5 h-3.5" />
        Lihat
      </button>
    </div>
  );
}
