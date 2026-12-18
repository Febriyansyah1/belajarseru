import React from 'react';
import { Lock, Sparkles } from 'lucide-react';
import { FREE_TRIAL_ALL_UNLOCKED } from '../config';

export default function ModuleCard({ module, onSelect }) {
  const isLocked = module.isPremium && !FREE_TRIAL_ALL_UNLOCKED;
  const isDisabled = module.comingSoon || isLocked;

  return (
    <button
      type="button"
      onClick={() => !isDisabled && onSelect(module)}
      disabled={isDisabled}
      className={`relative w-full text-left rounded-3xl border-4 ${module.borderColor} border-b-8 bg-gradient-to-br ${module.color} p-4 sm:p-5 shadow-md transition-all flex flex-col justify-between ${
        isDisabled
          ? 'opacity-75 cursor-not-allowed'
          : 'animate-float-slow active:translate-y-1 active:border-b-4 hover:scale-[1.03] cursor-pointer ring-4 ring-white/70'
      }`}
    >
      <div className="flex items-center justify-end gap-1.5 mb-2 min-h-[26px]">
        {!isDisabled && (
          <span className="bg-emerald-400 text-white text-xs font-bold px-2.5 py-0.5 rounded-full border-2 border-emerald-600 shadow-xs animate-bounce">
            👆 Ketuk!
          </span>
        )}

        {module.comingSoon && (
          <span className="bg-white/90 text-slate-700 text-xs font-bold px-2.5 py-0.5 rounded-full border-2 border-slate-300">
            Segera Hadir
          </span>
        )}

        {!module.comingSoon && module.isPremium && FREE_TRIAL_ALL_UNLOCKED && (
          <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2.5 py-0.5 rounded-full border-2 border-amber-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Gratis
          </span>
        )}

        {isLocked && (
          <span className="bg-slate-800/80 text-white text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
            <Lock className="w-3 h-3" /> Premium
          </span>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-white/90 border-3 border-white flex items-center justify-center shrink-0 shadow-inner">
          {module.icon.startsWith('/') ? (
            <img src={module.icon} alt={module.title} className="w-12 h-12 sm:w-14 sm:h-14 object-contain" />
          ) : (
            <span className="text-4xl sm:text-5xl">{module.icon}</span>
          )}
        </div>

        <div className="min-w-0">
          <h3 className="text-xl sm:text-2xl font-bold text-slate-800 leading-tight">{module.title}</h3>
          <p className="text-xs sm:text-sm font-bold text-slate-700/80 uppercase tracking-wide">{module.subtitle}</p>
          <p className="text-xs sm:text-sm text-slate-800/90 mt-1 leading-snug">{module.description}</p>
        </div>
      </div>
    </button>
  );
}
