import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Play,
  RotateCcw,
  Trash2,
  Lightbulb,
  Repeat,
  Package,
  Sparkles,
} from 'lucide-react';
import {
  playPop,
  playDirectionSound,
  playStepNote,
  playBlockSnap,
  playCollectStar,
  playWinFanfare,
  playBoing,
  playTrapHit,
  playSparkle,
} from '../../utils/sfx';
import { speak, stopSpeech } from '../../utils/speech';

const DIR_META = {
  up: { dr: -1, dc: 0, label: 'Atas', emoji: '⬆️', bg: 'bg-sky-400 border-sky-600 text-white' },
  down: { dr: 1, dc: 0, label: 'Bawah', emoji: '⬇️', bg: 'bg-amber-400 border-amber-600 text-amber-950' },
  left: { dr: 0, dc: -1, label: 'Kiri', emoji: '⬅️', bg: 'bg-pink-400 border-pink-600 text-white' },
  right: { dr: 0, dc: 1, label: 'Kanan', emoji: '➡️', bg: 'bg-emerald-400 border-emerald-600 text-white' },
};

function samePos(a, b) {
  return Boolean(a && b && a.r === b.r && a.c === b.c);
}

function findNextStep(maze, startPos, hasKey) {
  if (!maze || !startPos) return null;
  const size = maze.gridSize || 3;
  const target = maze.keyPos && !hasKey ? maze.keyPos : maze.goal;
  if (!target || samePos(startPos, target)) return null;

  const isBlocked = (r, c) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return true;
    if ((maze.obstacles || []).some((o) => o.r === r && o.c === c)) return true;
    if ((maze.traps || []).some((t) => t.r === r && t.c === c)) return true;
    if (maze.gatePos && !hasKey && maze.gatePos.r === r && maze.gatePos.c === c) return true;
    return false;
  };

  const queue = [{ r: startPos.r, c: startPos.c, firstDir: null }];
  const visited = new Set([`${startPos.r},${startPos.c}`]);

  while (queue.length > 0) {
    const curr = queue.shift();
    if (curr.r === target.r && curr.c === target.c) {
      return curr.firstDir;
    }
    for (const dir of ['right', 'down', 'left', 'up']) {
      const nr = curr.r + DIR_META[dir].dr;
      const nc = curr.c + DIR_META[dir].dc;
      const key = `${nr},${nc}`;
      if (!visited.has(key) && !isBlocked(nr, nc)) {
        visited.add(key);
        queue.push({ r: nr, c: nc, firstDir: curr.firstDir || dir });
      }
    }
  }
  return null;
}

export default function CodingMazeGame({
  mazes = [],
  theme = {},
  levelNum = 1,
  childName = 'Teman',
  onComplete,
  onStarCollected,
}) {
  const [roundIdx, setRoundIdx] = useState(0);
  const maze = mazes[roundIdx] || mazes[0];

  const defaultQueueMode = levelNum >= 2 && roundIdx > 0;
  const [controlMode, setControlMode] = useState(defaultQueueMode ? 'queue' : 'live');
  const [pos, setPos] = useState(() => maze?.start || { r: 0, c: 0 });
  const [hasKey, setHasKey] = useState(false);
  const [collectedStars, setCollectedStars] = useState([]);
  const [visitedTiles, setVisitedTiles] = useState([]);
  const [codeQueue, setCodeQueue] = useState([]);
  const [activeExecIdx, setActiveExecIdx] = useState(-1);
  const [isRunning, setIsRunning] = useState(false);
  const [isHopping, setIsHopping] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [trapHitPos, setTrapHitPos] = useState(null);
  const [trapBanner, setTrapBanner] = useState(false);
  const [roundWon, setRoundWon] = useState(false);
  const [showHint, setShowHint] = useState(levelNum === 1);
  const [f1Pattern, setF1Pattern] = useState(['right', 'down']);
  const [editingF1, setEditingF1] = useState(false);

  const runTokenRef = useRef(0);
  const isToddler = levelNum === 1;

  const resetCurrentMaze = useCallback(
    (nextMode) => {
      runTokenRef.current += 1;
      if (!maze) return;
      setPos(maze.start);
      setHasKey(false);
      setCollectedStars([]);
      setVisitedTiles([`${maze.start.r},${maze.start.c}`]);
      setCodeQueue([]);
      setActiveExecIdx(-1);
      setIsRunning(false);
      setTrapHitPos(null);
      setTrapBanner(false);
      setRoundWon(false);
      setShowHint(levelNum === 1);
      if (nextMode) setControlMode(nextMode);
    },
    [maze, levelNum]
  );

  useEffect(() => {
    const nextMode = levelNum >= 2 && roundIdx > 0 ? 'queue' : 'live';
    resetCurrentMaze(nextMode);
    if (maze) {
      speak(
        isToddler
          ? `Ayo ${childName}, tekan tombol panah untuk bantu ${theme.heroName || 'robot'} menuju ${theme.targetName || 'bintang'}!`
          : `Misi ${roundIdx + 1}: Bantu ${theme.heroName || 'robot'} sampai ke ${theme.targetName || 'tujuan'}!`,
        { lang: 'id-ID', rate: 0.96, pitch: 1.24 }
      );
    }
    return () => {
      runTokenRef.current += 1;
      stopSpeech();
    };
  }, [roundIdx, maze, levelNum, childName, theme.heroName, theme.targetName, isToddler, resetCurrentMaze]);

  // Auto-hint after brief idle in Level 2-4
  useEffect(() => {
    if (isToddler || showHint || roundWon || isRunning) return undefined;
    const t = setTimeout(() => setShowHint(true), 6500);
    return () => clearTimeout(t);
  }, [isToddler, showHint, roundWon, isRunning, pos, codeQueue.length]);

  const suggestedDir = useMemo(() => findNextStep(maze, pos, hasKey), [maze, pos, hasKey]);

  const suggestedTile = useMemo(() => {
    if (!suggestedDir || !pos) return null;
    return {
      r: pos.r + DIR_META[suggestedDir].dr,
      c: pos.c + DIR_META[suggestedDir].dc,
    };
  }, [suggestedDir, pos]);

  const handleGoalReached = useCallback(() => {
    setRoundWon(true);
    setIsRunning(false);
    playWinFanfare();
    confetti({ particleCount: 75, spread: 75, origin: { y: 0.6 } });
    speak(`Yeay! ${childName} berhasil!`, { lang: 'id-ID', rate: 1.0, pitch: 1.32 });

    setTimeout(() => {
      if (roundIdx + 1 < mazes.length) {
        setRoundIdx((r) => r + 1);
      } else if (onComplete) {
        onComplete();
      }
    }, 1000);
  }, [childName, roundIdx, mazes.length, onComplete]);

  const attemptSingleStep = useCallback(
    (dir, currentState) => {
      if (!maze) return { ok: false, state: currentState };
      const size = maze.gridSize || 3;
      const nr = currentState.pos.r + DIR_META[dir].dr;
      const nc = currentState.pos.c + DIR_META[dir].dc;

      const hitBorder = nr < 0 || nc < 0 || nr >= size || nc >= size;
      const hitObstacle = (maze.obstacles || []).some((o) => o.r === nr && o.c === nc);
      const hitLockedGate =
        maze.gatePos && !currentState.hasKey && maze.gatePos.r === nr && maze.gatePos.c === nc;

      if (hitBorder || hitObstacle || hitLockedGate) {
        playBoing();
        setIsShaking(true);
        setShowHint(true);
        setTimeout(() => setIsShaking(false), 450);
        return { ok: false, state: currentState };
      }

      let nextPos = { r: nr, c: nc };
      const hitTrap = (maze.traps || []).some((t) => t.r === nr && t.c === nc);
      if (hitTrap) {
        const token = runTokenRef.current;
        playTrapHit();
        setPos(nextPos);
        setTrapHitPos(nextPos);
        setTrapBanner(true);
        setIsShaking(true);
        setShowHint(true);
        speak('Ups! Kena jebakan! Kembali ke awal ya!', { lang: 'id-ID', rate: 1.0, pitch: 1.2 });
        setTimeout(() => {
          if (runTokenRef.current !== token) return;
          setIsShaking(false);
          setTrapHitPos(null);
          setPos(maze.start);
          setHasKey(false);
          setCollectedStars([]);
          setVisitedTiles([`${maze.start.r},${maze.start.c}`]);
          setCodeQueue([]);
        }, 520);
        setTimeout(() => {
          setTrapBanner(false);
        }, 1800);
        return {
          ok: false,
          hitTrap: true,
          state: {
            pos: maze.start,
            hasKey: false,
            stars: [],
            visited: [`${maze.start.r},${maze.start.c}`],
          },
        };
      }

      let nextHasKey = currentState.hasKey;
      const nextStars = [...currentState.stars];
      const nextVisited = [...currentState.visited, `${nr},${nc}`];

      // Portal teleport (Level 4)
      if (maze.portalA && maze.portalB) {
        if (samePos(nextPos, maze.portalA)) {
          playSparkle();
          nextPos = { ...maze.portalB };
          nextVisited.push(`${nextPos.r},${nextPos.c}`);
        } else if (samePos(nextPos, maze.portalB)) {
          playSparkle();
          nextPos = { ...maze.portalA };
          nextVisited.push(`${nextPos.r},${nextPos.c}`);
        }
      }

      // Key pickup
      if (maze.keyPos && !nextHasKey && samePos(nextPos, maze.keyPos)) {
        nextHasKey = true;
        playSparkle();
        confetti({ particleCount: 25, spread: 45, origin: { y: 0.55 } });
      }

      // Star pickup
      const starKey = `${nextPos.r},${nextPos.c}`;
      if (
        (maze.stars || []).some((s) => s.r === nextPos.r && s.c === nextPos.c) &&
        !nextStars.includes(starKey)
      ) {
        nextStars.push(starKey);
        playCollectStar();
        if (onStarCollected) onStarCollected();
      }

      setPos(nextPos);
      setHasKey(nextHasKey);
      setCollectedStars(nextStars);
      setVisitedTiles(nextVisited);
      setIsHopping(true);
      setTimeout(() => setIsHopping(false), 280);

      const won = samePos(nextPos, maze.goal);
      return {
        ok: true,
        won,
        state: { pos: nextPos, hasKey: nextHasKey, stars: nextStars, visited: nextVisited },
      };
    },
    [maze, onStarCollected]
  );

  const handleDirectionPress = useCallback(
    (dir) => {
      if (roundWon || isRunning || trapHitPos || !maze) return;
      playDirectionSound(dir);

      if (editingF1) {
        playBlockSnap();
        setF1Pattern((prev) => (prev.length >= 3 ? [dir] : [...prev, dir]));
        return;
      }

      if (controlMode === 'live') {
        setCodeQueue((prev) => [...prev.slice(-11), dir]);
        const res = attemptSingleStep(dir, {
          pos,
          hasKey,
          stars: collectedStars,
          visited: visitedTiles,
        });
        if (res.ok && res.won) {
          handleGoalReached();
        }
      } else {
        playBlockSnap();
        setCodeQueue((prev) => (prev.length < 16 ? [...prev, dir] : prev));
      }
    },
    [
      roundWon,
      isRunning,
      trapHitPos,
      maze,
      editingF1,
      controlMode,
      attemptSingleStep,
      pos,
      hasKey,
      collectedStars,
      visitedTiles,
      handleGoalReached,
    ]
  );

  const handleAddRepeat = () => {
    if (roundWon || isRunning || codeQueue.length === 0 || codeQueue.length >= 16) return;
    const last = codeQueue[codeQueue.length - 1];
    if (!last || last === 'f1') return;
    playBlockSnap();
    playDirectionSound(last);
    setCodeQueue((prev) => [...prev, last]);
  };

  const handleAddF1 = () => {
    if (roundWon || isRunning || codeQueue.length + f1Pattern.length > 16) return;
    playBlockSnap();
    playSparkle();
    setCodeQueue((prev) => [...prev, ...f1Pattern]);
  };

  const handleRunQueue = async () => {
    if (isRunning || roundWon || codeQueue.length === 0) return;
    const token = ++runTokenRef.current;
    setIsRunning(true);

    let simState = {
      pos: maze.start,
      hasKey: false,
      stars: [],
      visited: [`${maze.start.r},${maze.start.c}`],
    };
    setPos(simState.pos);
    setHasKey(false);
    setCollectedStars([]);
    setVisitedTiles(simState.visited);

    for (let i = 0; i < codeQueue.length; i += 1) {
      if (token !== runTokenRef.current) return;
      setActiveExecIdx(i);
      const dir = codeQueue[i];
      playStepNote(i);
      const res = attemptSingleStep(dir, simState);
      simState = res.state;
      if (!res.ok) {
        setActiveExecIdx(-1);
        if (res.hitTrap) {
          setTimeout(() => {
            if (token === runTokenRef.current) setIsRunning(false);
          }, 540);
          return;
        }
        setIsRunning(false);
        speak('Ups, nabrak rintangan! Coba ubah kodenya ya!', { lang: 'id-ID', rate: 0.98 });
        return;
      }
      if (res.won) {
        setActiveExecIdx(-1);
        handleGoalReached();
        return;
      }
      await new Promise((r) => setTimeout(r, 380));
    }

    if (token === runTokenRef.current) {
      setIsRunning(false);
      setActiveExecIdx(-1);
      playBoing();
      speak('Hampir sampai! Tambah langkahnya lagi yuk!', { lang: 'id-ID', rate: 0.98 });
    }
  };

  // Keyboard arrow support for localhost desktop testing
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleDirectionPress('up');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleDirectionPress('down');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleDirectionPress('left');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleDirectionPress('right');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDirectionPress]);

  if (!maze) return null;

  const size = maze.gridSize || 3;
  const heroEmoji = theme.heroEmoji || '🤖';
  const targetEmoji = theme.targetEmoji || '⭐';
  const obstacleEmoji = theme.obstacleEmoji || '🪨';
  const trapEmoji = theme.trapEmoji || '💣';
  const collectibleEmoji = theme.collectibleEmoji || '🌟';
  const hasTraps = (maze.traps || []).length > 0;

  const cellIconSize =
    size >= 5
      ? 'text-xl sm:text-2xl'
      : size === 4
      ? 'text-2xl sm:text-3xl'
      : 'text-3xl sm:text-4xl';

  const shouldGuideButton = (dir) =>
    showHint && controlMode === 'live' && !roundWon && suggestedDir === dir;

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col items-center gap-4">
      {/* Mission Header & Mode Controls */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-white/90 border-3 border-sky-300 rounded-3xl px-4 py-2.5 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="text-2xl animate-bounce">{heroEmoji}</span>
          <div>
            <div className="text-sm sm:text-base font-bold text-slate-800">
              Misi {roundIdx + 1}/{mazes.length}: Kejar {targetEmoji}
            </div>
            <div className="text-xs font-semibold text-slate-500">
              {controlMode === 'live'
                ? 'Tekan panah untuk langsung bergerak!'
                : 'Susun panah lalu tekan Play ▶️!'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {levelNum >= 2 && (
            <div className="flex bg-sky-100 rounded-full p-0.5 border-2 border-sky-300">
              <button
                type="button"
                onClick={() => {
                  playPop();
                  resetCurrentMaze('live');
                }}
                className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-all ${
                  controlMode === 'live'
                    ? 'bg-sky-500 text-white shadow-xs'
                    : 'text-sky-700'
                }`}
              >
                ⚡ Langsung
              </button>
              <button
                type="button"
                onClick={() => {
                  playPop();
                  resetCurrentMaze('queue');
                }}
                className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-all ${
                  controlMode === 'queue'
                    ? 'bg-purple-500 text-white shadow-xs'
                    : 'text-sky-700'
                }`}
              >
                🧩 Susun Kode
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              playPop();
              setShowHint((h) => !h);
            }}
            className={`px-3 py-1 rounded-full text-xs font-bold border-2 flex items-center gap-1 cursor-pointer ${
              showHint
                ? 'bg-amber-300 border-amber-500 text-amber-950'
                : 'bg-white border-amber-300 text-amber-700'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            Petunjuk
          </button>

          <button
            type="button"
            onClick={() => {
              playPop();
              resetCurrentMaze(controlMode);
            }}
            aria-label="Ulangi Misi"
            className="w-8 h-8 rounded-full bg-rose-100 border-2 border-rose-300 text-rose-600 flex items-center justify-center hover:bg-rose-200 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Arena: Grid Left + Big D-Pad Right */}
      <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Interactive Visual Grid */}
        <div
          className={`md:col-span-7 bg-gradient-to-br ${
            theme.bgGradient || 'from-sky-100 via-emerald-50 to-amber-100'
          } border-4 border-white rounded-3xl p-3 sm:p-4 shadow-xl flex flex-col items-center justify-center ${
            isShaking ? 'animate-shake' : ''
          }`}
        >
          <div
            className="grid gap-1.5 sm:gap-2 w-full max-w-[290px] sm:max-w-[340px] aspect-square"
            style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: size * size }).map((_, flatIdx) => {
              const r = Math.floor(flatIdx / size);
              const c = flatIdx % size;
              const isHero = pos.r === r && pos.c === c;
              const isGoal = maze.goal.r === r && maze.goal.c === c;
              const isObstacle = (maze.obstacles || []).some((o) => o.r === r && o.c === c);
              const isTrap = (maze.traps || []).some((t) => t.r === r && t.c === c);
              const isTrapBurst = trapHitPos && samePos(trapHitPos, { r, c });
              const isStar =
                (maze.stars || []).some((s) => s.r === r && s.c === c) &&
                !collectedStars.includes(`${r},${c}`);
              const isKey = maze.keyPos && !hasKey && samePos(maze.keyPos, { r, c });
              const isGate = maze.gatePos && samePos(maze.gatePos, { r, c });
              const isPortal =
                (maze.portalA && samePos(maze.portalA, { r, c })) ||
                (maze.portalB && samePos(maze.portalB, { r, c }));
              const isVisited = visitedTiles.includes(`${r},${c}`);
              const isSuggestedNext =
                showHint &&
                controlMode === 'live' &&
                !roundWon &&
                suggestedTile &&
                samePos(suggestedTile, { r, c });

              return (
                <div
                  key={`${r}-${c}`}
                  className={`relative rounded-xl sm:rounded-2xl border-2 flex items-center justify-center transition-all select-none overflow-hidden ${
                    isObstacle
                      ? 'bg-slate-200/90 border-slate-400 shadow-inner'
                      : isTrapBurst
                      ? 'bg-rose-400 border-rose-600 scale-105 ring-2 ring-rose-300'
                      : isTrap
                      ? 'bg-rose-100/95 border-rose-400 shadow-inner'
                      : isSuggestedNext
                      ? 'bg-amber-200/95 border-amber-500 animate-glow-pulse ring-2 ring-amber-400'
                      : isGoal
                      ? 'bg-emerald-100 border-emerald-400'
                      : isVisited
                      ? 'bg-sky-100/90 border-sky-300'
                      : 'bg-white/90 border-sky-200'
                  }`}
                >
                  {isVisited && !isHero && !isGoal && !isObstacle && (
                    <span className="text-[10px] sm:text-xs opacity-45">🐾</span>
                  )}
                  {isSuggestedNext && !isHero && (
                    <span className="absolute top-0.5 right-0.5 text-[10px] animate-ping pointer-events-none">✨</span>
                  )}
                  {isObstacle && (
                    <span
                      className={`${cellIconSize} animate-wiggle leading-none`}
                      style={{ animationDelay: `${(r + c) * 0.2}s` }}
                    >
                      {obstacleEmoji}
                    </span>
                  )}
                  {isTrap && !isHero && (
                    <>
                      <span className="absolute top-0.5 left-1 text-[9px] sm:text-[10px] font-bold text-rose-600 pointer-events-none">
                        ⚠️
                      </span>
                      <span
                        className={`${cellIconSize} animate-pulse leading-none`}
                        style={{ animationDelay: `${(r + c) * 0.2}s` }}
                      >
                        {isTrapBurst ? '💥' : trapEmoji}
                      </span>
                    </>
                  )}
                  {isPortal && !isHero && (
                    <span className={`${cellIconSize} animate-spin-slow leading-none`}>🌀</span>
                  )}
                  {isGate && !isHero && (
                    <span className={`${cellIconSize} leading-none ${hasKey ? 'opacity-30' : 'animate-pulse'}`}>
                      {hasKey ? '🔓' : '🚪'}
                    </span>
                  )}
                  {isKey && !isHero && (
                    <span className={`${cellIconSize} animate-bounce leading-none`}>🔑</span>
                  )}
                  {isStar && !isHero && (
                    <span className={`${cellIconSize} animate-float-slow leading-none`}>{collectibleEmoji}</span>
                  )}
                  {isGoal && !isHero && (
                    <span className={`${cellIconSize} animate-bounce drop-shadow leading-none`}>
                      {targetEmoji}
                    </span>
                  )}
                  {isHero && (
                    <span
                      className={`${cellIconSize} z-10 drop-shadow-md leading-none ${
                        roundWon
                          ? 'animate-bounce scale-115'
                          : isHopping
                          ? 'animate-hop-tile'
                          : 'animate-float-slow'
                      }`}
                    >
                      {roundWon ? '🥳' : isTrapBurst ? '😵' : heroEmoji}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {maze.keyPos && (
            <div className="mt-2.5 flex items-center gap-2 text-xs font-bold bg-white/85 rounded-full px-3 py-1 border border-amber-300 text-slate-700">
              <span>{hasKey ? '🔑 Kunci Terambil! Pintu 🔓 Terbuka!' : '🔒 Ambil Kunci 🔑 dulu untuk buka Pintu 🚪!'}</span>
            </div>
          )}

          {trapBanner && (
            <div className="mt-2.5 inline-flex items-center gap-1.5 bg-rose-500 text-white text-xs sm:text-sm font-extrabold px-4 py-1.5 rounded-full shadow-md animate-bounce">
              💥 Kena Jebakan! Kembali ke posisi awal!
            </div>
          )}

          {hasTraps && !trapBanner && (
            <div className="mt-2.5 flex items-center gap-1.5 text-xs font-bold bg-rose-50/95 rounded-full px-3 py-1 border border-rose-300 text-rose-700">
              <span>⚠️ Hindari {trapEmoji} Jebakan! Jika kena, kembali ke awal.</span>
            </div>
          )}
        </div>

        {/* Big Animated D-Pad Controller (Atas, Bawah, Kanan, Kiri) */}
        <div className="md:col-span-5 bg-white/95 border-4 border-sky-300 border-b-8 rounded-3xl p-4 sm:p-5 shadow-xl flex flex-col items-center gap-3">
          <div className="text-xs sm:text-sm font-extrabold text-sky-700 uppercase tracking-wide flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" />
            Tombol Arah Coding
          </div>

          {/* Tactile Cross D-Pad */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 w-52 sm:w-64">
            <div />
            {/* ATAS */}
            <button
              type="button"
              disabled={isRunning || roundWon || Boolean(trapHitPos)}
              onClick={() => handleDirectionPress('up')}
              aria-label="Atas"
              className={`relative h-16 sm:h-20 rounded-2xl border-4 border-b-8 ${DIR_META.up.bg} flex flex-col items-center justify-center shadow-md active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
                shouldGuideButton('up')
                  ? 'animate-glow-pulse ring-4 ring-amber-300'
                  : 'animate-float-slow hover:scale-105'
              }`}
            >
              {shouldGuideButton('up') && (
                <span className="absolute -top-3 -right-1 text-xl sm:text-2xl animate-tap-finger pointer-events-none z-20">👆</span>
              )}
              <ArrowUp className="w-7 h-7 sm:w-8 sm:h-8 stroke-[3.5]" />
              <span className="text-[10px] sm:text-[11px] font-extrabold leading-none">ATAS</span>
            </button>
            <div />

            {/* KIRI */}
            <button
              type="button"
              disabled={isRunning || roundWon || Boolean(trapHitPos)}
              onClick={() => handleDirectionPress('left')}
              aria-label="Kiri"
              className={`relative h-16 sm:h-20 rounded-2xl border-4 border-b-8 ${DIR_META.left.bg} flex flex-col items-center justify-center shadow-md active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
                shouldGuideButton('left')
                  ? 'animate-glow-pulse ring-4 ring-amber-300'
                  : 'animate-float-slow hover:scale-105'
              }`}
              style={{ animationDelay: '0.2s' }}
            >
              {shouldGuideButton('left') && (
                <span className="absolute -top-3 -right-1 text-xl sm:text-2xl animate-tap-finger pointer-events-none z-20">👆</span>
              )}
              <ArrowLeft className="w-7 h-7 sm:w-8 sm:h-8 stroke-[3.5]" />
              <span className="text-[10px] sm:text-[11px] font-extrabold leading-none">KIRI</span>
            </button>

            {/* Center indicator */}
            <div className="h-16 sm:h-20 rounded-2xl bg-slate-100 border-3 border-slate-300 flex items-center justify-center text-2xl sm:text-3xl shadow-inner">
              <span className="animate-pulse">{heroEmoji}</span>
            </div>

            {/* KANAN */}
            <button
              type="button"
              disabled={isRunning || roundWon || Boolean(trapHitPos)}
              onClick={() => handleDirectionPress('right')}
              aria-label="Kanan"
              className={`relative h-16 sm:h-20 rounded-2xl border-4 border-b-8 ${DIR_META.right.bg} flex flex-col items-center justify-center shadow-md active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
                shouldGuideButton('right')
                  ? 'animate-glow-pulse ring-4 ring-amber-300'
                  : 'animate-float-slow hover:scale-105'
              }`}
              style={{ animationDelay: '0.4s' }}
            >
              {shouldGuideButton('right') && (
                <span className="absolute -top-3 -right-1 text-xl sm:text-2xl animate-tap-finger pointer-events-none z-20">👆</span>
              )}
              <ArrowRight className="w-7 h-7 sm:w-8 sm:h-8 stroke-[3.5]" />
              <span className="text-[10px] sm:text-[11px] font-extrabold leading-none">KANAN</span>
            </button>

            <div />
            {/* BAWAH */}
            <button
              type="button"
              disabled={isRunning || roundWon || Boolean(trapHitPos)}
              onClick={() => handleDirectionPress('down')}
              aria-label="Bawah"
              className={`relative h-16 sm:h-20 rounded-2xl border-4 border-b-8 ${DIR_META.down.bg} flex flex-col items-center justify-center shadow-md active:translate-y-1 active:border-b-4 transition-all cursor-pointer ${
                shouldGuideButton('down')
                  ? 'animate-glow-pulse ring-4 ring-amber-300'
                  : 'animate-float-slow hover:scale-105'
              }`}
              style={{ animationDelay: '0.6s' }}
            >
              {shouldGuideButton('down') && (
                <span className="absolute -top-3 -right-1 text-xl sm:text-2xl animate-tap-finger pointer-events-none z-20">👆</span>
              )}
              <ArrowDown className="w-7 h-7 sm:w-8 sm:h-8 stroke-[3.5]" />
              <span className="text-[10px] sm:text-[11px] font-extrabold leading-none">BAWAH</span>
            </button>
            <div />
          </div>

          {/* Extra Coding Blocks for Level 2–4 in Queue Mode */}
          {controlMode === 'queue' && (
            <div className="w-full space-y-2 pt-1">
              <div className="flex flex-wrap items-center justify-center gap-2">
                {levelNum >= 2 && (
                  <button
                    type="button"
                    disabled={isRunning || codeQueue.length === 0}
                    onClick={handleAddRepeat}
                    className="rounded-full bg-indigo-100 border-2 border-indigo-400 px-3 py-1 text-xs font-bold text-indigo-800 flex items-center gap-1 hover:bg-indigo-200 disabled:opacity-45 cursor-pointer"
                  >
                    <Repeat className="w-3.5 h-3.5" />
                    Ulangi 2x
                  </button>
                )}
                {levelNum >= 4 && (
                  <>
                    <button
                      type="button"
                      disabled={isRunning}
                      onClick={handleAddF1}
                      className="rounded-full bg-purple-100 border-2 border-purple-400 px-3 py-1 text-xs font-bold text-purple-800 flex items-center gap-1 hover:bg-purple-200 cursor-pointer"
                    >
                      <Package className="w-3.5 h-3.5" />
                      F1 ({f1Pattern.map((d) => DIR_META[d].emoji).join('')})
                    </button>
                    <button
                      type="button"
                      disabled={isRunning}
                      onClick={() => {
                        playPop();
                        setEditingF1((v) => !v);
                      }}
                      className={`rounded-full border-2 px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                        editingF1
                          ? 'bg-amber-300 border-amber-500 text-amber-950 animate-pulse'
                          : 'bg-slate-100 border-slate-300 text-slate-600'
                      }`}
                    >
                      {editingF1 ? 'Selesai Rekam F1' : '⚙️ Ubah F1'}
                    </button>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isRunning || codeQueue.length === 0}
                  onClick={handleRunQueue}
                  className="flex-1 rounded-full bg-emerald-400 border-4 border-emerald-600 border-b-8 py-2.5 px-4 text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-md active:translate-y-1 active:border-b-4 disabled:opacity-50 cursor-pointer animate-cta-bounce"
                >
                  <Play className="w-5 h-5 fill-white" />
                  JALANKAN!
                </button>
                <button
                  type="button"
                  disabled={isRunning || codeQueue.length === 0}
                  onClick={() => {
                    playPop();
                    setCodeQueue((q) => q.slice(0, -1));
                  }}
                  aria-label="Hapus 1 langkah"
                  className="w-11 h-11 rounded-full bg-rose-100 border-3 border-rose-300 text-rose-600 flex items-center justify-center hover:bg-rose-200 disabled:opacity-45 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live Visual Code Tray */}
      <div className="w-full bg-white/90 border-3 border-indigo-200 rounded-3xl p-3 shadow-xs">
        <div className="text-xs font-bold text-indigo-700 mb-1.5 flex items-center justify-between px-1">
          <span>
            {controlMode === 'live'
              ? '📜 Jejak Kode Kamu:'
              : '🧩 Urutan Blok Kode Kamu:'}
          </span>
          <span className="text-slate-500">{codeQueue.length} langkah</span>
        </div>
        <div className="min-h-[44px] flex flex-wrap items-center gap-1.5 bg-indigo-50/70 rounded-2xl p-2 border border-indigo-100">
          {codeQueue.length === 0 ? (
            <span className="text-xs font-semibold text-slate-400 px-2">
              Ketuk tombol ⬆️ ⬇️ ⬅️ ➡️ di atas untuk mulai membuat kode!
            </span>
          ) : (
            codeQueue.map((dir, i) => (
              <span
                key={`${dir}-${i}`}
                className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border-2 text-lg shadow-xs transition-transform ${
                  activeExecIdx === i
                    ? 'bg-amber-300 border-amber-600 scale-125 ring-2 ring-amber-400'
                    : 'bg-white border-indigo-300 animate-pop-in'
                }`}
              >
                {DIR_META[dir]?.emoji}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
