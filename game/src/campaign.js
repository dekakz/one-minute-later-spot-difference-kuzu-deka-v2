// Campaign progress: which scenes are cleared, stars earned, chapters
// unlocked. Kept in memory and mirrored to local storage when available.
import { SCENES, CHAPTERS } from './scenes-data.js';

const STORAGE_KEY = 'one-minute-later-progress-v2';

export function freshProgress() {
  return {
    cleared: {}, // sceneIndex -> { stars, bestScore, bestSeconds }
    totalFound: 0,
    bestCombo: 0,
    scenesPlayed: 0,
  };
}

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshProgress();
    const parsed = JSON.parse(raw);
    return { ...freshProgress(), ...parsed };
  } catch {
    return freshProgress();
  }
}

export function saveProgress(progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // storage may be unavailable; the hunt continues regardless
  }
}

export function isSceneUnlocked(progress, sceneIndex) {
  if (sceneIndex === 0) return true;
  return Boolean(progress.cleared[sceneIndex - 1]) || Boolean(progress.cleared[sceneIndex]);
}

export function isChapterUnlocked(progress, chapterIndex) {
  const firstScene = SCENES.findIndex((s) => s.chapter === chapterIndex);
  return isSceneUnlocked(progress, firstScene);
}

export function starsForResult(mistakes, hintsUsed, secondsUsed, secondsAllowed) {
  let stars = 3;
  if (mistakes >= 2 || hintsUsed >= 2) stars = 2;
  if (mistakes >= 4 || hintsUsed >= 3) stars = 1;
  if (secondsAllowed && secondsUsed > secondsAllowed * 0.92) stars = Math.min(stars, 2);
  return Math.max(1, stars);
}

export function recordClear(progress, sceneIndex, result) {
  const previous = progress.cleared[sceneIndex];
  const stars = starsForResult(result.mistakes, result.hintsUsed, result.secondsUsed, result.secondsAllowed);
  progress.cleared[sceneIndex] = {
    stars: Math.max(stars, previous ? previous.stars : 0),
    bestScore: Math.max(result.score, previous ? previous.bestScore : 0),
    bestSeconds: previous ? Math.min(result.secondsUsed, previous.bestSeconds) : result.secondsUsed,
  };
  progress.totalFound += SCENES[sceneIndex].differences;
  progress.scenesPlayed += 1;
  saveProgress(progress);
  return stars;
}

export function clearedCount(progress) {
  return Object.keys(progress.cleared).length;
}

export function totalStars(progress) {
  return Object.values(progress.cleared).reduce((sum, entry) => sum + entry.stars, 0);
}

export function chapterStars(progress, chapterIndex) {
  return SCENES.reduce((sum, scene, index) => {
    if (scene.chapter !== chapterIndex) return sum;
    const entry = progress.cleared[index];
    return sum + (entry ? entry.stars : 0);
  }, 0);
}

export function campaignPercent(progress) {
  return Math.round((clearedCount(progress) / SCENES.length) * 100);
}

export { CHAPTERS };
