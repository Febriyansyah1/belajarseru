import React, { useState } from 'react';
import { Check, Play, ArrowLeft, Lock } from 'lucide-react';
import { isLicenseUnlocked } from '../utils/license';

const OFFSETS = [
  'translate-x-0',
  '-translate-x-10 sm:-translate-x-14',
  '-translate-x-14 sm:-translate-x-20',
  '-translate-x-8 sm:-translate-x-10',
  'translate-x-0',
  'translate-x-10 sm:translate-x-14',
  'translate-x-14 sm:translate-x-20',
  'translate-x-8 sm:translate-x-10',
];

const CARD_COLORS = [
  'from-sky-300 to-blue-400 border-blue-500',
  'from-amber-300 to-orange-400 border-orange-500',
  'from-emerald-300 to-teal-400 border-teal-500',
  'from-pink-300 to-rose-400 border-rose-500',
  'from-purple-300 to-indigo-400 border-indigo-500',
];

const CHUNK_SIZE = 12;

export default function LearningPath({ modules = [], completedModules = [], onSelectModule, onLockedClick }) {
  const [selectedSeri, setSelectedSeri] = useState(null);
  const unlocked = isLicenseUnlocked();

  // Group modules by level
  const rawLevels = Array.from(
    modules.reduce((acc, mod) => {
      const lvl = mod.level || 'Level 1 • Dasar';
      if (!acc.has(lvl)) acc.set(lvl, []);
      acc.get(lvl).push(mod);
      return acc;
    }, new Map())
  );

  // Find first uncompleted AND unlocked module to highlight as active
  const unlockedSet = new Set();
  rawLevels.forEach(([, levelMods]) => {
    levelMods.forEach((m, idx) => {
      if (!m.comingSoon && (unlocked || idx < 2)) {
        unlockedSet.add(m.id);
      }
    });
  });
  const firstUncompleted = modules.find(
    (m) => !m.comingSoon && unlockedSet.has(m.id) && !completedModules.includes(m.id)
  );
  const firstUncompletedId = firstUncompleted?.id || modules[0]?.id;

  // If a Seri is selected, show its 12-module winding path
  if (selectedSeri) {
    return (
      <div className="w-full max-w-xl mx-auto pb-10 animate-pop-in">
        <div className="flex items-center justify-between gap-3 mb-6 bg-white/90 border-3 border-sky-300 rounded-3xl p-3.5 shadow-xs">
          <button
            type="button"
            onClick={() => setSelectedSeri(null)}
            className="rounded-full bg-sky-100 border-2 border-sky-300 px-4 py-1.5 text-sm font-bold text-sky-700 flex items-center gap-1.5 hover:bg-sky-200 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Daftar Seri
          </button>
          <div className="text-right">
            <div className="text-base font-bold text-slate-800">{selectedSeri.seriLabel}</div>
            <div className="text-xs font-semibold text-slate-500">{selectedSeri.levelTitle}</div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-6 py-2">
          {selectedSeri.mods.map((mod, idx) => {
            const idxInLevel =
              typeof selectedSeri.startIdx === 'number'
                ? selectedSeri.startIdx + idx
                : ((selectedSeri.seriNum || 1) - 1) * CHUNK_SIZE + idx;
            const isCompleted = completedModules.includes(mod.id);
            const isActive = mod.id === firstUncompletedId;
            const isLocked = !mod.comingSoon && !unlocked && idxInLevel >= 2;
            const isDisabled = mod.comingSoon || isLocked;
            const offsetClass = OFFSETS[idx % OFFSETS.length];

            return (
              <div key={mod.id} className={`flex flex-col items-center ${offsetClass}`}>
                <div className="relative">
                  {isActive && !isDisabled && (
                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-amber-400 text-amber-950 text-xs font-bold px-3 py-1 rounded-full border-2 border-amber-600 shadow-sm whitespace-nowrap animate-bounce z-10">
                      👆 Mulai di sini!
                    </span>
                  )}

                  <button
                    type="button"
                    disabled={mod.comingSoon}
                    onClick={() => {
                      if (mod.comingSoon) return;
                      if (isLocked) {
                        if (onLockedClick) onLockedClick(mod);
                        return;
                      }
                      onSelectModule(mod);
                    }}
                    className={`w-22 h-22 sm:w-24 sm:h-24 rounded-full border-4 border-b-8 flex flex-col items-center justify-center shadow-lg transition-all relative ${
                      mod.comingSoon
                        ? 'bg-slate-200 border-slate-400 opacity-70 cursor-not-allowed'
                        : isLocked
                        ? 'bg-slate-200 border-slate-400 opacity-85 animate-float-slow hover:scale-105 cursor-pointer'
                        : isCompleted
                        ? 'bg-amber-300 border-amber-500 animate-float-slow hover:scale-105 active:translate-y-1 active:border-b-4 cursor-pointer'
                        : isActive
                        ? 'bg-emerald-400 border-emerald-600 ring-8 ring-emerald-200/70 animate-float-slow hover:scale-105 active:translate-y-1 active:border-b-4 cursor-pointer'
                        : 'bg-sky-300 border-sky-500 animate-float-slow hover:scale-105 active:translate-y-1 active:border-b-4 cursor-pointer'
                    }`}
                    style={!mod.comingSoon ? { animationDelay: `${(idx % 4) * 0.35}s` } : undefined}
                  >
                    {mod.icon.startsWith('/') ? (
                      <img src={mod.icon} alt={mod.title} className="w-12 h-12 object-contain" />
                    ) : (
                      <span className="text-4xl">{mod.icon}</span>
                    )}

                    {isLocked && !mod.comingSoon && (
                      <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-amber-400 border-2 border-white text-amber-950 flex items-center justify-center shadow">
                        <Lock className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                    )}
                    {isCompleted && !isLocked && (
                      <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-emerald-500 border-2 border-white text-white flex items-center justify-center shadow">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </span>
                    )}
                    {!isCompleted && isActive && (
                      <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-white border-2 border-emerald-500 text-emerald-600 flex items-center justify-center shadow">
                        <Play className="w-3.5 h-3.5 fill-emerald-600" />
                      </span>
                    )}
                  </button>
                </div>

                <div className="mt-2 text-center">
                  <div className="text-sm sm:text-base font-bold text-slate-800 leading-tight">
                    {mod.title}
                  </div>
                  <div className="text-xs font-semibold text-slate-500">{mod.subtitle}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Visual-first Grid of Seri Cards (2 cols on mobile, 3-4 cols on tablet/desktop)
  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 pb-8">
      {rawLevels.map(([levelTitle, levelMods], lvlIdx) => {
        const chunks = [];
        const useExplicitSeries =
          (levelMods[0]?.category === 'coding' ||
            levelMods[0]?.category === 'math' ||
            levelMods[0]?.category === 'worksheet') &&
          levelMods.every((m) => Boolean(m.series));

        if (useExplicitSeries) {
          const bySeri = new Map();
          levelMods.forEach((m, modIdx) => {
            if (!bySeri.has(m.series)) {
              bySeri.set(m.series, { startIdx: modIdx, mods: [] });
            }
            bySeri.get(m.series).mods.push(m);
          });
          let sNum = 1;
          bySeri.forEach((val, key) => {
            chunks.push({
              seriNum: sNum,
              seriLabel: key,
              startIdx: val.startIdx,
              mods: val.mods,
            });
            sNum += 1;
          });
        } else {
          for (let i = 0; i < levelMods.length; i += CHUNK_SIZE) {
            chunks.push({
              seriNum: Math.floor(i / CHUNK_SIZE) + 1,
              seriLabel: `Seri ${Math.floor(i / CHUNK_SIZE) + 1}`,
              startIdx: i,
              mods: levelMods.slice(i, i + CHUNK_SIZE),
            });
          }
        }

        return (
          <div key={levelTitle} className="space-y-3">
            <div className="inline-block bg-white/95 border-3 border-sky-300 rounded-full px-5 py-1.5 text-sm sm:text-base font-bold text-sky-800 shadow-xs">
              🌟 {levelTitle}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {chunks.map((chunk, cIdx) => {
                const doneCount = chunk.mods.filter((m) => completedModules.includes(m.id)).length;
                const repMod = chunk.mods[0];
                const colorClass = CARD_COLORS[(lvlIdx + cIdx) % CARD_COLORS.length];
                const isActiveSeri = chunk.mods.some((m) => m.id === firstUncompletedId);
                const isSeriLocked = !unlocked && chunk.seriNum > 1;

                return (
                  <button
                    key={`${levelTitle}-seri-${chunk.seriNum}`}
                    type="button"
                    onClick={() => {
                      if (isSeriLocked) {
                        onLockedClick?.(chunk.mods[0]);
                        return;
                      }
                      setSelectedSeri({
                        levelTitle,
                        seriNum: chunk.seriNum,
                        startIdx: chunk.startIdx,
                        seriLabel: chunk.seriLabel || `Seri ${chunk.seriNum}`,
                        mods: chunk.mods,
                      });
                    }}
                    className={`relative rounded-3xl border-4 border-b-8 bg-gradient-to-br ${colorClass} p-4 flex flex-col items-center justify-center gap-2 shadow-md animate-float-slow hover:scale-[1.03] active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
                      isActiveSeri ? 'ring-4 ring-amber-300' : ''
                    } ${isSeriLocked ? 'opacity-85' : ''}`}
                    style={{ animationDelay: `${(cIdx % 4) * 0.35}s` }}
                  >
                    {isSeriLocked && (
                      <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-amber-400 border-2 border-white text-amber-950 flex items-center justify-center shadow">
                        <Lock className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                    )}
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/90 border-2 border-white flex items-center justify-center shadow-inner">
                      {repMod?.icon?.startsWith('/') ? (
                        <img
                          src={repMod.icon}
                          alt={`Seri ${chunk.seriNum}`}
                          className="w-12 h-12 sm:w-14 sm:h-14 object-contain"
                        />
                      ) : (
                        <span className="text-4xl sm:text-5xl">{repMod?.icon || '🌟'}</span>
                      )}
                    </div>

                    <div className="text-xl sm:text-2xl font-bold text-white drop-shadow-xs leading-none">
                      Seri {chunk.seriNum}
                    </div>

                    <span className="bg-white/90 text-slate-800 text-xs font-bold px-3 py-0.5 rounded-full">
                      {doneCount}/{chunk.mods.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
