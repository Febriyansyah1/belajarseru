import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, Lightbulb } from 'lucide-react';
import { playPop, playDing, playBoing, playBlockSnap, playSparkle } from '../../utils/sfx';
import { speak, stopSpeech } from '../../utils/speech';
import VisualGlyph from './VisualGlyph';

const OPTION_COLORS = [
  'bg-amber-100 border-amber-400',
  'bg-sky-100 border-sky-400',
  'bg-pink-100 border-pink-400',
  'bg-emerald-100 border-emerald-400',
];

function TokenTile({ token, size = 'md', pulse = false }) {
  const boxSize =
    size === 'lg'
      ? 'min-w-[72px] sm:min-w-[88px] min-h-[72px] sm:min-h-[88px] px-2.5 py-2'
      : 'min-w-[56px] sm:min-w-[68px] min-h-[56px] sm:min-h-[68px] px-2 py-1.5';

  return (
    <div
      className={`${boxSize} rounded-2xl border-3 ${
        token?.bg || 'bg-white border-sky-300'
      } flex flex-col items-center justify-center shadow-sm shrink-0 overflow-hidden ${
        pulse ? 'animate-glow-pulse' : 'animate-float-slow'
      }`}
    >
      <VisualGlyph
        image={token?.image}
        emoji={token?.emoji || (typeof token === 'string' ? token : '')}
        alt={token?.label || ''}
        size={size === 'lg' ? 'lg' : 'sm'}
      />
      {token?.sub && (
        <span className="text-[11px] font-extrabold text-slate-700 leading-none mt-1 whitespace-nowrap">
          {token.sub}
        </span>
      )}
    </div>
  );
}

export default function CodingLogicGame({
  challenges = [],
  levelNum = 1,
  childName = 'Teman',
  onComplete,
}) {
  const [idx, setIdx] = useState(0);
  const [shakeId, setShakeId] = useState(null);
  const [solved, setSolved] = useState(false);
  const [seqPicked, setSeqPicked] = useState([]);
  const [showHint, setShowHint] = useState(false);

  const current = challenges[idx] || null;
  const isToddler = levelNum === 1;

  const speakPrompt = useCallback(() => {
    if (!current) return;
    playSparkle();
    speak(current.voicePrompt || current.question || 'Ayo pilih gambar yang tepat!', {
      lang: 'id-ID',
      rate: 0.95,
      pitch: 1.24,
    });
  }, [current]);

  useEffect(() => {
    if (!current) return undefined;
    setSolved(false);
    setShakeId(null);
    setSeqPicked([]);
    setShowHint(false);
    speakPrompt();

    const hintTimer = setTimeout(() => setShowHint(true), isToddler ? 4200 : 6500);
    return () => {
      clearTimeout(hintTimer);
      stopSpeech();
    };
  }, [current, speakPrompt, isToddler]);

  const advanceNext = useCallback(() => {
    setTimeout(() => {
      if (idx + 1 < challenges.length) {
        setIdx((i) => i + 1);
      } else if (onComplete) {
        onComplete();
      }
    }, 750);
  }, [idx, challenges.length, onComplete]);

  const handlePickOption = (opt) => {
    if (solved || !current) return;
    if (opt.id === current.correctId) {
      setSolved(true);
      playDing();
      confetti({ particleCount: 50, spread: 65, origin: { y: 0.65 } });
      speak(current.praiseVoice || `Pintar sekali ${childName}!`, {
        lang: 'id-ID',
        rate: 1.0,
        pitch: 1.3,
      });
      advanceNext();
    } else {
      setShakeId(opt.id);
      playBoing();
      setShowHint(true);
      setTimeout(() => setShakeId(null), 460);
    }
  };

  const handlePickSequence = (stepOpt) => {
    if (solved || !current || seqPicked.some((s) => s.id === stepOpt.id)) return;
    const expectedId = current.expectedOrder?.[seqPicked.length];
    if (stepOpt.id !== expectedId) {
      setShakeId(stepOpt.id);
      playBoing();
      setShowHint(true);
      setTimeout(() => setShakeId(null), 460);
      return;
    }

    playBlockSnap();
    const next = [...seqPicked, stepOpt];
    setSeqPicked(next);

    if (next.length === current.expectedOrder.length) {
      setSolved(true);
      playDing();
      confetti({ particleCount: 55, spread: 70, origin: { y: 0.65 } });
      speak(current.praiseVoice || `Urutan kodenya tepat sekali ${childName}!`, {
        lang: 'id-ID',
        rate: 1.0,
        pitch: 1.3,
      });
      advanceNext();
    }
  };

  if (!current) return null;

  return (
    <div className="w-full max-w-2xl mx-auto text-center">
      {/* Top Banner */}
      <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={speakPrompt}
          className="inline-flex items-center gap-2 bg-white/95 border-3 border-purple-400 rounded-2xl sm:rounded-full px-4 py-2 text-sm sm:text-base font-bold text-slate-800 shadow-sm hover:scale-[1.02] transition-transform cursor-pointer text-left sm:text-center max-w-full"
        >
          <Volume2 className="w-4 h-4 text-purple-600 animate-pulse shrink-0" />
          <span>{current.question}</span>
        </button>
        <span className="bg-purple-100 border-2 border-purple-300 rounded-full px-3 py-1 text-xs font-bold text-purple-700">
          {idx + 1}/{challenges.length}
        </span>
        {!showHint && (
          <button
            type="button"
            onClick={() => {
              playPop();
              setShowHint(true);
            }}
            className="bg-amber-100 border-2 border-amber-300 rounded-full px-3 py-1 text-xs font-bold text-amber-800 flex items-center gap-1 cursor-pointer hover:bg-amber-200"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            Bantuan
          </button>
        )}
      </div>

      {/* Puzzle Visual Stage */}
      <div className="bg-white/95 rounded-3xl border-4 border-purple-300 border-b-8 p-4 sm:p-6 shadow-lg mb-5">
        {current.type === 'bug' ? (
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {current.hero && (
              <>
                <TokenTile token={current.hero} size={isToddler ? 'lg' : 'md'} />
                <span className="text-lg sm:text-2xl font-extrabold text-slate-400">➔</span>
              </>
            )}

            {(current.beforeSteps || []).map((tok, tIdx) => (
              <React.Fragment key={tIdx}>
                <TokenTile token={tok} size={isToddler ? 'lg' : 'md'} />
                <span className="text-lg sm:text-2xl font-extrabold text-slate-400">➔</span>
              </React.Fragment>
            ))}

            {/* Bug slot being replaced in-place */}
            <div
              className={`${
                isToddler
                  ? 'min-w-[82px] sm:min-w-[96px] min-h-[82px] sm:min-h-[96px]'
                  : 'min-w-[70px] sm:min-w-[84px] min-h-[70px] sm:min-h-[84px]'
              } px-2.5 py-1.5 rounded-2xl border-4 flex flex-col items-center justify-center overflow-hidden transition-all ${
                solved
                  ? 'bg-emerald-100 border-emerald-500 border-solid animate-pop-in'
                  : 'bg-rose-50 border-rose-400 border-dashed animate-glow-pulse'
              }`}
            >
              {solved ? (
                (() => {
                  const ans = current.options.find((o) => o.id === current.correctId);
                  return (
                    <>
                      <VisualGlyph
                        image={ans?.image}
                        emoji={ans?.emoji}
                        alt={ans?.label || ''}
                        size={isToddler ? 'lg' : 'md'}
                      />
                      <span className="text-[11px] font-extrabold text-emerald-700 leading-none mt-1">
                        BENAR!
                      </span>
                    </>
                  );
                })()
              ) : (
                <>
                  <span className="text-2xl sm:text-3xl leading-none animate-bounce">❓</span>
                  <span className="text-[10px] sm:text-[11px] font-extrabold text-rose-600 leading-none mt-1 whitespace-nowrap">
                    {current.bugLabel || '🐛 SALAH'}
                  </span>
                </>
              )}
            </div>

            {current.goal && (
              <>
                <span className="text-lg sm:text-2xl font-extrabold text-emerald-500 animate-pulse">
                  ➔
                </span>
                <TokenTile token={current.goal} size={isToddler ? 'lg' : 'md'} pulse={solved} />
              </>
            )}
          </div>
        ) : current.type === 'sequence' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              {current.hero && (
                <>
                  <TokenTile token={current.hero} size="md" />
                  <span className="text-lg sm:text-xl font-bold text-slate-400">➔</span>
                </>
              )}
              {current.expectedOrder.map((expId, slotIdx) => {
                const filled = seqPicked[slotIdx];
                const isNextSlot = slotIdx === seqPicked.length;
                return (
                  <div key={`${expId}-${slotIdx}`} className="flex items-center gap-1.5 sm:gap-2">
                    <div
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-4 border-dashed flex flex-col items-center justify-center p-1 overflow-hidden transition-all ${
                        filled
                          ? 'bg-emerald-100 border-emerald-500 border-solid animate-pop-in'
                          : isNextSlot
                          ? 'bg-amber-50 border-amber-400 animate-pulse'
                          : 'bg-slate-50 border-slate-300'
                      }`}
                    >
                      {filled ? (
                        <>
                          <VisualGlyph emoji={filled.emoji} size="sm" />
                          {filled.label && !isToddler && (
                            <span className="text-[10px] font-bold text-slate-700 leading-none mt-0.5 truncate max-w-full">
                              {filled.label}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-lg font-extrabold text-amber-500">
                          {slotIdx + 1}
                        </span>
                      )}
                    </div>
                    {slotIdx < current.expectedOrder.length - 1 && (
                      <span className="text-lg sm:text-xl font-bold text-slate-400">➔</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {(current.sequence || []).map((tok, tIdx) => (
              <React.Fragment key={tIdx}>
                <TokenTile token={tok} size={isToddler ? 'lg' : 'md'} />
                {current.type === 'cause' && tIdx === (current.sequence || []).length - 1 && (
                  <span className="text-xl sm:text-3xl font-extrabold text-purple-500 animate-pulse">
                    ➔
                  </span>
                )}
              </React.Fragment>
            ))}

            <div
              className={`${
                isToddler
                  ? 'min-w-[76px] sm:min-w-[92px] min-h-[76px] sm:min-h-[92px]'
                  : 'min-w-[64px] sm:min-w-[80px] min-h-[64px] sm:min-h-[80px]'
              } px-2 rounded-2xl border-4 border-dashed flex items-center justify-center overflow-hidden transition-all ${
                solved
                  ? 'bg-emerald-100 border-emerald-500 border-solid animate-pop-in'
                  : 'bg-amber-50 border-amber-400 animate-glow-pulse'
              }`}
            >
              {solved ? (
                (() => {
                  const ans = current.options.find((o) => o.id === current.correctId);
                  return (
                    <VisualGlyph
                      image={ans?.image}
                      emoji={ans?.emoji}
                      alt={ans?.label || ''}
                      size={isToddler ? 'lg' : 'md'}
                    />
                  );
                })()
              ) : (
                <span className="text-3xl sm:text-4xl font-extrabold text-amber-500 animate-bounce">
                  ?
                </span>
              )}
            </div>
          </div>
        )}

        {current.visualNote && (
          <div className="mt-3 inline-block bg-purple-50 border-2 border-purple-200 rounded-2xl sm:rounded-full px-4 py-1 text-xs sm:text-sm font-bold text-purple-800">
            {current.visualNote}
          </div>
        )}
      </div>

      {/* Answer Options */}
      {current.type === 'sequence' ? (
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          {current.steps.map((step, sIdx) => {
            const picked = seqPicked.some((p) => p.id === step.id);
            const isShaking = shakeId === step.id;
            const isExpectedNext =
              showHint && !picked && current.expectedOrder?.[seqPicked.length] === step.id;
            const colorClass = OPTION_COLORS[sIdx % OPTION_COLORS.length];

            return (
              <button
                key={step.id}
                type="button"
                disabled={picked || solved}
                onClick={() => handlePickSequence(step)}
                className={`relative min-w-0 rounded-3xl border-4 border-b-8 ${
                  picked ? 'bg-slate-100 border-slate-300 opacity-40' : colorClass
                } p-2.5 sm:p-4 flex flex-col items-center justify-center gap-1.5 shadow-md active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
                  isShaking
                    ? 'animate-shake ring-4 ring-rose-400'
                    : isExpectedNext
                    ? 'animate-glow-pulse ring-4 ring-amber-400'
                    : !picked
                    ? 'animate-float-slow hover:scale-105'
                    : ''
                }`}
                style={!picked ? { animationDelay: `${sIdx * 0.2}s` } : undefined}
              >
                {isExpectedNext && (
                  <span className="absolute top-1 right-1.5 text-xl sm:text-2xl animate-tap-finger pointer-events-none z-10">
                    👆
                  </span>
                )}
                <div className="w-full min-h-[52px] sm:min-h-[64px] flex items-center justify-center overflow-hidden">
                  <VisualGlyph emoji={step.emoji} size="md" />
                </div>
                {step.label && (
                  <span className="text-[11px] sm:text-sm font-bold text-slate-800 leading-tight text-center break-words max-w-full">
                    {step.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          {current.options.map((opt, oIdx) => {
            const isShaking = shakeId === opt.id;
            const isCorrectSolved = solved && opt.id === current.correctId;
            const isHintTarget = showHint && !solved && opt.id === current.correctId;
            const colorClass = OPTION_COLORS[oIdx % OPTION_COLORS.length];
            const isLastOdd = current.options.length === 3 && oIdx === 2;

            return (
              <button
                key={opt.id}
                type="button"
                disabled={solved}
                onClick={() => handlePickOption(opt)}
                className={`relative min-w-0 rounded-3xl border-4 border-b-8 ${colorClass} ${
                  isLastOdd ? 'col-span-2 sm:col-span-1' : ''
                } p-3.5 sm:p-5 flex flex-col items-center justify-center gap-2 shadow-md active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
                  isShaking
                    ? 'animate-shake ring-4 ring-rose-400'
                    : isCorrectSolved
                    ? 'scale-105 ring-4 ring-emerald-400'
                    : isHintTarget
                    ? 'animate-glow-pulse ring-4 ring-amber-400'
                    : 'animate-float-slow hover:scale-[1.04]'
                }`}
                style={{ animationDelay: `${oIdx * 0.22}s` }}
              >
                {isHintTarget && (
                  <span className="absolute top-1.5 right-2 text-xl sm:text-2xl animate-tap-finger pointer-events-none z-10">
                    👆
                  </span>
                )}
                <div className="w-full min-h-[76px] sm:min-h-[88px] rounded-2xl bg-white/95 flex items-center justify-center shadow-inner p-2 overflow-hidden">
                  <VisualGlyph
                    image={opt.image}
                    emoji={opt.emoji}
                    alt={opt.label || ''}
                    size="lg"
                  />
                </div>
                {(!isToddler || opt.showLabel) && opt.label && (
                  <span className="text-sm sm:text-base font-bold text-slate-800 leading-tight text-center">
                    {opt.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
