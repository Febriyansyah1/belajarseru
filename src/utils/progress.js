// localStorage progress manager for stars, stickers, completed modules, and learned words

const STORAGE_KEY = 'belajar_seru_progress_v1';

const DEFAULT_PROGRESS = {
  stars: 0,
  completedModules: [],
  stickers: [],
  learnedWords: [],
};

export function getProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw);
    return {
      stars: Number(parsed.stars) || 0,
      completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : [],
      stickers: Array.isArray(parsed.stickers) ? parsed.stickers : [],
      learnedWords: Array.isArray(parsed.learnedWords) ? parsed.learnedWords : [],
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

function saveProgress(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
  return data;
}

export function recordLearnedWord(wordEn) {
  const current = getProgress();
  if (!current.learnedWords.includes(wordEn)) {
    current.learnedWords.push(wordEn);
    saveProgress(current);
  }
  return current;
}

export function recordModuleCompletion(moduleId, earnedStars, stickerEmoji = '🌟') {
  const current = getProgress();
  current.stars += earnedStars;
  if (!current.completedModules.includes(moduleId)) {
    current.completedModules.push(moduleId);
  }
  const sticker = `${moduleId}:${stickerEmoji}`;
  if (!current.stickers.includes(sticker)) {
    current.stickers.push(sticker);
  }
  return saveProgress(current);
}

export function resetProgress() {
  return saveProgress({ ...DEFAULT_PROGRESS });
}
