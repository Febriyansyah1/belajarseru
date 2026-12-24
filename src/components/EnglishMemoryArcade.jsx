import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Shuffle, Sparkles, Trophy, ArrowLeft, Volume2, Lock } from 'lucide-react';
import { playPop, playDing, playBoing } from '../utils/sfx';
import { speak } from '../utils/speech';
import { isLicenseUnlocked } from '../utils/license';
import ColoringGame from './ColoringGame';
import BuildCharacterGame from './BuildCharacterGame';
import TraceDrawGame from './TraceDrawGame';

const GAMES = [
  { id: 'memory', title: 'Memori Kartu', icon: '🃏', image: '/assets/images/games/game-memory.webp', desc: 'Cocokkan kartu kembar!', color: 'border-indigo-400 bg-indigo-50' },
  { id: 'catch', title: 'Tangkap Gambar', icon: '🎯', image: '/assets/images/games/game-catch.webp', desc: 'Pilih gambar sesuai kata!', color: 'border-emerald-400 bg-emerald-50' },
  { id: 'shadow', title: 'Tebak Siluet', icon: '👤', image: '/assets/images/games/game-shadow.webp', desc: 'Tebak gambar dari bayangannya!', color: 'border-amber-400 bg-amber-50' },
  { id: 'scramble', title: 'Susun Huruf', icon: '🔤', image: '/assets/images/games/game-scramble.webp', desc: 'Susun huruf jadi kata!', color: 'border-rose-400 bg-rose-50' },
  { id: 'quiz', title: 'Kuis Suara', icon: '⚡', image: '/assets/images/games/game-quiz.webp', desc: 'Dengar & pilih yang tepat!', color: 'border-sky-400 bg-sky-50' },
  { id: 'coloring', title: 'Mewarnai Gambar', icon: '🎨', image: '/assets/images/games/game-coloring.webp', desc: 'Klik palet & warnai gambar!', color: 'border-pink-400 bg-pink-50' },
  { id: 'character', title: 'Rakit Karakter', icon: '👾', image: '/assets/images/games/game-character.webp', desc: 'Dandan & rakit monster lucu!', color: 'border-purple-400 bg-purple-50' },
  { id: 'trace', title: 'Jiplak & Gambar', icon: '✏️', image: '/assets/images/games/game-trace.webp', desc: 'Coret ikuti garis putus-putus!', color: 'border-teal-400 bg-teal-50' },
];

const TIERS = [
  { id: 'dasar', label: '🌱 Dasar', pairs: 3, levelMatch: 'Level 1' },
  { id: 'pemula', label: '🚀 Pemula', pairs: 4, levelMatch: 'Level 2' },
  { id: 'menengah', label: '🏆 Menengah', pairs: 6, levelMatch: 'Level 3' },
];

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function EnglishMemoryArcade({ modules = [], childName = 'Teman', onLockedClick }) {
  const [selectedGame, setSelectedGame] = useState(null);
  const [tierId, setTierId] = useState('dasar');
  const [round, setRound] = useState(1);
  const [themeTitle, setThemeTitle] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const unlocked = isLicenseUnlocked();

  // Memory state
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [locked, setLocked] = useState(false);
  const [previewing, setPreviewing] = useState(true);
  const [roundDone, setRoundDone] = useState(false);

  // Quiz / Catch / Shadow state
  const [qIndex, setQIndex] = useState(0);
  const [options, setOptions] = useState([]);
  const [shakeId, setShakeId] = useState(null);

  // Scramble state
  const [letters, setLetters] = useState([]);
  const [pickedLetters, setPickedLetters] = useState([]);

  const tier = TIERS.find((t) => t.id === tierId) || TIERS[0];

  const loadRandomRound = useCallback(async () => {
    if (!selectedGame) return;
    setLoading(true);
    setRoundDone(false);
    setFlipped([]);
    setMatched([]);
    setQIndex(0);
    setPickedLetters([]);

    const englishMods = modules.filter(
      (m) => m.category === 'english' && !m.comingSoon && m.level?.includes(tier.levelMatch)
    );
    const pool = englishMods.length > 0 ? englishMods : modules.filter((m) => m.category === 'english');
    if (pool.length === 0) {
      setLoading(false);
      return;
    }

    const chosen = !unlocked
      ? pool[(round - 1) % Math.min(2, pool.length)]
      : pool[Math.floor(Math.random() * pool.length)];
    try {
      const res = await fetch(chosen.dataUrl);
      const data = await res.json();
      const validItems = shuffle((data.items || []).filter((it) => it.image && it.en));
      setThemeTitle(chosen.title || data.title || 'English Game');
      setItems(validItems);

      if (selectedGame === 'memory') {
        const picked = validItems.slice(0, tier.pairs);
        const deck = shuffle([...picked, ...picked]).map((item, idx) => ({
          ...item,
          uid: `${item.id}-${round}-${idx}`,
        }));
        setCards(deck);
        setLocked(true);
        setPreviewing(true);
        setLoading(false);
        speak(`Ayo ${childName}, ingat gambarnya!`, { lang: 'id-ID', rate: 0.95, pitch: 1.22 });
        setTimeout(() => {
          setPreviewing(false);
          setLocked(false);
        }, 2200);
      } else {
        setLoading(false);
      }
    } catch {
      setLoading(false);
    }
  }, [selectedGame, modules, tier, round, childName]);

  useEffect(() => {
    loadRandomRound();
  }, [loadRandomRound]);

  // Setup options for Catch / Shadow / Quiz / Scramble when qIndex or items change
  useEffect(() => {
    if (!items.length || selectedGame === 'memory' || roundDone) return;
    const target = items[qIndex % items.length];
    if (!target) return;

    if (selectedGame === 'scramble') {
      const word = target.en.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 8) || 'CAT';
      setLetters(shuffle(word.split('').map((ch, idx) => ({ id: `${idx}-${ch}`, ch }))));
      setPickedLetters([]);
      speak(target.en, { lang: 'en-US', rate: 0.85, pitch: 1.2 });
    } else {
      const others = shuffle(items.filter((it) => it.id !== target.id)).slice(0, 3);
      setOptions(shuffle([target, ...others]));
      speak(target.en, { lang: 'en-US', rate: 0.85, pitch: 1.2 });
    }
  }, [items, qIndex, selectedGame, roundDone]);

  const handleFlip = (card) => {
    if (locked || roundDone || flipped.includes(card.uid) || matched.includes(card.id)) return;
    playPop();
    const nextFlipped = [...flipped, card.uid];
    setFlipped(nextFlipped);
    speak(card.en, { lang: 'en-US', rate: 0.85, pitch: 1.22 });

    if (nextFlipped.length === 2) {
      setLocked(true);
      const [firstUid, secondUid] = nextFlipped;
      const first = cards.find((c) => c.uid === firstUid);
      const second = cards.find((c) => c.uid === secondUid);
      if (first && second && first.id === second.id) {
        playDing();
        confetti({ particleCount: 35, spread: 55, origin: { y: 0.65 } });
        const nextMatched = [...matched, first.id];
        setMatched(nextMatched);
        setFlipped([]);
        setLocked(false);
        if (nextMatched.length === cards.length / 2) {
          setRoundDone(true);
          confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 } });
        }
      } else {
        playBoing();
        setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 800);
      }
    }
  };

  const handleOptionPick = (opt) => {
    const target = items[qIndex % items.length];
    if (!target || roundDone) return;
    if (opt.id === target.id) {
      playDing();
      confetti({ particleCount: 35, spread: 60, origin: { y: 0.65 } });
      if (qIndex + 1 >= Math.min(4, items.length)) {
        setRoundDone(true);
      } else {
        setTimeout(() => setQIndex((q) => q + 1), 600);
      }
    } else {
      setShakeId(opt.id);
      playBoing();
      setTimeout(() => setShakeId(null), 450);
    }
  };

  const handleLetterPick = (tile) => {
    const target = items[qIndex % items.length];
    if (!target || roundDone || pickedLetters.some((p) => p.id === tile.id)) return;
    const word = target.en.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 8) || 'CAT';
    const nextIdx = pickedLetters.length;
    if (tile.ch !== word[nextIdx]) {
      setShakeId(tile.id);
      playBoing();
      setTimeout(() => setShakeId(null), 450);
      return;
    }
    playPop();
    const nextPicked = [...pickedLetters, tile];
    setPickedLetters(nextPicked);
    if (nextPicked.length === word.length) {
      playDing();
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.65 } });
      if (qIndex + 1 >= Math.min(4, items.length)) {
        setRoundDone(true);
      } else {
        setTimeout(() => setQIndex((q) => q + 1), 800);
      }
    }
  };

  // Game Hub Picker
  if (!selectedGame) {
    return (
      <div className="w-full max-w-2xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {GAMES.map((g, idx) => (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                playPop();
                setSelectedGame(g.id);
                setRound(1);
              }}
              style={{ animationDelay: `${(idx % 4) * 0.35}s` }}
              className={`relative rounded-3xl border-4 border-b-8 ${g.color} p-5 text-left shadow-md animate-float-slow hover:scale-[1.03] active:translate-y-1 active:border-b-4 transition-all flex items-center gap-4 cursor-pointer`}
            >
              <span className="absolute top-2.5 right-3 text-base animate-tap-finger" aria-hidden="true">
                👆
              </span>
              <div className="w-14 h-14 rounded-2xl bg-white border-2 border-white flex items-center justify-center text-3xl shadow-xs shrink-0 overflow-hidden">
                {g.image ? (
                  <img src={g.image} alt={g.title} className="w-12 h-12 object-contain" />
                ) : (
                  g.icon
                )}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">{g.title}</h3>
                <p className="text-xs font-bold text-slate-600">{g.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const currentTarget = items[qIndex % items.length];

  return (
    <div className="w-full max-w-2xl mx-auto text-center">
      {/* Top bar: Back to Games + Tier selector */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
        <button
          type="button"
          onClick={() => {
            playPop();
            setSelectedGame(null);
          }}
          className="rounded-full bg-white border-2 border-sky-300 px-3.5 py-1.5 text-xs font-bold text-sky-700 flex items-center gap-1 hover:bg-sky-50 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Pilih Game
        </button>

        {selectedGame !== 'coloring' && selectedGame !== 'character' && selectedGame !== 'trace' && TIERS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              playPop();
              setTierId(t.id);
              setRound(1);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold border-2 transition-all cursor-pointer ${
              t.id === tierId
                ? 'bg-amber-300 border-amber-500 text-amber-950 shadow-sm'
                : 'bg-white/90 border-sky-200 text-sky-800 hover:bg-sky-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Status bar */}
      {selectedGame !== 'coloring' && selectedGame !== 'character' && selectedGame !== 'trace' && (
        <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 bg-white/90 border-2 border-purple-300 rounded-full px-4 py-1 text-xs sm:text-sm font-bold text-purple-700 shadow-xs">
            <Trophy className="w-4 h-4 text-amber-500" />
            Ronde {round} • {themeTitle || 'Memuat...'}
          </span>
          <button
            type="button"
            onClick={() => {
              playPop();
              if (!unlocked && round >= 2) {
                onLockedClick?.();
                return;
              }
              setRound((r) => r + 1);
            }}
            className={`inline-flex items-center gap-1 border-2 rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
              !unlocked && round >= 2
                ? 'bg-amber-100 border-amber-400 text-amber-900 hover:bg-amber-200'
                : 'bg-sky-100 border-sky-300 text-sky-700 hover:bg-sky-200'
            }`}
          >
            {!unlocked && round >= 2 ? (
              <Lock className="w-3.5 h-3.5" />
            ) : (
              <Shuffle className="w-3.5 h-3.5" />
            )}
            Ganti Tema
          </button>
        </div>
      )}

      {selectedGame === 'coloring' ? (
        <ColoringGame childName={childName} onLockedClick={onLockedClick} />
      ) : selectedGame === 'character' ? (
        <BuildCharacterGame childName={childName} onLockedClick={onLockedClick} />
      ) : selectedGame === 'trace' ? (
        <TraceDrawGame childName={childName} onLockedClick={onLockedClick} />
      ) : loading ? (
        <div className="py-12 text-sky-600 font-bold text-lg">Menyiapkan permainan...</div>
      ) : selectedGame === 'memory' ? (
        <div className={`grid gap-3 sm:gap-4 ${tier.pairs === 6 ? 'grid-cols-3 sm:grid-cols-4' : tier.pairs === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
          {cards.map((card) => {
            const isMatched = matched.includes(card.id);
            const isOpen = previewing || flipped.includes(card.uid) || isMatched;
            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleFlip(card)}
                className={`aspect-square rounded-3xl border-4 border-b-8 p-2 flex flex-col items-center justify-center transition-all cursor-pointer shadow-md ${
                  isMatched
                    ? 'bg-emerald-100 border-emerald-400 scale-95 opacity-85'
                    : isOpen
                    ? 'bg-white border-sky-400'
                    : 'bg-indigo-500 border-indigo-700 hover:bg-indigo-400 active:translate-y-1 active:border-b-4'
                }`}
              >
                {isOpen ? (
                  <>
                    <img src={card.image} alt={card.en} className="w-14 h-14 sm:w-18 sm:h-18 object-contain" />
                    <span className="mt-1 text-xs sm:text-sm font-bold text-slate-800 leading-tight">{card.en}</span>
                  </>
                ) : (
                  <span className="text-3xl sm:text-4xl font-bold text-white drop-shadow">?</span>
                )}
              </button>
            );
          })}
        </div>
      ) : selectedGame === 'scramble' && currentTarget ? (
        <div className="bg-white/95 rounded-3xl border-4 border-rose-300 border-b-8 p-5 shadow-md">
          <img src={currentTarget.image} alt={currentTarget.en} className="w-24 h-24 mx-auto mb-2 object-contain" />
          <p className="text-sm font-bold text-slate-500 mb-3">Arti: {currentTarget.idWord}</p>
          <div className="flex flex-wrap justify-center gap-2 mb-5 min-h-[48px]">
            {(currentTarget.en.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 8) || 'CAT').split('').map((_, idx) => (
              <div
                key={idx}
                className="w-10 h-12 rounded-xl border-3 border-rose-300 bg-rose-50 flex items-center justify-center text-xl font-bold text-rose-700"
              >
                {pickedLetters[idx]?.ch || ''}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {letters.map((tile) => {
              const used = pickedLetters.some((p) => p.id === tile.id);
              return (
                <button
                  key={tile.id}
                  type="button"
                  disabled={used}
                  onClick={() => handleLetterPick(tile)}
                  className={`w-11 h-12 rounded-xl border-4 border-b-6 font-bold text-lg transition-all cursor-pointer ${
                    used
                      ? 'opacity-30 bg-slate-200 border-slate-300'
                      : shakeId === tile.id
                      ? 'animate-shake bg-rose-200 border-rose-400'
                      : 'bg-amber-200 border-amber-400 text-amber-950 hover:bg-amber-300'
                  }`}
                >
                  {tile.ch}
                </button>
              );
            })}
          </div>
        </div>
      ) : currentTarget ? (
        <div>
          <div className="mb-4">
            <button
              type="button"
              onClick={() => speak(currentTarget.en, { lang: 'en-US', rate: 0.85, pitch: 1.2 })}
              className="rounded-full bg-sky-400 border-4 border-sky-600 border-b-8 px-6 py-2.5 text-white font-bold text-lg inline-flex items-center gap-2 shadow-md cursor-pointer active:translate-y-1 active:border-b-4"
            >
              <Volume2 className="w-5 h-5" />
              {selectedGame === 'quiz' ? 'Dengar Kata' : currentTarget.en}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleOptionPick(opt)}
                className={`rounded-3xl border-4 border-b-8 bg-white p-4 flex flex-col items-center justify-center gap-2 shadow-md hover:scale-[1.02] active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
                  shakeId === opt.id ? 'animate-shake border-rose-400 bg-rose-50' : 'border-sky-300'
                }`}
              >
                <img
                  src={opt.image}
                  alt={opt.en}
                  className={`w-20 h-20 object-contain ${selectedGame === 'shadow' ? 'brightness-0 opacity-80' : ''}`}
                />
                {selectedGame !== 'shadow' && (
                  <span className="text-sm font-bold text-slate-700">{opt.idWord}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {roundDone && (
        <div className="mt-5 animate-pop-in">
          <button
            type="button"
            onClick={() => {
              playPop();
              if (!unlocked && round >= 2) {
                onLockedClick?.();
                return;
              }
              setRound((r) => r + 1);
            }}
            className={`rounded-full border-4 border-b-8 px-7 py-3 font-bold text-base sm:text-lg inline-flex items-center gap-2 shadow-lg active:translate-y-1 active:border-b-4 cursor-pointer ${
              !unlocked && round >= 2
                ? 'bg-amber-400 border-amber-600 text-amber-950 hover:bg-amber-300'
                : 'bg-emerald-400 border-emerald-600 text-white hover:bg-emerald-300'
            }`}
          >
            {!unlocked && round >= 2 ? (
              <>
                <Lock className="w-5 h-5" />
                Buka Ronde Berikutnya!
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Main Ronde Berikutnya!
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
