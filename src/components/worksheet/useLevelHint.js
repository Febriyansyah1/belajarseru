import { useState, useEffect, useCallback } from 'react';

const HINT_DELAY_BY_LEVEL = {
  1: 7,  // Level 1 • Dasar: 7 detik
  2: 15, // Level 2 • Menengah: 15 detik
  3: 25, // Level 3 • Sulit: 25 detik
  4: 35, // Level 4 • Kompleks: 35 detik
};

/**
 * Smart level-aware hint hook with live countdown & pause control:
 * - Level 1 (Dasar): 7s countdown
 * - Level 2 (Menengah): 15s countdown
 * - Level 3 (Sulit): 25s countdown
 * - Level 4 (Kompleks): 35s countdown
 */
export function useLevelHint(levelNum = 1, resetKey = 0, isSolved = false) {
  const initialSec = HINT_DELAY_BY_LEVEL[levelNum] || 15;
  const [secondsLeft, setSecondsLeft] = useState(initialSec);
  const [showHint, setShowHint] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const startSec = HINT_DELAY_BY_LEVEL[levelNum] || 15;
    setSecondsLeft(startSec);
    setShowHint(false);
    setIsPaused(false);
  }, [levelNum, resetKey]);

  useEffect(() => {
    if (isSolved || showHint || isPaused) return undefined;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setShowHint(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isSolved, showHint, isPaused]);

  const togglePause = useCallback(() => {
    setIsPaused((p) => !p);
  }, []);

  const triggerHint = useCallback(() => {
    setSecondsLeft(0);
    setShowHint(true);
  }, []);

  const hideHint = useCallback(() => {
    const startSec = HINT_DELAY_BY_LEVEL[levelNum] || 15;
    setShowHint(false);
    setIsPaused(false);
    setSecondsLeft(startSec);
  }, [levelNum]);

  return { showHint, secondsLeft, isPaused, togglePause, triggerHint, hideHint };
}
