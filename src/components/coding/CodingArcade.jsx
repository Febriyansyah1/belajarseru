import React, { useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { ArrowLeft, Lock, Play, Sparkles, Trophy, Trash2 } from 'lucide-react';
import {
  playPop,
  playStepNote,
  playDirectionSound,
  playWinFanfare,
} from '../../utils/sfx';
import { speak } from '../../utils/speech';
import { isLicenseUnlocked } from '../../utils/license';
import { fetchCachedJson } from '../../utils/cacheManager';
import CodingMazeGame from './CodingMazeGame';
import CodingLogicGame from './CodingLogicGame';
import CodingLabyrinthGame from './CodingLabyrinthGame';
import CodingMatch3GridGame from './CodingMatch3GridGame';

const ARCADE_GAMES = [
  { id: 'labyrinth', title: 'Game Labirin', icon: '🗺️', image: '/assets/images/games/coding-labyrinth.webp', desc: 'Pilih gambar seru, tombol ⬆️⬇️⬅️➡️ & jebakan!', color: 'border-emerald-400 bg-emerald-50', isNew: true },
  { id: 'match3', title: 'Tarik Garis 3 Kembar', icon: '🖍️', image: '/assets/images/games/coding-match3.webp', desc: 'Pilih gambar lucu & garis lurus 3 gambar yang sama!', color: 'border-pink-400 bg-pink-50', isNew: true },
  { id: 'maze', title: 'Labirin Robot', icon: '🤖', image: '/assets/images/games/coding-maze.webp', desc: 'Tombol ⬆️⬇️⬅️➡️ & jebakan di level Menengah–Kompleks!', color: 'border-sky-400 bg-sky-50' },
  { id: 'pattern', title: 'Pola Ajaib', icon: '🧩', image: '/assets/images/games/coding-pattern.webp', desc: 'Tebak gambar selanjutnya sesuai tema!', color: 'border-amber-400 bg-amber-50' },
  { id: 'bug', title: 'Tangkap Bug!', icon: '🐛', image: '/assets/images/games/coding-bug.webp', desc: 'Cari & perbaiki langkah salah di kode!', color: 'border-rose-400 bg-rose-50' },
  { id: 'ifelse', title: 'Logika Jika-Maka', icon: '🔀', image: '/assets/images/games/coding-ifelse.webp', desc: 'Pilih reaksi tepat sesuai kondisi!', color: 'border-emerald-400 bg-emerald-50' },
  { id: 'loop', title: 'Mesin Loop', icon: '🔁', image: '/assets/images/games/coding-loop.webp', desc: 'Hitung perulangan blok & fungsi!', color: 'border-purple-400 bg-purple-50' },
  { id: 'music', title: 'Kode Musik', icon: '🎵', image: '/assets/images/games/coding-music.webp', desc: 'Susun blok nada bersama karakter tema!', color: 'border-pink-400 bg-pink-50' },
];

const TIERS = [
  { id: 'dasar', levelNum: 1, label: '🌱 Dasar (2–3 Thn)' },
  { id: 'menengah', levelNum: 2, label: '🚀 Menengah (4–6 Thn)' },
  { id: 'sulit', levelNum: 3, label: '⚡ Sulit (7–9 Thn)' },
  { id: 'kompleks', levelNum: 4, label: '🏆 Kompleks (10–12 Thn)' },
];

const SERIES_LIST = ['Seri 1', 'Seri 2', 'Seri 3', 'Seri 4', 'Seri 5', 'Seri 6'];

const MUSIC_BLOCKS = [
  { id: 'up', emoji: '⬆️', label: 'Do', noteIdx: 0, bg: 'bg-sky-400 border-sky-600 text-white' },
  { id: 'right', emoji: '➡️', label: 'Mi', noteIdx: 2, bg: 'bg-emerald-400 border-emerald-600 text-white' },
  { id: 'down', emoji: '⬇️', label: 'Sol', noteIdx: 4, bg: 'bg-amber-400 border-amber-600 text-amber-950' },
  { id: 'left', emoji: '⬅️', label: 'Do+', noteIdx: 7, bg: 'bg-pink-400 border-pink-600 text-white' },
];

function buildThemeLogic(gameId, levelNum, modData, themeMod) {
  const th = modData?.theme || {};
  const heroEmoji = th.heroEmoji || themeMod?.icon || '🤖';
  const heroName = th.heroName || 'Robot';
  const targetEmoji = th.targetEmoji || '⭐';
  const targetName = th.targetName || 'Bintang';
  const obstacleEmoji = th.obstacleEmoji || '🪨';
  const collectibleEmoji = th.collectibleEmoji || '✨';

  if (gameId === 'pattern') {
    const seqLen = levelNum === 1 ? 3 : 5;
    const seq1 =
      seqLen === 3
        ? [{ emoji: heroEmoji }, { emoji: targetEmoji }, { emoji: heroEmoji }]
        : [{ emoji: heroEmoji }, { emoji: targetEmoji }, { emoji: heroEmoji }, { emoji: targetEmoji }, { emoji: heroEmoji }];
    const seq2 =
      seqLen === 3
        ? [{ emoji: targetEmoji }, { emoji: collectibleEmoji }, { emoji: targetEmoji }]
        : [{ emoji: targetEmoji }, { emoji: collectibleEmoji }, { emoji: targetEmoji }, { emoji: collectibleEmoji }, { emoji: targetEmoji }];
    return [
      {
        id: 'pat-1',
        type: 'pattern',
        question: `Pola ${heroName} & ${targetName}: Gambar apa selanjutnya?`,
        voicePrompt: `Lihat pola ${heroName} dan ${targetName}! Gambar apa selanjutnya?`,
        sequence: seq1,
        correctId: 'target',
        options: [
          { id: 'target', emoji: targetEmoji, label: targetName },
          { id: 'hero', emoji: heroEmoji, label: heroName },
          { id: 'obs', emoji: obstacleEmoji, label: 'Rintangan' },
        ],
      },
      {
        id: 'pat-2',
        type: 'pattern',
        question: `Pola Bonus ${targetName}: Mana lanjutannya?`,
        voicePrompt: 'Lihat polanya! Mana gambar lanjutannya?',
        sequence: seq2,
        correctId: 'col',
        options: [
          { id: 'col', emoji: collectibleEmoji, label: 'Bonus' },
          { id: 'tar', emoji: targetEmoji, label: targetName },
          { id: 'hero', emoji: heroEmoji, label: heroName },
        ],
      },
    ];
  }

  if (gameId === 'ifelse') {
    return [
      {
        id: 'if-obs',
        type: 'cause',
        question: `JIKA di depan ${heroName} ada ${obstacleEmoji}, MAKA harus?`,
        voicePrompt: `Jika di depan ${heroName} ada rintangan, harus apa?`,
        sequence: [{ emoji: obstacleEmoji, sub: 'JIKA' }],
        correctId: 'turn',
        options: [
          { id: 'turn', emoji: '↪️', label: 'Belok Hindari', showLabel: true },
          { id: 'hit', emoji: '💥', label: 'Tabrak', showLabel: true },
          { id: 'stop', emoji: '😴', label: 'Diam', showLabel: true },
        ],
      },
      {
        id: 'if-rain',
        type: 'cause',
        question: 'JIKA hujan turun 🌧️, MAKA pakai apa?',
        voicePrompt: 'Jika hujan turun, pakai apa?',
        sequence: [{ emoji: '🌧️', sub: 'JIKA' }],
        correctId: 'umb',
        options: [
          { id: 'umb', emoji: '☂️', label: 'Payung', showLabel: true },
          { id: 'ice', emoji: '🍦', label: 'Es Krim', showLabel: true },
          { id: 'rock', emoji: obstacleEmoji, label: 'Batu', showLabel: true },
        ],
      },
      {
        id: 'if-red',
        type: 'cause',
        question: `JIKA lampu merah 🔴 menyala, MAKA ${heroName}?`,
        voicePrompt: `Jika lampu merah menyala, ${heroName} harus apa?`,
        sequence: [{ emoji: '🔴', sub: 'JIKA' }],
        correctId: 'stop',
        options: [
          { id: 'stop', emoji: '🛑', label: 'Berhenti', showLabel: true },
          { id: 'fast', emoji: '💨', label: 'Ngebut', showLabel: true },
          { id: 'jump', emoji: '🦘', label: 'Lompat', showLabel: true },
        ],
      },
    ];
  }

  if (gameId === 'bug') {
    return [
      {
        id: 'bug-fix',
        type: 'bug',
        hero: { emoji: heroEmoji, sub: heroName, bg: 'bg-sky-50 border-sky-300' },
        goal: { emoji: targetEmoji, sub: targetName, bg: 'bg-amber-50 border-amber-300' },
        question: `${heroName} mau ke KANAN 2x menuju ${targetEmoji}! Ganti 🐛 dengan apa?`,
        visualNote: `Ganti kotak 🐛 supaya ${heroName} sampai ke ${targetName}!`,
        voicePrompt: `${heroName} mau ke kanan dua kali menuju ${targetName}! Ganti bug dengan panah yang benar!`,
        beforeSteps: [{ emoji: '➡️', sub: '1. Kanan' }],
        bugLabel: '2. 🐛 SALAH',
        correctId: 'r',
        options: [
          { id: 'r', emoji: '➡️', label: 'Ganti ➡️', showLabel: true },
          { id: 'l', emoji: '⬅️', label: 'Ganti ⬅️', showLabel: true },
          { id: 'd', emoji: '⬇️', label: 'Ganti ⬇️', showLabel: true },
        ],
      },
      {
        id: 'bug-seq',
        type: 'sequence',
        hero: { emoji: heroEmoji, sub: heroName, bg: 'bg-sky-50 border-sky-300' },
        goal: { emoji: targetEmoji, sub: targetName, bg: 'bg-amber-50 border-amber-300' },
        question: `Susun rute ${heroName}: Kanan ➡️, Bawah ⬇️, ambil ${targetEmoji}!`,
        voicePrompt: `Susun urutan ${heroName}: kanan, bawah, lalu ${targetName}!`,
        expectedOrder: ['r', 'd', 'goal'],
        steps: [
          { id: 'd', emoji: '⬇️', label: 'Bawah' },
          { id: 'goal', emoji: targetEmoji, label: targetName },
          { id: 'r', emoji: '➡️', label: 'Kanan' },
        ],
      },
    ];
  }

  // loop
  const count = levelNum >= 3 ? 3 : 2;
  const arrows = count === 3 ? '➡️➡️➡️' : '➡️➡️';
  const wrongArrows = count === 3 ? '⬅️⬅️⬅️' : '⬆️⬆️';
  return [
    {
      id: 'loop-1',
      type: 'pattern',
      question: `🔁 ${count}x [➡️] untuk ${heroName} sama dengan langkah mana?`,
      voicePrompt: `Ulangi ${count} kali panah kanan! Hasilnya yang mana?`,
      sequence: [{ emoji: '🔁', sub: `${count}x` }, { emoji: '➡️' }],
      correctId: 'ok',
      options: [
        { id: 'ok', emoji: arrows, label: `${count}x Kanan`, showLabel: true },
        { id: 'w1', emoji: wrongArrows, label: 'Salah Arah', showLabel: true },
        { id: 'w2', emoji: '➡️', label: '1x Kanan', showLabel: true },
      ],
    },
    ...(modData?.logicChallenges?.slice(0, 1) || []),
  ];
}

export default function CodingArcade({ modules = [], childName = 'Teman', onLockedClick }) {
  const [selectedGame, setSelectedGame] = useState(null);
  const [tierId, setTierId] = useState('dasar');
  const [selectedSeries, setSelectedSeries] = useState('Seri 1');
  const [themeIdx, setThemeIdx] = useState(0);
  const [activeModData, setActiveModData] = useState(null);
  const [loadingTheme, setLoadingTheme] = useState(false);
  const [roundDone, setRoundDone] = useState(false);

  // Music code state
  const [musicSeq, setMusicSeq] = useState([]);
  const [playingNoteIdx, setPlayingNoteIdx] = useState(-1);

  const unlocked = isLicenseUnlocked();
  const tier = TIERS.find((t) => t.id === tierId) || TIERS[0];

  const seriesModules = useMemo(
    () =>
      modules.filter(
        (m) =>
          m.category === 'coding' &&
          m.levelNum === tier.levelNum &&
          (m.series || 'Seri 1') === selectedSeries
      ),
    [modules, tier.levelNum, selectedSeries]
  );

  const activeModule = seriesModules[themeIdx] || seriesModules[0] || null;

  const loadThemeData = useCallback(async () => {
    if (!selectedGame || selectedGame === 'labyrinth' || selectedGame === 'match3' || !activeModule?.dataUrl) return;
    setLoadingTheme(true);
    try {
      const data = await fetchCachedJson(activeModule.dataUrl);
      setActiveModData(data);
    } catch {
      setActiveModData(null);
    } finally {
      setLoadingTheme(false);
    }
  }, [selectedGame, activeModule]);

  useEffect(() => {
    loadThemeData();
  }, [loadThemeData]);

  const logicChallenges = useMemo(
    () => buildThemeLogic(selectedGame, tier.levelNum, activeModData, activeModule),
    [selectedGame, tier.levelNum, activeModData, activeModule]
  );

  const handleSelectSeries = (seri) => {
    const seriNum = SERIES_LIST.indexOf(seri) + 1;
    if (!unlocked && seriNum > 1) {
      onLockedClick?.();
      return;
    }
    playPop();
    setSelectedSeries(seri);
    setThemeIdx(0);
    setRoundDone(false);
  };

  const handleSelectTheme = (idx) => {
    const isThemeLocked = !unlocked && (selectedSeries !== 'Seri 1' || idx >= 2);
    if (isThemeLocked) {
      onLockedClick?.();
      return;
    }
    playPop();
    setThemeIdx(idx);
    setRoundDone(false);
    setMusicSeq([]);
  };

  const handleNextTheme = () => {
    const nextIdx = (themeIdx + 1) % Math.max(1, seriesModules.length);
    const isNextLocked = !unlocked && (selectedSeries !== 'Seri 1' || nextIdx >= 2);
    if (isNextLocked) {
      onLockedClick?.();
      return;
    }
    playPop();
    setThemeIdx(nextIdx);
    setRoundDone(false);
  };

  const handlePlayMusicCode = async () => {
    if (musicSeq.length === 0 || playingNoteIdx !== -1) return;
    for (let i = 0; i < musicSeq.length; i += 1) {
      setPlayingNoteIdx(i);
      playStepNote(musicSeq[i].noteIdx);
      await new Promise((r) => setTimeout(r, 340));
    }
    setPlayingNoteIdx(-1);
    playWinFanfare();
    confetti({ particleCount: 55, spread: 70, origin: { y: 0.6 } });
  };

  if (!selectedGame) {
    return (
      <div className="w-full max-w-2xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {ARCADE_GAMES.map((g, idx) => (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                playPop();
                setSelectedGame(g.id);
                setTierId('dasar');
                setSelectedSeries('Seri 1');
                setThemeIdx(0);
                setRoundDone(false);
                setMusicSeq([]);
              }}
              style={{ animationDelay: `${(idx % 4) * 0.35}s` }}
              className={`relative rounded-3xl border-4 border-b-8 ${g.color} p-5 text-left shadow-md animate-float-slow hover:scale-[1.03] active:translate-y-1 active:border-b-4 transition-all flex items-center gap-4 cursor-pointer`}
            >
              {g.isNew ? (
                <span className="absolute top-2 right-3 bg-emerald-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs animate-bounce pointer-events-none">
                  BARU ✨
                </span>
              ) : (
                <span className="absolute top-2.5 right-3 text-base animate-tap-finger pointer-events-none" aria-hidden="true">
                  👆
                </span>
              )}
              <div className="w-14 h-14 rounded-2xl bg-white border-2 border-white flex items-center justify-center text-3xl shadow-xs shrink-0 overflow-hidden">
                {g.image ? (
                  <img src={g.image} alt={g.title} className="w-12 h-12 object-contain" />
                ) : (
                  g.icon
                )}
              </div>
              <div className="pr-5 min-w-0">
                <h3 className="text-lg font-bold text-slate-800">{g.title}</h3>
                <p className="text-xs font-bold text-slate-600">{g.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (selectedGame === 'labyrinth') {
    return (
      <CodingLabyrinthGame
        childName={childName}
        onBack={() => {
          playPop();
          setSelectedGame(null);
        }}
        onLockedClick={onLockedClick}
      />
    );
  }

  if (selectedGame === 'match3') {
    return (
      <CodingMatch3GridGame
        childName={childName}
        onBack={() => {
          playPop();
          setSelectedGame(null);
        }}
        onLockedClick={onLockedClick}
      />
    );
  }

  const activeInfo = ARCADE_GAMES.find((g) => g.id === selectedGame);
  const heroEmoji = activeModData?.theme?.heroEmoji || activeModule?.icon || '🤖';

  return (
    <div className="w-full max-w-3xl mx-auto space-y-3">
      {/* Top Bar: Back + Level Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white/90 border-3 border-sky-200 rounded-3xl p-3.5 shadow-xs">
        <button
          type="button"
          onClick={() => {
            playPop();
            setSelectedGame(null);
          }}
          className="rounded-full bg-sky-100 border-2 border-sky-300 px-3.5 py-1.5 text-xs sm:text-sm font-bold text-sky-700 flex items-center gap-1 hover:bg-sky-200 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Pilih Game
        </button>

        <div className="text-sm sm:text-base font-bold text-slate-800 flex items-center gap-1.5">
          <span>{activeInfo?.icon}</span>
          <span>{activeInfo?.title}</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TIERS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                playPop();
                setTierId(t.id);
                setSelectedSeries('Seri 1');
                setThemeIdx(0);
                setRoundDone(false);
              }}
              className={`rounded-full px-3 py-1 text-xs font-bold border-2 flex items-center gap-1 cursor-pointer transition-all ${
                tierId === t.id
                  ? 'bg-amber-400 text-amber-950 border-amber-500 shadow-xs'
                  : 'bg-white text-slate-700 border-sky-200 hover:bg-sky-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Seri & Tema Picker (22 themes per Seri across all 4 levels!) */}
      {seriesModules.length > 0 && (
        <div className="bg-white/90 border-3 border-indigo-200 rounded-3xl p-3 shadow-xs space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {SERIES_LIST.map((seri, sIdx) => {
                const isSeriLocked = !unlocked && sIdx > 0;
                const seriCount = modules.filter(
                  (m) =>
                    m.category === 'coding' &&
                    m.levelNum === tier.levelNum &&
                    (m.series || 'Seri 1') === seri
                ).length;
                return (
                  <button
                    key={seri}
                    type="button"
                    onClick={() => handleSelectSeries(seri)}
                    className={`rounded-full px-3.5 py-1 text-xs font-bold border-2 flex items-center gap-1 cursor-pointer transition-all ${
                      selectedSeries === seri
                        ? 'bg-indigo-500 text-white border-indigo-600 shadow-xs'
                        : 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100'
                    }`}
                  >
                    {isSeriLocked && <Lock className="w-3 h-3" />}
                    {seri} ({seriCount})
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-bold text-slate-500">
              Tema {themeIdx + 1}/{seriesModules.length}: <strong className="text-indigo-700">{activeModule?.title}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 modal-scroll">
            {seriesModules.map((mod, idx) => {
              const isLocked = !unlocked && (selectedSeries !== 'Seri 1' || idx >= 2);
              const isActive = idx === themeIdx;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => handleSelectTheme(idx)}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold border-2 flex items-center gap-1.5 cursor-pointer transition-all ${
                    isActive
                      ? 'bg-emerald-400 text-white border-emerald-600 shadow-xs'
                      : isLocked
                      ? 'bg-slate-100 text-slate-500 border-slate-200'
                      : 'bg-white text-slate-700 border-sky-200 hover:bg-sky-50'
                  }`}
                >
                  <span>{mod.icon}</span>
                  <span>{mod.title}</span>
                  {isLocked && <Lock className="w-3 h-3" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {loadingTheme || !activeModData ? (
        <div className="bg-white/90 rounded-3xl border-4 border-sky-200 p-8 text-center font-bold text-sky-600">
          Menyiapkan tema {activeModule?.title || 'Coding'}...
        </div>
      ) : roundDone ? (
        <div className="bg-white/95 rounded-3xl border-4 border-amber-400 border-b-8 p-8 text-center shadow-xl animate-pop-in">
          <Trophy className="w-16 h-16 text-amber-500 mx-auto mb-3 animate-bounce" />
          <h3 className="text-2xl font-bold text-slate-800">Hebat Sekali, {childName}!</h3>
          <p className="text-sm font-semibold text-slate-600 mt-1 mb-5">
            Kamu menyelesaikan tema <strong>{activeModule?.title}</strong>!
          </p>
          <button
            type="button"
            onClick={handleNextTheme}
            className="rounded-full bg-emerald-400 border-4 border-emerald-600 border-b-8 px-8 py-3 text-white font-extrabold text-lg inline-flex items-center gap-2 shadow-md hover:scale-105 cursor-pointer"
          >
            <Sparkles className="w-5 h-5" />
            Lanjut Tema Berikutnya!
          </button>
        </div>
      ) : selectedGame === 'maze' ? (
        <CodingMazeGame
          key={`${activeModule?.id}-${tier.levelNum}`}
          mazes={activeModData.mazes || []}
          theme={activeModData.theme || {}}
          levelNum={tier.levelNum}
          childName={childName}
          onComplete={() => setRoundDone(true)}
        />
      ) : selectedGame === 'music' ? (
        <div className="bg-white/95 rounded-3xl border-4 border-pink-300 border-b-8 p-5 sm:p-6 shadow-xl text-center space-y-5">
          <div className="text-base sm:text-lg font-bold text-slate-800">
            🎵 Ketuk Blok Nada untuk Lagu {activeModule?.title}!
          </div>

          <div className="flex justify-center">
            <span
              className={`text-6xl transition-transform ${
                playingNoteIdx !== -1 ? 'animate-bounce scale-115' : 'animate-float-slow'
              }`}
            >
              {heroEmoji}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-md mx-auto">
            {MUSIC_BLOCKS.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  playDirectionSound(b.id);
                  playStepNote(b.noteIdx);
                  setMusicSeq((seq) => (seq.length < 12 ? [...seq, b] : seq));
                }}
                style={{ animationDelay: `${idx * 0.15}s` }}
                className={`rounded-2xl border-4 border-b-8 ${b.bg} py-4 flex flex-col items-center justify-center gap-1 shadow-md animate-float-slow active:translate-y-1 active:border-b-4 cursor-pointer`}
              >
                <span className="text-3xl">{b.emoji}</span>
                <span className="text-xs font-extrabold">{b.label}</span>
              </button>
            ))}
          </div>

          <div className="min-h-[56px] bg-pink-50 border-2 border-pink-200 rounded-2xl p-3 flex flex-wrap items-center justify-center gap-2">
            {musicSeq.length === 0 ? (
              <span className="text-xs font-bold text-pink-400">
                Ketuk blok panah di atas untuk menyusun melodi!
              </span>
            ) : (
              musicSeq.map((b, i) => (
                <span
                  key={`${b.id}-${i}`}
                  className={`px-3 py-1.5 rounded-xl border-2 text-lg font-bold transition-transform ${
                    playingNoteIdx === i
                      ? 'bg-amber-300 border-amber-500 scale-125'
                      : 'bg-white border-pink-300'
                  }`}
                >
                  {b.emoji}
                </span>
              ))
            )}
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={musicSeq.length === 0 || playingNoteIdx !== -1}
              onClick={handlePlayMusicCode}
              className="rounded-full bg-emerald-400 border-4 border-emerald-600 border-b-8 px-8 py-3 text-white font-extrabold text-base flex items-center gap-2 shadow-md active:translate-y-1 active:border-b-4 disabled:opacity-50 cursor-pointer animate-cta-bounce"
            >
              <Play className="w-5 h-5 fill-white" />
              MAINKAN LAGU!
            </button>
            <button
              type="button"
              onClick={() => {
                playPop();
                setMusicSeq([]);
              }}
              className="w-12 h-12 rounded-full bg-rose-100 border-3 border-rose-300 text-rose-600 flex items-center justify-center cursor-pointer"
              aria-label="Hapus nada"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      ) : (
        <CodingLogicGame
          key={`${selectedGame}-${activeModule?.id}-${tier.levelNum}`}
          challenges={logicChallenges}
          levelNum={tier.levelNum}
          childName={childName}
          onComplete={() => {
            speak(`Hebat ${childName}!`, { lang: 'id-ID', rate: 1.0, pitch: 1.3 });
            setRoundDone(true);
          }}
        />
      )}
    </div>
  );
}
