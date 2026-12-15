// Hunt state: one scene being searched, its score, combo, hearts, hints
// and clock. Pure bookkeeping — painting lives in the paint modules.
import { SCENES } from './scenes-data.js';
import { generateDifferences, remainingCount, foundCount } from './differences.js';
import { modeById, modeScoreMultiplier } from './modes.js';

export function createHunt(sceneIndex, modeId) {
  const scene = SCENES[sceneIndex];
  const mode = modeById(modeId);
  return {
    sceneIndex,
    scene,
    mode,
    modeId: mode.id,
    differences: generateDifferences(scene, sceneIndex),
    score: 0,
    combo: 0,
    bestCombo: 0,
    hearts: mode.hearts,
    hintsLeft: mode.hints,
    hintsUsed: 0,
    mistakes: 0,
    foundThisScene: 0,
    secondsLeft: mode.secondsPerScene,
    secondsUsed: 0,
    hintTargetId: -1,
    hintSecondsLeft: 0,
    lastFoundLabel: '',
    finished: false,
    clearedClean: false,
    failed: false,
  };
}

export function huntRemaining(hunt) {
  return remainingCount(hunt.differences);
}

export function huntFound(hunt) {
  return foundCount(hunt.differences);
}

export function registerFind(hunt, difference) {
  difference.found = true;
  hunt.foundThisScene += 1;
  hunt.combo += 1;
  hunt.bestCombo = Math.max(hunt.bestCombo, hunt.combo);
  const points = Math.round((100 + hunt.combo * 25) * modeScoreMultiplier(hunt.mode));
  hunt.score += points;
  hunt.lastFoundLabel = difference.label;
  if (hunt.hintTargetId === difference.id) {
    hunt.hintTargetId = -1;
    hunt.hintSecondsLeft = 0;
  }
  if (huntRemaining(hunt) === 0) finishHunt(hunt, true);
  return points;
}

export function registerMiss(hunt) {
  hunt.mistakes += 1;
  hunt.combo = 0;
  hunt.score = Math.max(0, hunt.score - 40);
  if (hunt.mode.id !== 'zen') hunt.hearts -= 1;
  if (hunt.hearts <= 0) finishHunt(hunt, false);
}

export function useHint(hunt) {
  if (hunt.hintsLeft <= 0 || hunt.finished) return null;
  const unfound = hunt.differences.filter((d) => !d.found);
  if (unfound.length === 0) return null;
  const target = unfound[Math.floor(Math.random() * unfound.length)];
  hunt.hintsLeft -= 1;
  hunt.hintsUsed += 1;
  hunt.hintTargetId = target.id;
  hunt.hintSecondsLeft = 3.2;
  hunt.score = Math.max(0, hunt.score - 60);
  return target;
}

export function tickHuntClock(hunt, deltaSeconds) {
  if (hunt.finished) return 'idle';
  hunt.secondsUsed += deltaSeconds;
  if (hunt.hintSecondsLeft > 0) {
    hunt.hintSecondsLeft -= deltaSeconds;
    if (hunt.hintSecondsLeft <= 0) hunt.hintTargetId = -1;
  }
  if (hunt.mode.secondsPerScene > 0) {
    hunt.secondsLeft -= deltaSeconds;
    if (hunt.secondsLeft <= 0) {
      hunt.secondsLeft = 0;
      finishHunt(hunt, false);
      return 'timeout';
    }
  }
  return 'running';
}

export function finishHunt(hunt, cleared) {
  hunt.finished = true;
  hunt.failed = !cleared;
  hunt.clearedClean = cleared && hunt.mistakes === 0;
  if (cleared) {
    const timeBonus = hunt.mode.secondsPerScene > 0 ? Math.round(hunt.secondsLeft) * 5 : 0;
    const heartBonus = hunt.mode.id === 'zen' ? 0 : hunt.hearts * 150;
    hunt.score += 500 + timeBonus + heartBonus;
  }
}

export function gradeForHunt(hunt) {
  if (!hunt.finished || hunt.failed) return '—';
  if (hunt.mistakes === 0 && hunt.hintsUsed === 0) return 'S';
  if (hunt.mistakes <= 1 && hunt.hintsUsed <= 1) return 'A';
  if (hunt.mistakes <= 3) return 'B';
  return 'C';
}

export function formatClock(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return minutes + ':' + String(rest).padStart(2, '0');
}
