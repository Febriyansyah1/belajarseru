import React, { useState, useEffect, useCallback } from 'react';
import { Play, BookOpen, HelpCircle, Sparkles, Volume2, Gamepad2, Lock, ArrowLeft } from 'lucide-react';
import Header from './components/Header';
import Mascot from './components/Mascot';
import ModuleCard from './components/ModuleCard';
import LearningPath from './components/LearningPath';
import LearnGrid from './components/LearnGrid';
import CatchGame from './components/CatchGame';
import QuizGrid from './components/QuizGrid';
import MemoryMatch from './components/MemoryMatch';
import AutoFlashcard from './components/AutoFlashcard';
import ShadowMatch from './components/ShadowMatch';
import WordScramble from './components/WordScramble';
import SentenceBuilder from './components/SentenceBuilder';
import FillBlank from './components/FillBlank';
import ConversationLearn from './components/ConversationLearn';
import QuickReply from './components/QuickReply';
import DialogOrder from './components/DialogOrder';
import StoryLearn from './components/StoryLearn';
import ReadingComp from './components/ReadingComp';
import GrammarQuiz from './components/GrammarQuiz';
import StoryOrder from './components/StoryOrder';
import EnglishMemoryArcade from './components/EnglishMemoryArcade';
import CodingLearnGrid from './components/coding/CodingLearnGrid';
import CodingLogicGame from './components/coding/CodingLogicGame';
import CodingMazeGame from './components/coding/CodingMazeGame';
import CodingQuizGrid from './components/coding/CodingQuizGrid';
import CodingArcade from './components/coding/CodingArcade';
import PuzzleArcade from './components/PuzzleArcade';
import LandingQuickDemo from './components/LandingQuickDemo';
import {
  initMetaPixel,
  trackStartLearning,
  trackDemoCompleted,
  trackPromoOpen,
} from './utils/tracking';
import {
  DAILY_MISSION_TEMPLATES,
  getDailyMissionsState,
  markDailyMissionDone,
  getScreenTimeState,
  incrementScreenTimeMinute,
  unlockScreenTimeToday,
} from './utils/childProgress';
import MathLearnGrid from './components/math/MathLearnGrid';
import MathInteractiveGame from './components/math/MathInteractiveGame';
import MathBubbleCatchGame from './components/math/MathBubbleCatchGame';
import MathQuizGrid from './components/math/MathQuizGrid';
import WorksheetRunner from './components/worksheet/WorksheetRunner';
import CelebrationScreen from './components/CelebrationScreen';
import ParentReportModal from './components/ParentReportModal';
import ProfileSetupModal from './components/ProfileSetupModal';
import PromoModal from './components/PromoModal';
import AdminModal from './components/AdminModal';
import {
  verifyLicenseIfNeeded,
  isLicenseUnlocked,
  getLicenseRemainingDays,
  getLocalTodayIso,
  getAdminSession,
  adminLogout,
} from './utils/license';
import { subscribeSpeaking, speak, stopSpeech } from './utils/speech';
import { playPop, playSparkle } from './utils/sfx';
import { startBgm, toggleBgmMute, getBgmMuted } from './utils/bgm';
import { cacheModule, fetchCachedJson } from './utils/cacheManager';
import { enterFullscreen, toggleFullscreen, requestWakeLock, setupBackGuard } from './utils/screenLock';
import { getProgress, recordModuleCompletion, resetProgress } from './utils/progress';
import { getProfile } from './utils/profile';

export default function App() {
  const [screen, setScreen] = useState('start'); // 'start' | 'home' | 'module' | 'celebration'
  const [modules, setModules] = useState([]);
  const [activeModule, setActiveModule] = useState(null);
  const [moduleData, setModuleData] = useState(null);
  const [mode, setMode] = useState('learn'); // 'learn' | 'game' | 'quiz'
  const [unlockedStage, setUnlockedStage] = useState('learn'); // 'learn' | 'game' | 'quiz'
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [progress, setProgress] = useState(() => getProgress());
  const [quizProgress, setQuizProgress] = useState(0);
  const [starsEarned, setStarsEarned] = useState(3);
  const [repeatSignal, setRepeatSignal] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBgmMuted, setIsBgmMuted] = useState(() => getBgmMuted());
  const [parentOpen, setParentOpen] = useState(false);
  const [profile, setProfile] = useState(() => getProfile());
  const [showProfileSetup, setShowProfileSetup] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [loadingModule, setLoadingModule] = useState(false);
  const [promoOpen, setPromoOpen] = useState(false);
  const [adminSession, setAdminSession] = useState(() => getAdminSession());
  const [adminOpen, setAdminOpen] = useState(false);
  const [, setLicenseTick] = useState(0);
  const [isIdle, setIsIdle] = useState(false);
  const [dailyMissions, setDailyMissions] = useState(() => getDailyMissionsState());
  const [screenTimeLocked, setScreenTimeLocked] = useState(() => {
    const st = getScreenTimeState();
    return st.limitMinutes > 0 && st.usedMinutes >= st.limitMinutes && st.unlockedDate !== st.date;
  });
  const [screenUnlockAnswer, setScreenUnlockAnswer] = useState('');
  const [screenUnlockErr, setScreenUnlockErr] = useState(false);
  const [landingDemoDone, setLandingDemoDone] = useState(false);

  useEffect(() => {
    initMetaPixel();
    try {
      const params = new URLSearchParams(window.location.search);
      const coba = (params.get('coba') || params.get('try') || '').toLowerCase();
      if (coba === 'langsung' || coba === '1' || coba === 'true' || coba === 'puzzle' || coba === 'game') {
        if (!getProfile()) {
          setProfile({ name: 'Teman', age: 5 });
        }
        setScreen('home');
        if (coba === 'puzzle') setSelectedCategory('game-puzzle');
        else if (coba === 'game') setSelectedCategory('game-english');
        trackStartLearning(`url_param_${coba}`);
      }
    } catch {}
  }, []);
  const screenChallenge = React.useMemo(() => {
    const a = 2 + Math.floor(Math.random() * 4);
    const b = 2 + Math.floor(Math.random() * 4);
    return { a, b, answer: a * b };
  }, [screenTimeLocked]);

  useEffect(() => {
    const syncMissions = () => setDailyMissions(getDailyMissionsState());
    window.addEventListener('appin:missions-updated', syncMissions);
    return () => window.removeEventListener('appin:missions-updated', syncMissions);
  }, []);

  useEffect(() => {
    if (screen === 'welcome' || showProfileSetup || parentOpen || adminOpen) return undefined;
    const checkNow = () => {
      const st = getScreenTimeState();
      if (st.limitMinutes > 0 && st.usedMinutes >= st.limitMinutes && st.unlockedDate !== st.date) {
        setScreenTimeLocked(true);
      } else {
        setScreenTimeLocked(false);
      }
    };
    checkNow();
    const timer = setInterval(() => {
      const st = incrementScreenTimeMinute();
      if (st.limitMinutes > 0 && st.usedMinutes >= st.limitMinutes && st.unlockedDate !== st.date) {
        setScreenTimeLocked(true);
      }
    }, 60000);
    return () => clearInterval(timer);
  }, [screen, showProfileSetup, parentOpen, adminOpen]);

  useEffect(() => {
    let idleTimer;
    const resetIdle = () => {
      setIsIdle(false);
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => setIsIdle(true), 15000);
    };
    resetIdle();
    window.addEventListener('pointerdown', resetIdle);
    window.addEventListener('keydown', resetIdle);
    return () => {
      clearTimeout(idleTimer);
      window.removeEventListener('pointerdown', resetIdle);
      window.removeEventListener('keydown', resetIdle);
    };
  }, []);

  useEffect(() => {
    verifyLicenseIfNeeded(false).then((res) => {
      if (res.checked) setLicenseTick((t) => t + 1);
    });
  }, []);

  useEffect(() => {
    const unsub = subscribeSpeaking(setIsSpeaking);
    return unsub;
  }, []);

  useEffect(() => {
    let pageTitle = 'Appin.id — Aplikasi Belajar Bahasa Inggris & Mandarin Anak 0–12 Tahun';
    if (screen === 'module' && activeModule?.title) {
      pageTitle = `${activeModule.title} — Appin.id`;
    } else if (screen === 'home') {
      if (selectedCategory === 'english') {
        pageTitle = 'Belajar Bahasa Inggris Anak Level 1–5 — Appin.id';
      } else if (selectedCategory === 'mandarin') {
        pageTitle = 'Belajar Bahasa Mandarin Anak (Hanzi & Pinyin) — Appin.id';
      } else if (selectedCategory === 'game-english') {
        pageTitle = 'Game Edukasi Kreatif Anak — Appin.id';
      } else {
        pageTitle = 'Pilih Kategori Belajar Anak — Appin.id';
      }
    }
    document.title = pageTitle;
  }, [screen, selectedCategory, activeModule]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    fetch('/data/modules.json')
      .then((res) => res.json())
      .then((data) => setModules(data))
      .catch(() => setModules([]));
  }, []);

  useEffect(() => {
    if (screen === 'start') return undefined;
    return setupBackGuard(() => {
      if (screen === 'module' || screen === 'celebration') {
        stopSpeech();
        setScreen('home');
      }
    });
  }, [screen]);

  const handleStartApp = async () => {
    playPop();
    startBgm();
    trackStartLearning('start_button');
    await enterFullscreen();
    await requestWakeLock();
    if (!profile) {
      setShowProfileSetup(true);
      return;
    }
    speak(`Halo ${profile.name}! Ayo belajar bersama!`, { lang: 'id-ID', rate: 0.95, pitch: 1.22 });
    setScreen('home');
  };

  const isModuleLocked = useCallback(
    (mod) => {
      if (!mod || mod.comingSoon) return false;
      if (isLicenseUnlocked()) return false;
      const sameLevelMods = modules.filter(
        (m) => m.category === mod.category && (m.level || 'Umum') === (mod.level || 'Umum')
      );
      const idxInLevel = sameLevelMods.findIndex((m) => m.id === mod.id);
      return idxInLevel >= 2;
    },
    [modules]
  );

  const handleSelectModule = async (mod) => {
    if (isModuleLocked(mod)) {
      playPop();
      setPromoOpen(true);
      return;
    }
    playPop();
    setLoadingModule(true);
    setActiveModule(mod);
    try {
      const data = await fetchCachedJson(mod.dataUrl);
      const imageUrls = (data.items || [])
        .map((item) => item.image)
        .filter((u) => u && !u.startsWith('data:'));
      cacheModule(mod.id, mod.dataUrl, imageUrls);
      setModuleData(data);
      setMode('learn');
      setUnlockedStage('learn');
      setQuizProgress(0);
      setScreen('module');
    } catch {
      // Ignore load error
    } finally {
      setLoadingModule(false);
    }
  };

  const remainingDays = getLicenseRemainingDays();
  const isLastDayReminder = remainingDays !== null && remainingDays <= 1;

  const shouldShowAutoPromo = useCallback(() => {
    if (!isLicenseUnlocked()) return true;
    if (isLastDayReminder) {
      return localStorage.getItem('appin_renewal_reminded_date') !== getLocalTodayIso();
    }
    return false;
  }, [isLastDayReminder]);

  useEffect(() => {
    if (screen !== 'home' || !isLastDayReminder) return undefined;
    if (localStorage.getItem('appin_renewal_reminded_date') === getLocalTodayIso()) return undefined;
    const t = setTimeout(() => setPromoOpen(true), 1200);
    return () => clearTimeout(t);
  }, [screen, isLastDayReminder]);

  const handleQuizComplete = useCallback(
    (earned) => {
      setStarsEarned(earned);
      const updated = recordModuleCompletion(activeModule?.id || 'animals', earned, '🌟');
      setProgress(updated);
      const cat = activeModule?.category;
      if (cat === 'english') {
        setDailyMissions(markDailyMissionDone('english'));
      } else if (cat === 'math' || cat === 'coding' || cat === 'worksheet') {
        setDailyMissions(markDailyMissionDone('logic'));
      }
      trackDemoCompleted(`module_${cat || 'general'}`);
      setScreen('celebration');
      if (shouldShowAutoPromo()) {
        setTimeout(() => {
          trackPromoOpen('auto_after_module');
          setPromoOpen(true);
        }, 1800);
      }
    },
    [activeModule, shouldShowAutoPromo]
  );

  const handleReplay = () => {
    playPop();
    setQuizProgress(0);
    setMode('quiz');
    setScreen('module');
  };

  const handleGoHome = () => {
    const fromPlay = screen === 'module' || screen === 'celebration';
    stopSpeech();
    playPop();
    setScreen('home');
    if (fromPlay && shouldShowAutoPromo()) {
      setPromoOpen(true);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-sky-100 via-amber-50 to-emerald-50 relative overflow-x-hidden flex flex-col">
      {/* Decorative soft clouds & stars */}
      <svg
        className="pointer-events-none fixed top-6 left-4 w-28 h-16 text-white/70 animate-float-slow"
        viewBox="0 0 120 64"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M25 56h70a18 18 0 0 0 3-35.7A24 24 0 0 0 52 14a20 20 0 0 0-27 18.7A14 14 0 0 0 25 56z" />
      </svg>
      <svg
        className="pointer-events-none fixed top-12 right-6 w-24 h-14 text-white/60 animate-float-slow"
        viewBox="0 0 120 64"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M25 56h70a18 18 0 0 0 3-35.7A24 24 0 0 0 52 14a20 20 0 0 0-27 18.7A14 14 0 0 0 25 56z" />
      </svg>

      {screen !== 'start' && (
        <>
          <Header
            stars={progress.stars}
            progressPercent={quizProgress}
            showProgress={
              screen === 'module' &&
              (mode === 'quiz' || activeModule?.category === 'worksheet')
            }
            showBack={screen !== 'start'}
            onBack={() => {
              stopSpeech();
              playPop();
              if (screen === 'module' || screen === 'celebrate') {
                handleGoHome();
              } else if (screen === 'home' && selectedCategory) {
                setSelectedCategory(null);
                setSelectedLevel('all');
              } else {
                setScreen('start');
              }
            }}
            showHome={true}
            onHome={() => {
              if (screen === 'home' && !selectedCategory) {
                stopSpeech();
                playPop();
                setScreen('start');
              } else if (screen === 'home' && selectedCategory) {
                playPop();
                setSelectedCategory(null);
                setSelectedLevel('all');
              } else {
                handleGoHome();
              }
            }}
            showAudioBtn={screen === 'module' && mode === 'quiz'}
            onRepeatAudio={() => setRepeatSignal((s) => s + 1)}
            isBgmMuted={isBgmMuted}
            onToggleBgm={() => setIsBgmMuted(toggleBgmMute())}
            isFullscreen={isFullscreen}
            onToggleFullscreen={toggleFullscreen}
            onOpenAdmin={
              adminSession
                ? () => {
                    playPop();
                    setAdminOpen(true);
                  }
                : null
            }
            onOpenPromo={
              isLicenseUnlocked() && !isLastDayReminder
                ? null
                : () => {
                    playPop();
                    trackPromoOpen('header_button');
                    setPromoOpen(true);
                  }
            }
            promoLabel={
              isLastDayReminder
                ? remainingDays === 0
                  ? 'Habis Hr Ini!'
                  : 'Sisa 1 Hr!'
                : 'Langganan'
            }
            onOpenParent={() => setParentOpen(true)}
          />
          {isLastDayReminder && (
            <div className="w-full max-w-xl mx-auto px-3 mb-1.5 z-20">
              <button
                type="button"
                onClick={() => {
                  playPop();
                  setPromoOpen(true);
                }}
                className="w-full bg-gradient-to-r from-amber-200 via-orange-200 to-rose-200 border-2 border-rose-400 rounded-2xl px-4 py-1.5 text-center text-xs font-bold text-rose-900 shadow-xs hover:brightness-105 cursor-pointer animate-pulse"
              >
                ⏰ {remainingDays === 0 ? 'Hari Terakhir!' : 'Tinggal 1 Hari Lagi!'} Jangan biarkan akses belajar {profile?.name || 'si kecil'} terkunci besok → <strong>Perpanjang Rp 99rb 👆</strong>
              </button>
            </div>
          )}
          {isBgmMuted && (
            <div className="w-full max-w-md mx-auto px-3 mb-1 z-20">
              <div className="bg-amber-100 border-2 border-amber-400 rounded-full px-4 py-1 text-center text-xs font-bold text-amber-900 shadow-xs">
                🔇 Musik sedang dimatikan. Ketuk ikon 🎵 di atas atau keraskan volume perangkat ya!
              </div>
            </div>
          )}
        </>
      )}

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-4 flex flex-col items-center justify-center z-10">
        {screen === 'start' && (
          <div className="text-center max-w-xl mx-auto animate-pop-in">
            <div className="flex justify-center mb-2">
              <img
                src="/assets/images/logo-appin.webp"
                alt="Appin.id"
                className={`w-28 h-28 sm:w-32 sm:h-32 object-contain drop-shadow-md transition-transform duration-300 ${
                  isSpeaking ? 'animate-bounce' : 'animate-float-slow'
                }`}
              />
            </div>
            <div className="inline-flex items-center gap-1.5 bg-white/90 border-2 border-amber-300 rounded-full px-3.5 py-0.5 text-amber-700 font-bold text-xs sm:text-sm mb-2 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Belajar Bahasa Inggris, Mandarin, Logika &amp; Puzzle Anak!
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-sky-600 drop-shadow-xs tracking-tight">
              Appin<span className="text-amber-500">.id</span>
            </h1>
            <p className="text-slate-600 font-semibold text-sm sm:text-base mt-1.5 mb-3">
              Coba langsung di bawah — ketuk kartunya untuk dengar suara &amp; main tanpa install!
            </p>

            {/* Above-the-fold "Aha! Moment" Interactive 10s Demo */}
            <LandingQuickDemo
              onDemoCompleted={() => setLandingDemoDone(true)}
            />

            <div className="mb-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-left">
              {[
                {
                  img: '/assets/images/categories/feat-languages.webp',
                  title: 'Inggris & Mandarin',
                  sub: `${modules.length > 0 ? `${(modules.length * 8).toLocaleString('id-ID')}+` : '14.900+'} Kosakata`,
                  bg: 'bg-sky-50 border-sky-200',
                },
                {
                  img: '/assets/images/categories/feat-logic.webp',
                  title: 'Angka & Coding',
                  sub: 'Usia 2–12 Tahun',
                  bg: 'bg-amber-50 border-amber-200',
                },
                {
                  img: '/assets/images/categories/feat-games.webp',
                  title: 'Game & Puzzle',
                  sub: '16 Puzzle + 16 Game',
                  bg: 'bg-purple-50 border-purple-200',
                },
                {
                  img: '/assets/images/categories/feat-safe.webp',
                  title: 'Aman & Rapor',
                  sub: 'Tanpa Iklan + Timer',
                  bg: 'bg-emerald-50 border-emerald-200',
                },
              ].map((feat) => (
                <div
                  key={feat.title}
                  className={`rounded-2xl border-2 ${feat.bg} p-2.5 flex items-center sm:flex-col sm:text-center gap-2 shadow-xs`}
                >
                  <img
                    src={feat.img}
                    alt={feat.title}
                    className="w-11 h-11 sm:w-12 sm:h-12 object-contain shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-800 leading-tight">{feat.title}</div>
                    <div className="text-[10px] font-bold text-slate-600 mt-0.5">{feat.sub}</div>
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={handleStartApp}
              className="w-full sm:w-auto rounded-full bg-emerald-400 border-4 border-emerald-600 border-b-8 px-10 py-4 text-white font-bold text-2xl flex items-center justify-center gap-3 mx-auto shadow-lg animate-cta-bounce promo-shine active:translate-y-1 active:border-b-4 hover:scale-105 transition-all cursor-pointer"
            >
              <Play className="w-7 h-7 fill-white" />
              MULAI BELAJAR
              <span className="text-2xl animate-tap-finger" aria-hidden="true">👆</span>
            </button>

            <div className="mt-5 inline-flex items-center gap-2 bg-amber-100/90 border-2 border-amber-300 rounded-2xl px-4 py-2 text-xs sm:text-sm font-bold text-amber-900">
              <span>🔊 Pastikan volume HP/laptop sudah dikeraskan ya!</span>
              <button
                type="button"
                onClick={() => {
                  playSparkle();
                  speak('Halo! Suaranya sudah terdengar jelas?', { lang: 'id-ID', rate: 0.95, pitch: 1.22 });
                }}
                className="bg-amber-400 hover:bg-amber-500 text-amber-950 px-3 py-1 rounded-full border-2 border-amber-600 cursor-pointer flex items-center gap-1 shrink-0"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Tes Suara
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {(!isLicenseUnlocked() || isLastDayReminder) &&
                (landingDemoDone || isLastDayReminder || Number(progress?.stars || 0) > 0 || (progress?.completedModules?.length || 0) > 0) && (
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    trackPromoOpen('start_contextual_promo');
                    setPromoOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-950 bg-gradient-to-r from-amber-300 to-yellow-300 border-2 border-amber-500 rounded-full px-4 py-1.5 hover:brightness-105 transition-all shadow-sm cursor-pointer animate-wiggle promo-shine animate-pop-in"
                >
                  {isLastDayReminder
                    ? `⏰ ${remainingDays === 0 ? 'Hari Ini Terakhir!' : 'Sisa 1 Hari!'} Perpanjang Rp 99rb`
                    : '🔥 Buka Semua 1.800+ Tema — Rp 99rb/Tahun'}
                  <span className="animate-tap-finger" aria-hidden="true">👆</span>
                </button>
              )}
              <a
                href="https://www.instagram.com/appin.id"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-600 bg-white/85 border-2 border-pink-200 rounded-full px-4 py-1.5 hover:bg-pink-50 transition-colors shadow-xs"
              >
                📸 Ada kendala? Hubungi Instagram @appin.id
              </a>
            </div>

            {/* Parent Info & Crawl-friendly Semantic SEO Highlights + FAQ */}
            <section
              aria-label="Informasi dan Tanya Jawab Appin.id"
              className="mt-10 pt-6 border-t-2 border-sky-200/70 text-left space-y-4"
            >
              <div className="bg-white/85 border-2 border-sky-200 rounded-3xl p-4 shadow-xs">
                <h2 className="text-base sm:text-lg font-bold text-slate-800 mb-2">
                  🌟 Kenapa Orang Tua Memilih Appin.id?
                </h2>
                <ul className="space-y-1.5 text-xs sm:text-sm font-semibold text-slate-600">
                  <li>✅ <strong>Bahasa Inggris (1.818 Tema Level 1–5):</strong> Dari huruf, kosakata, dialog harian, hingga cerita pendek &amp; tata bahasa.</li>
                  <li>✅ <strong>Bahasa Mandarin (54 Tema Level 1–5):</strong> Lengkap karakter Hanzi, Pinyin, dan suara pelafalan jernih.</li>
                  <li>✅ <strong>8 Game Edukatif Kreatif:</strong> Mewarnai Gambar, Jiplak &amp; Gambar, Rakit Karakter, Memori Kartu, Susun Huruf, Tebak Siluet, Tangkap Gambar, dan Kuis Suara.</li>
                  <li>✅ <strong>Aman &amp; Terus Update:</strong> 100% bebas iklan, laporan kosakata orang tua + Export CSV, dan terus diperbarui bersama tim pakar kami.</li>
                </ul>
              </div>

              <div className="bg-white/85 border-2 border-amber-200 rounded-3xl p-4 shadow-xs">
                <h2 className="text-base sm:text-lg font-bold text-slate-800 mb-2.5">
                  ❓ Tanya Jawab Orang Tua (FAQ)
                </h2>
                <div className="space-y-2 text-xs sm:text-sm">
                  <details className="bg-amber-50/60 border border-amber-200 rounded-2xl p-2.5">
                    <summary className="font-bold text-slate-800 cursor-pointer">
                      Apakah Appin.id bisa langsung dipakai di HP tanpa install?
                    </summary>
                    <p className="mt-1.5 font-semibold text-slate-600">
                      Ya, Appin.id langsung berjalan di browser HP Android, iPhone (Safari), tablet, maupun laptop tanpa perlu download atau install aplikasi tambahan.
                    </p>
                  </details>
                  <details className="bg-amber-50/60 border border-amber-200 rounded-2xl p-2.5">
                    <summary className="font-bold text-slate-800 cursor-pointer">
                      Untuk usia berapa materi di Appin.id dirancang?
                    </summary>
                    <p className="mt-1.5 font-semibold text-slate-600">
                      Materi disusun bertahap dari Level 1 hingga Level 5 untuk anak usia 0–12 tahun, mulai pengenalan huruf &amp; suara hingga percakapan dan cerita pendek.
                    </p>
                  </details>
                  <details className="bg-amber-50/60 border border-amber-200 rounded-2xl p-2.5">
                    <summary className="font-bold text-slate-800 cursor-pointer">
                      Apakah bisa dicoba gratis dulu sebelum berlangganan?
                    </summary>
                    <p className="mt-1.5 font-semibold text-slate-600">
                      Bisa! Di setiap level Bahasa Inggris, Bahasa Mandarin, dan Game Kreatif, tema pertama dan kedua terbuka gratis agar anak dan orang tua bisa mencoba terlebih dahulu.
                    </p>
                  </details>
                </div>
              </div>

              <footer className="text-center text-[11px] font-semibold text-slate-500 pb-2">
                © {new Date().getFullYear()} Appin.id — Belajar Bahasa Inggris &amp; Mandarin Anak Usia 0–12 Tahun
              </footer>
            </section>
          </div>
        )}

        {screen === 'home' && (() => {
          const categoriesMap = new Map();
          modules.forEach((m) => {
            if (!categoriesMap.has(m.category)) {
              categoriesMap.set(m.category, {
                id: m.category,
                title: m.categoryTitle || m.category,
                icon: m.categoryIcon || '📚',
                count: 0,
              });
            }
            categoriesMap.get(m.category).count += 1;
          });
          categoriesMap.set('game-english', {
            id: 'game-english',
            title: 'Game English',
            icon: '🎮',
            count: modules.filter((m) => m.category === 'english' && !m.comingSoon).length,
          });
          categoriesMap.set('game-coding', {
            id: 'game-coding',
            title: 'Game Coding',
            icon: '🤖',
            count: 8,
          });
          categoriesMap.set('game-puzzle', {
            id: 'game-puzzle',
            title: 'Game Puzzle',
            icon: '🧩',
            count: 16,
          });
          if (!categoriesMap.has('coding')) {
            categoriesMap.set('coding', {
              id: 'coding',
              title: 'Coding Anak',
              icon: '💻',
              comingSoon: true,
              count: 0,
            });
          }
          const categories = Array.from(categoriesMap.values());
          const categoryModules = modules.filter((m) => m.category === selectedCategory);

          return (
            <div className="w-full max-w-2xl mx-auto animate-pop-in">
              <div className="flex items-center gap-3 mb-6 bg-white/80 border-3 border-sky-200 rounded-3xl p-4 shadow-xs">
                <Mascot isSpeaking={isSpeaking} />
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-slate-800">
                    {selectedCategory
                      ? categoriesMap.get(selectedCategory)?.title || 'Pilih Modul'
                      : `Halo ${profile?.name || 'Teman'}! Pilih Kategori`}
                  </h2>
                  <p className="text-slate-600 text-sm font-semibold">
                    {selectedCategory
                      ? 'Ketuk salah satu modul di bawah ini untuk mulai bermain!'
                      : 'Pilih kelompok belajar yang ingin kamu mainkan hari ini!'}
                  </p>
                </div>
                {selectedCategory && (
                  <button
                    type="button"
                    onClick={() => {
                      playPop();
                      setSelectedCategory(null);
                      setSelectedLevel('all');
                    }}
                    className="rounded-full bg-sky-100 border-2 border-sky-300 px-3.5 py-1.5 text-xs font-bold text-sky-700 flex items-center gap-1 hover:bg-sky-200 cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Kategori
                  </button>
                )}
              </div>

              {loadingModule ? (
                <div className="text-center py-12 text-sky-600 font-bold text-xl">
                  Menyiapkan modul...
                </div>
              ) : !selectedCategory ? (
                <>
                  {/* Misi Belajar Harian (3 Langkah Terarah) */}
                  <div className="mb-4 bg-gradient-to-r from-amber-50 via-white to-emerald-50 border-3 border-amber-300 rounded-3xl p-3.5 shadow-xs">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="text-xs sm:text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                        <img
                          src="/assets/images/categories/mission-star.webp"
                          alt="Misi"
                          className="w-6 h-6 object-contain shrink-0"
                        />
                        <span>Misi Belajar Hari Ini</span>
                        <span className="text-[10px] font-extrabold bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded-full">
                          {dailyMissions.completedIds.length}/3 Selesai
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-slate-500 hidden sm:inline">
                        10 menit/hari untuk perkembangan optimal
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {DAILY_MISSION_TEMPLATES.map((m) => {
                        const done = dailyMissions.completedIds.includes(m.id);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              playPop();
                              setSelectedCategory(m.categoryId);
                            }}
                            className={`flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2 text-left transition-all cursor-pointer ${
                              done
                                ? 'bg-emerald-100/80 border-emerald-400 text-emerald-900'
                                : 'bg-white border-amber-200 hover:border-sky-400 text-slate-700'
                            }`}
                          >
                            <img
                              src={done ? '/assets/images/categories/trophy-gold.webp' : m.image}
                              alt={m.title}
                              className="w-9 h-9 object-contain shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-extrabold truncate">{m.title}</div>
                              <div className="text-[10px] font-semibold text-slate-500 truncate">
                                {done ? 'Selesai hari ini!' : m.desc}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {categories.map((cat, idx) => {
                    const isComingSoon = Boolean(cat.comingSoon);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        disabled={isComingSoon}
                        onClick={() => {
                          if (isComingSoon) return;
                          playPop();
                          setSelectedCategory(cat.id);
                        }}
                        style={!isComingSoon ? { animationDelay: `${(idx % 4) * 0.35}s` } : undefined}
                        className={`relative rounded-3xl border-4 border-b-8 bg-white/95 p-5 text-left shadow-md transition-all flex items-center gap-4 ${
                          isComingSoon
                            ? 'border-slate-300 opacity-70 cursor-not-allowed'
                            : 'border-sky-400 animate-float-slow hover:scale-[1.03] active:translate-y-1 active:border-b-4 cursor-pointer'
                        }`}
                      >
                        {isComingSoon ? (
                          <span className="absolute top-3 right-3 bg-slate-200 text-slate-600 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-slate-300">
                            Segera Hadir
                          </span>
                        ) : (
                          <span
                            className="absolute top-2.5 right-3 text-base animate-tap-finger"
                            aria-hidden="true"
                          >
                            👆
                          </span>
                        )}
                        <div className="w-16 h-16 rounded-2xl bg-sky-100 border-2 border-sky-200 flex items-center justify-center text-4xl shrink-0 overflow-hidden">
                          {({
                            english: '/assets/images/categories/cat-english.webp',
                            mandarin: '/assets/images/categories/cat-mandarin.webp',
                            math: '/assets/images/categories/cat-math.webp',
                            worksheet: '/assets/images/categories/cat-worksheet.webp',
                            coding: '/assets/images/categories/cat-coding.webp',
                            'game-english': '/assets/images/categories/cat-game-english.webp',
                            'game-coding': '/assets/images/categories/cat-game-coding.webp',
                            'game-puzzle': '/assets/images/categories/cat-puzzle.webp',
                          }[cat.id]) ? (
                            <img
                              src={
                                {
                                  english: '/assets/images/categories/cat-english.webp',
                                  mandarin: '/assets/images/categories/cat-mandarin.webp',
                                  math: '/assets/images/categories/cat-math.webp',
                                  worksheet: '/assets/images/categories/cat-worksheet.webp',
                                  coding: '/assets/images/categories/cat-coding.webp',
                                  'game-english': '/assets/images/categories/cat-game-english.webp',
                                  'game-coding': '/assets/images/categories/cat-game-coding.webp',
                                  'game-puzzle': '/assets/images/categories/cat-puzzle.webp',
                                }[cat.id]
                              }
                              alt={cat.title}
                              className="w-13 h-13 object-contain"
                            />
                          ) : (
                            cat.icon
                          )}
                        </div>
                        <div className="pr-5 min-w-0">
                          <h3 className="text-xl font-bold text-slate-800">{cat.title}</h3>
                          <p className="text-xs font-bold text-sky-600 mt-0.5">
                            {isComingSoon
                              ? 'Segera Hadir'
                              : cat.id === 'coding'
                              ? `${cat.count} Tema • 4 Level (2–12 Thn)`
                              : cat.id === 'math'
                              ? `${cat.count} Tema • 4 Level • 12 Seri`
                              : cat.id === 'worksheet'
                              ? `${cat.count} Aktivitas • 4 Level • 12 Seri`
                              : cat.id === 'game-coding'
                              ? '8 Game Interaktif • Labirin, Garis & Logika'
                              : cat.id === 'game-puzzle'
                              ? '4 Tingkat • 16 Gambar Seru & Mode Putar'
                              : cat.id === 'game-english'
                              ? '8 Game Kreatif • Memori & Mewarnai'
                              : `${cat.count} Tema • ${(cat.count * 8).toLocaleString('id-ID')}+ Kosakata`}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                  </div>
                </>
              ) : selectedCategory === 'game-english' ? (
                <EnglishMemoryArcade
                  modules={modules}
                  childName={profile?.name || 'Teman'}
                  onLockedClick={() => {
                    playPop();
                    setPromoOpen(true);
                  }}
                />
              ) : selectedCategory === 'game-coding' ? (
                <CodingArcade
                  modules={modules}
                  childName={profile?.name || 'Teman'}
                  onLockedClick={() => {
                    playPop();
                    setPromoOpen(true);
                  }}
                />
              ) : selectedCategory === 'game-puzzle' ? (
                <PuzzleArcade
                  childName={profile?.name || 'Teman'}
                  onLockedClick={() => {
                    playPop();
                    setPromoOpen(true);
                  }}
                />
              ) : (
                (() => {
                  const levels = Array.from(
                    new Set(categoryModules.map((m) => m.level || 'Umum'))
                  ).sort((a, b) => a.localeCompare(b));
                  const filteredMods =
                    selectedLevel === 'all'
                      ? categoryModules
                      : categoryModules.filter((m) => (m.level || 'Umum') === selectedLevel);

                  return (
                    <div className="space-y-4">
                      {levels.length > 1 && (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              playPop();
                              setSelectedLevel('all');
                            }}
                            className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold border-2 transition-all cursor-pointer ${
                              selectedLevel === 'all'
                                ? 'bg-sky-500 text-white border-sky-600 shadow-sm'
                                : 'bg-white/90 text-sky-700 border-sky-300 hover:bg-sky-50'
                            }`}
                          >
                            Semua ({categoryModules.length})
                          </button>
                          {levels.map((lvl) => (
                            <button
                              key={lvl}
                              type="button"
                              onClick={() => {
                                playPop();
                                setSelectedLevel(lvl);
                              }}
                              className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold border-2 transition-all cursor-pointer ${
                                selectedLevel === lvl
                                  ? 'bg-amber-400 text-amber-950 border-amber-500 shadow-sm'
                                  : 'bg-white/90 text-slate-700 border-sky-300 hover:bg-amber-50'
                              }`}
                            >
                              🌟 {lvl}
                            </button>
                          ))}
                        </div>
                      )}

                      <LearningPath
                        modules={filteredMods}
                        completedModules={progress.completedModules}
                        onSelectModule={handleSelectModule}
                        onLockedClick={() => {
                          playPop();
                          setPromoOpen(true);
                        }}
                      />
                    </div>
                  );
                })()
              )}
            </div>
          );
        })()}

        {screen === 'module' && moduleData && (
          <div className="w-full flex flex-col items-center gap-5 animate-pop-in">
            {/* Mascot & Mode Toggle */}
            <div className="w-full max-w-2xl flex flex-col sm:flex-row items-center justify-between gap-3 bg-white/85 border-3 border-sky-200 rounded-3xl p-3.5 shadow-xs">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleGoHome}
                  aria-label="Kembali"
                  className="rounded-full bg-rose-100 border-2 border-rose-300 px-3 py-1.5 text-xs font-bold text-rose-700 flex items-center gap-1 hover:bg-rose-200 cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Kembali
                </button>
                <Mascot
                  mood={
                    isIdle
                      ? 'sleepy'
                      : mode === 'learn' || mode === 'auto'
                      ? 'reading'
                      : mode === 'quiz' || mode === 'reading-comp' || mode === 'grammar' || mode === 'fill'
                      ? 'thinking'
                      : 'cheer'
                  }
                  isSpeaking={isSpeaking}
                />
                <div>
                  <h2 className="text-xl font-bold text-slate-800 leading-tight">
                    {moduleData.title} ({moduleData.titleEn})
                  </h2>
                  <p className="text-xs font-semibold text-slate-500">
                    {activeModule?.category === 'coding'
                      ? mode === 'learn'
                        ? 'Ketuk semua gambar bergerak untuk mengenal kode!'
                        : mode === 'coding-logic'
                        ? 'Pilih gambar atau susun urutan logika yang tepat!'
                        : mode === 'game'
                        ? 'Tekan tombol Atas, Bawah, Kanan, Kiri untuk gerakkan karakter!'
                        : 'Jawab tantangan coding dengan memilih gambar tepat!'
                      : activeModule?.category === 'math'
                      ? mode === 'learn'
                        ? 'Ketuk semua angka & gambar untuk mengenalinya!'
                        : mode === 'math-activity'
                        ? 'Hitung gambar, lengkapi pola, atau pecahkan soal logika!'
                        : mode === 'game'
                        ? 'Tangkap angka atau gambar yang sesuai pertanyaan!'
                        : 'Jawab kuis berhitung & logika untuk kumpulkan bintang!'
                      : activeModule?.category === 'worksheet'
                      ? 'Selesaikan seluruh halaman aktivitas interaktif di bawah ini!'
                      : activeModule?.level?.includes('Level 5')
                      ? mode === 'learn'
                        ? 'Baca dan dengarkan cerita pendek ini ya!'
                        : mode === 'reading-comp'
                        ? 'Jawab pertanyaan berdasarkan cerita tadi!'
                        : mode === 'grammar'
                        ? 'Pilih kata yang tepat untuk melengkapi kalimat!'
                        : mode === 'story-order'
                        ? 'Urutkan kalimat acak menjadi cerita yang runtut!'
                        : 'Waktunya tantangan akhir! Semangat!'
                      : mode === 'learn'
                      ? 'Ketuk semua gambar untuk mendengar suaranya!'
                      : mode === 'memory'
                      ? 'Cocokkan kartu gambar yang kembar ya!'
                      : mode === 'auto'
                      ? 'Dengarkan suara & lihat kartunya bergantian!'
                      : mode === 'shadow'
                      ? 'Tebak gambar dari bayangannya yang tepat!'
                      : mode === 'scramble'
                      ? 'Dengarkan dan susun hurufnya menjadi kata yang benar!'
                      : mode === 'sentence'
                      ? 'Susun potongan kata menjadi kalimat yang benar!'
                      : mode === 'fill'
                      ? 'Pilih kata yang tepat untuk melengkapi kalimat!'
                      : mode === 'reply'
                      ? 'Pilih balasan percakapan yang paling tepat!'
                      : mode === 'game'
                      ? 'Tangkap gambar yang bergerak sesuai suara!'
                      : 'Dengarkan suara lalu pilih gambar yang tepat!'}
                  </p>
                </div>
              </div>

              {activeModule?.category === 'worksheet' ? (
                <div className="bg-amber-100 border-2 border-amber-300 rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold text-amber-900">
                  ✏️ Aktivitas Interaktif
                </div>
              ) : (
                <div className="flex flex-wrap justify-center bg-sky-100 p-1 rounded-2xl border-2 border-sky-300 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    playPop();
                    setMode('learn');
                  }}
                  className={`rounded-full px-3 py-1 text-xs sm:text-sm font-bold flex items-center gap-1 transition-all cursor-pointer ${
                    mode === 'learn'
                      ? 'bg-white text-sky-700 shadow-sm'
                      : 'text-sky-700/70 hover:text-sky-800'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Belajar
                </button>
                {activeModule?.category === 'coding' ? (
                  <button
                    type="button"
                    disabled={unlockedStage === 'learn'}
                    onClick={() => {
                      if (unlockedStage === 'learn') return;
                      stopSpeech();
                      playPop();
                      setMode('coding-logic');
                    }}
                    className={`rounded-full px-3 py-1 text-xs sm:text-sm font-bold flex items-center gap-1 transition-all ${
                      unlockedStage === 'learn'
                        ? 'text-slate-400 opacity-60 cursor-not-allowed'
                        : mode === 'coding-logic'
                        ? 'bg-purple-400 text-white shadow-sm cursor-pointer'
                        : 'text-sky-700/70 hover:text-sky-800 cursor-pointer'
                    }`}
                  >
                    {unlockedStage === 'learn' ? <Lock className="w-3.5 h-3.5" /> : '🧩'}
                    Logika
                  </button>
                ) : activeModule?.category === 'math' ? (
                  <button
                    type="button"
                    disabled={unlockedStage === 'learn'}
                    onClick={() => {
                      if (unlockedStage === 'learn') return;
                      stopSpeech();
                      playPop();
                      setMode('math-activity');
                    }}
                    className={`rounded-full px-3 py-1 text-xs sm:text-sm font-bold flex items-center gap-1 transition-all ${
                      unlockedStage === 'learn'
                        ? 'text-slate-400 opacity-60 cursor-not-allowed'
                        : mode === 'math-activity'
                        ? 'bg-emerald-400 text-white shadow-sm cursor-pointer'
                        : 'text-sky-700/70 hover:text-sky-800 cursor-pointer'
                    }`}
                  >
                    {unlockedStage === 'learn' ? <Lock className="w-3.5 h-3.5" /> : '🧮'}
                    Latihan
                  </button>
                ) : activeModule?.level?.includes('Level 5') ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        playPop();
                        setMode('reading-comp');
                      }}
                      className={`rounded-full px-3 py-1 text-xs sm:text-sm font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        mode === 'reading-comp'
                          ? 'bg-purple-400 text-white shadow-sm'
                          : 'text-sky-700/70 hover:text-sky-800'
                      }`}
                    >
                      🧠 Paham Bacaan
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        playPop();
                        setMode('grammar');
                      }}
                      className={`rounded-full px-3 py-1 text-xs sm:text-sm font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        mode === 'grammar'
                          ? 'bg-teal-400 text-white shadow-sm'
                          : 'text-sky-700/70 hover:text-sky-800'
                      }`}
                    >
                      📐 Tata Bahasa
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        playPop();
                        setMode('story-order');
                      }}
                      className={`rounded-full px-3 py-1 text-xs sm:text-sm font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        mode === 'story-order'
                          ? 'bg-indigo-400 text-white shadow-sm'
                          : 'text-sky-700/70 hover:text-sky-800'
                      }`}
                    >
                      📜 Susun Cerita
                    </button>
                  </>
                ) : activeModule?.level?.includes('Level 4') ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        playPop();
                        setMode('reply');
                      }}
                      className={`rounded-full px-3 py-1 text-xs sm:text-sm font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        mode === 'reply'
                          ? 'bg-purple-400 text-white shadow-sm'
                          : 'text-sky-700/70 hover:text-sky-800'
                      }`}
                    >
                      💬 Balas
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        playPop();
                        setMode('dialog');
                      }}
                      className={`rounded-full px-3 py-1 text-xs sm:text-sm font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        mode === 'dialog'
                          ? 'bg-indigo-400 text-white shadow-sm'
                          : 'text-sky-700/70 hover:text-sky-800'
                      }`}
                    >
                      🗨️ Susun Dialog
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        playPop();
                        setMode('fill');
                      }}
                      className={`rounded-full px-3 py-1 text-xs sm:text-sm font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        mode === 'fill'
                          ? 'bg-teal-400 text-white shadow-sm'
                          : 'text-sky-700/70 hover:text-sky-800'
                      }`}
                    >
                      ✍️ Lengkapi
                    </button>
                  </>
                ) : activeModule?.level?.includes('Level 3') ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        playPop();
                        setMode('sentence');
                      }}
                      className={`rounded-full px-3 py-1 text-xs sm:text-sm font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        mode === 'sentence'
                          ? 'bg-indigo-400 text-white shadow-sm'
                          : 'text-sky-700/70 hover:text-sky-800'
                      }`}
                    >
                      🧩 Susun Kata
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        playPop();
                        setMode('fill');
                      }}
                      className={`rounded-full px-3 py-1 text-xs sm:text-sm font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        mode === 'fill'
                          ? 'bg-teal-400 text-white shadow-sm'
                          : 'text-sky-700/70 hover:text-sky-800'
                      }`}
                    >
                      ✍️ Lengkapi
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        playPop();
                        setMode('memory');
                      }}
                      className={`rounded-full px-3 py-1 text-xs sm:text-sm font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        mode === 'memory'
                          ? 'bg-purple-400 text-white shadow-sm'
                          : 'text-sky-700/70 hover:text-sky-800'
                      }`}
                    >
                      🃏 Memori
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        playPop();
                        setMode('auto');
                      }}
                      className={`rounded-full px-3 py-1 text-xs sm:text-sm font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        mode === 'auto'
                          ? 'bg-emerald-400 text-white shadow-sm'
                          : 'text-sky-700/70 hover:text-sky-800'
                      }`}
                    >
                      ▶️ Otomatis
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        playPop();
                        setMode('shadow');
                      }}
                      className={`rounded-full px-3 py-1 text-xs sm:text-sm font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        mode === 'shadow'
                          ? 'bg-amber-400 text-amber-950 shadow-sm'
                          : 'text-sky-700/70 hover:text-sky-800'
                      }`}
                    >
                      👤 Siluet
                    </button>
                    {!activeModule?.level?.includes('Level 1') && (
                      <button
                        type="button"
                        onClick={() => {
                          stopSpeech();
                          playPop();
                          setMode('scramble');
                        }}
                        className={`rounded-full px-3 py-1 text-xs sm:text-sm font-bold flex items-center gap-1 transition-all cursor-pointer ${
                          mode === 'scramble'
                            ? 'bg-indigo-400 text-white shadow-sm'
                            : 'text-sky-700/70 hover:text-sky-800'
                        }`}
                      >
                        🔤 Susun Huruf
                      </button>
                    )}
                  </>
                )}
                <button
                  type="button"
                  disabled={unlockedStage === 'learn'}
                  onClick={() => {
                    if (unlockedStage === 'learn') return;
                    stopSpeech();
                    playPop();
                    setMode('game');
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-bold flex items-center gap-1.5 transition-all ${
                    unlockedStage === 'learn'
                      ? 'text-slate-400 opacity-60 cursor-not-allowed'
                      : mode === 'game'
                      ? 'bg-pink-400 text-white shadow-sm cursor-pointer'
                      : 'text-sky-700/70 hover:text-sky-800 cursor-pointer'
                  }`}
                >
                  {unlockedStage === 'learn' ? <Lock className="w-3.5 h-3.5" /> : <Gamepad2 className="w-4 h-4" />}
                  Game
                </button>
                <button
                  type="button"
                  disabled={unlockedStage !== 'quiz'}
                  onClick={() => {
                    if (unlockedStage !== 'quiz') return;
                    stopSpeech();
                    playPop();
                    setQuizProgress(0);
                    setMode('quiz');
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-bold flex items-center gap-1.5 transition-all ${
                    unlockedStage !== 'quiz'
                      ? 'text-slate-400 opacity-60 cursor-not-allowed'
                      : mode === 'quiz'
                      ? 'bg-amber-400 text-amber-950 shadow-sm cursor-pointer'
                      : 'text-sky-700/70 hover:text-sky-800 cursor-pointer'
                  }`}
                >
                  {unlockedStage !== 'quiz' ? <Lock className="w-3.5 h-3.5" /> : <HelpCircle className="w-4 h-4" />}
                  Kuis
                </button>
              </div>
              )}
            </div>

            {activeModule?.category === 'worksheet' ? (
              <WorksheetRunner
                moduleData={moduleData}
                levelNum={moduleData.levelNum || 1}
                childName={profile?.name || 'Teman'}
                onProgressChange={setQuizProgress}
                onComplete={handleQuizComplete}
              />
            ) : activeModule?.category === 'coding' ? (
              mode === 'learn' ? (
                <CodingLearnGrid
                  items={moduleData.items}
                  levelNum={moduleData.levelNum || 1}
                  childName={profile?.name || 'Teman'}
                  onWordLearned={setProgress}
                  onAllLearned={() => {
                    setUnlockedStage('game');
                    setMode('coding-logic');
                  }}
                />
              ) : mode === 'coding-logic' ? (
                <CodingLogicGame
                  challenges={moduleData.logicChallenges || []}
                  levelNum={moduleData.levelNum || 1}
                  childName={profile?.name || 'Teman'}
                  onComplete={() => {
                    setMode('game');
                  }}
                />
              ) : mode === 'game' ? (
                <CodingMazeGame
                  mazes={moduleData.mazes || []}
                  theme={moduleData.theme || {}}
                  levelNum={moduleData.levelNum || 1}
                  childName={profile?.name || 'Teman'}
                  onComplete={() => {
                    setUnlockedStage('quiz');
                    setQuizProgress(0);
                    setMode('quiz');
                  }}
                />
              ) : (
                <CodingQuizGrid
                  moduleData={moduleData}
                  levelNum={moduleData.levelNum || 1}
                  childName={profile?.name || 'Teman'}
                  isSpeaking={isSpeaking}
                  onProgressChange={setQuizProgress}
                  onComplete={handleQuizComplete}
                  onWordLearned={setProgress}
                  repeatSignal={repeatSignal}
                />
              )
            ) : activeModule?.category === 'math' ? (
              mode === 'learn' ? (
                <MathLearnGrid
                  items={moduleData.items}
                  levelNum={moduleData.levelNum || 1}
                  childName={profile?.name || 'Teman'}
                  onWordLearned={setProgress}
                  onAllLearned={() => {
                    setUnlockedStage('game');
                    setMode('math-activity');
                  }}
                />
              ) : mode === 'math-activity' ? (
                <MathInteractiveGame
                  activities={moduleData.activities || []}
                  levelNum={moduleData.levelNum || 1}
                  childName={profile?.name || 'Teman'}
                  onComplete={() => {
                    setMode('game');
                  }}
                />
              ) : mode === 'game' ? (
                <MathBubbleCatchGame
                  items={moduleData.items}
                  levelNum={moduleData.levelNum || 1}
                  childName={profile?.name || 'Teman'}
                  onComplete={() => {
                    setUnlockedStage('quiz');
                    setQuizProgress(0);
                    setMode('quiz');
                  }}
                />
              ) : (
                <MathQuizGrid
                  moduleData={moduleData}
                  levelNum={moduleData.levelNum || 1}
                  childName={profile?.name || 'Teman'}
                  isSpeaking={isSpeaking}
                  onProgressChange={setQuizProgress}
                  onComplete={handleQuizComplete}
                  onWordLearned={setProgress}
                  repeatSignal={repeatSignal}
                />
              )
            ) : mode === 'learn' ? (
              activeModule?.level?.includes('Level 5') ? (
                <StoryLearn
                  items={moduleData.items}
                  speechLang={moduleData.lang || 'en-US'}
                  childName={profile?.name || 'Teman'}
                  onAllLearned={() => {
                    setUnlockedStage('game');
                    setMode('reading-comp');
                  }}
                />
              ) : activeModule?.level?.includes('Level 4') ? (
                <ConversationLearn
                  items={moduleData.items}
                  speechLang={moduleData.lang || 'en-US'}
                  childName={profile?.name || 'Teman'}
                  onAllLearned={() => {
                    setUnlockedStage('game');
                    setMode('reply');
                  }}
                />
              ) : (
                <LearnGrid
                  items={moduleData.items}
                  childName={profile?.name || 'Teman'}
                  isPhraseMode={!activeModule?.level?.includes('Level 1')}
                  speechLang={moduleData.lang || 'en-US'}
                  isSpeaking={isSpeaking}
                  onWordLearned={setProgress}
                  onAllLearned={() => {
                    setUnlockedStage('game');
                    if (activeModule?.level?.includes('Level 3')) {
                      setMode('sentence');
                    } else {
                      setMode('auto');
                    }
                  }}
                />
              )
            ) : mode === 'reading-comp' ? (
              <ReadingComp
                items={moduleData.items}
                speechLang={moduleData.lang || 'en-US'}
                childName={profile?.name || 'Teman'}
                onComplete={() => setMode('grammar')}
              />
            ) : mode === 'grammar' ? (
              <GrammarQuiz
                questions={moduleData.grammar}
                speechLang={moduleData.lang || 'en-US'}
                childName={profile?.name || 'Teman'}
                onComplete={() => setMode('story-order')}
              />
            ) : mode === 'story-order' ? (
              <StoryOrder
                items={moduleData.items}
                speechLang={moduleData.lang || 'en-US'}
                childName={profile?.name || 'Teman'}
                onComplete={() => {
                  setUnlockedStage('quiz');
                  setQuizProgress(0);
                  setMode('quiz');
                }}
              />
            ) : mode === 'reply' ? (
              <QuickReply
                items={moduleData.items}
                speechLang={moduleData.lang || 'en-US'}
                childName={profile?.name || 'Teman'}
                onComplete={() => setMode('dialog')}
              />
            ) : mode === 'dialog' ? (
              <DialogOrder
                items={moduleData.items}
                speechLang={moduleData.lang || 'en-US'}
                childName={profile?.name || 'Teman'}
                onComplete={() => setMode('fill')}
              />
            ) : mode === 'auto' ? (
              <AutoFlashcard
                items={moduleData.items}
                speechLang={moduleData.lang || 'en-US'}
                onComplete={() => {
                  setMode('game');
                }}
              />
            ) : mode === 'game' ? (
              <CatchGame
                items={moduleData.items}
                speechLang={moduleData.lang || 'en-US'}
                childName={profile?.name || 'Teman'}
                isSpeaking={isSpeaking}
                onComplete={() => {
                  setMode('memory');
                }}
              />
            ) : mode === 'memory' ? (
              <MemoryMatch
                items={moduleData.items}
                speechLang={moduleData.lang || 'en-US'}
                childName={profile?.name || 'Teman'}
                onComplete={() => {
                  setMode('shadow');
                }}
              />
            ) : mode === 'shadow' ? (
              <ShadowMatch
                items={moduleData.items}
                speechLang={moduleData.lang || 'en-US'}
                childName={profile?.name || 'Teman'}
                onComplete={() => {
                  const isLevel1 = activeModule?.level?.includes('Level 1');
                  if (!isLevel1) {
                    setMode('scramble');
                  } else {
                    setUnlockedStage('quiz');
                    setQuizProgress(0);
                    setMode('quiz');
                  }
                }}
              />
            ) : mode === 'scramble' ? (
              <WordScramble
                items={moduleData.items}
                speechLang={moduleData.lang || 'en-US'}
                childName={profile?.name || 'Teman'}
                onComplete={() => {
                  setUnlockedStage('quiz');
                  setQuizProgress(0);
                  setMode('quiz');
                }}
              />
            ) : mode === 'sentence' ? (
              <SentenceBuilder
                items={moduleData.items}
                speechLang={moduleData.lang || 'en-US'}
                childName={profile?.name || 'Teman'}
                onComplete={() => {
                  setMode('fill');
                }}
              />
            ) : mode === 'fill' ? (
              <FillBlank
                items={moduleData.items}
                speechLang={moduleData.lang || 'en-US'}
                childName={profile?.name || 'Teman'}
                onComplete={() => {
                  setUnlockedStage('quiz');
                  setQuizProgress(0);
                  setMode('quiz');
                }}
              />
            ) : (
              <QuizGrid
                moduleData={moduleData}
                speechLang={moduleData.lang || 'en-US'}
                childName={profile?.name || 'Teman'}
                isSpeaking={isSpeaking}
                onProgressChange={setQuizProgress}
                onComplete={handleQuizComplete}
                onWordLearned={setProgress}
                repeatSignal={repeatSignal}
              />
            )}
          </div>
        )}

        {screen === 'celebration' && (() => {
          const playable = modules.filter((m) => !m.comingSoon && m.dataUrl);
          const currentIdx = playable.findIndex((m) => m.id === activeModule?.id);
          const nextMod = currentIdx >= 0 && currentIdx + 1 < playable.length ? playable[currentIdx + 1] : null;
          return (
            <CelebrationScreen
              starsEarned={starsEarned}
              childName={profile?.name || 'Teman'}
              moduleTitle={activeModule?.title || 'Hewan Lucu'}
              hasNextModule={Boolean(nextMod)}
              onNextModule={() => {
                if (!nextMod) return;
                if (isModuleLocked(nextMod)) {
                  playPop();
                  setPromoOpen(true);
                  return;
                }
                handleSelectModule(nextMod);
              }}
              onReplay={handleReplay}
              onChooseModule={handleGoHome}
            />
          );
        })()}
      </main>

      <PromoModal
        isOpen={promoOpen}
        childName={profile?.name || 'Si Kecil'}
        onClose={() => {
          localStorage.setItem('appin_promo_seen', '1');
          if (isLastDayReminder) {
            localStorage.setItem('appin_renewal_reminded_date', getLocalTodayIso());
          }
          setPromoOpen(false);
        }}
      />

      <ParentReportModal
        isOpen={parentOpen}
        onClose={() => setParentOpen(false)}
        progress={progress}
        profile={profile}
        onEditProfile={() => setShowProfileSetup(true)}
        onResetProgress={() => setProgress(resetProgress())}
        onLicenseChange={() => setLicenseTick((t) => t + 1)}
        onAdminLoginSuccess={(session) => {
          setAdminSession(session);
          setLicenseTick((t) => t + 1);
          setAdminOpen(true);
        }}
      />

      <AdminModal
        isOpen={adminOpen}
        session={adminSession}
        onClose={() => setAdminOpen(false)}
        onLogout={() => {
          adminLogout();
          setAdminSession(null);
          setAdminOpen(false);
          setLicenseTick((t) => t + 1);
        }}
      />

      {screenTimeLocked && (
        <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl border-4 border-sky-400 border-b-8 p-6 text-center shadow-2xl animate-pop-in">
            <img
              src="/assets/images/mascot/mascot-sleepy.webp"
              alt="Istirahat Mata"
              className="w-28 h-28 object-contain mx-auto mb-2"
            />
            <h3 className="text-xl font-extrabold text-slate-800">
              Waktunya Istirahat Mata, {profile?.name || 'Teman'}! 😴
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1.5">
              Batas waktu belajar harian yang diatur Orang Tua sudah tercapai. Yuk minum air putih dan istirahatkan mata sejenak!
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (Number(screenUnlockAnswer.trim()) === screenChallenge.answer) {
                  unlockScreenTimeToday();
                  setScreenTimeLocked(false);
                  setScreenUnlockAnswer('');
                  setScreenUnlockErr(false);
                } else {
                  setScreenUnlockErr(true);
                }
              }}
              className="mt-4 bg-sky-50 border-2 border-sky-200 rounded-2xl p-3 text-left"
            >
              <div className="text-xs font-extrabold text-sky-900 mb-1">
                🔒 Orang Tua: Tambah waktu hari ini? Jawab: {screenChallenge.a} × {screenChallenge.b} = ?
              </div>
              <div className="flex gap-2">
                <input
                  type="number"
                  inputMode="numeric"
                  value={screenUnlockAnswer}
                  onChange={(e) => setScreenUnlockAnswer(e.target.value)}
                  placeholder="Jawaban..."
                  className="flex-1 rounded-xl border-2 border-sky-200 bg-white px-3 py-1.5 text-sm font-bold"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-extrabold px-4 py-1.5 cursor-pointer"
                >
                  Buka
                </button>
              </div>
              {screenUnlockErr && (
                <p className="text-[11px] font-bold text-rose-600 mt-1">
                  Jawaban belum tepat, coba lagi ya.
                </p>
              )}
            </form>
          </div>
        </div>
      )}

      {showProfileSetup && (
        <ProfileSetupModal
          initialProfile={profile}
          onSave={(saved) => {
            setProfile(saved);
            setShowProfileSetup(false);
            setSelectedCategory(null);
            speak(`Halo ${saved.name}! Ayo belajar bersama!`, {
              lang: 'id-ID',
              rate: 0.95,
              pitch: 1.22,
            });
            if (screen === 'start') setScreen('home');
          }}
        />
      )}
    </div>
  );
}
