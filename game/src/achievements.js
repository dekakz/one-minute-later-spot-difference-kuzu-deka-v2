// Trophies for sharp eyes: checked against campaign progress and the
// current hunt, shown on the chapter map and the end screen.
import { clearedCount, totalStars } from './campaign.js';

export const ACHIEVEMENTS = [
  { id: 'first-find', name: 'First Minute', detail: 'Find your first change', icon: '◷' },
  { id: 'ten-finds', name: 'Sharp Eyes', detail: 'Find 10 changes in total', icon: '◎' },
  { id: 'combo-five', name: 'On a Roll', detail: 'Reach a x5 combo', icon: '✦' },
  { id: 'no-mistake', name: 'Steady Hand', detail: 'Clear a scene with no mistakes', icon: '♥' },
  { id: 'chapter-one', name: 'Market Master', detail: 'Clear Chapter 1', icon: '☀' },
  { id: 'halfway', name: 'Half the Day', detail: 'Clear 12 scenes', icon: '◐' },
  { id: 'all-scenes', name: 'Every Minute', detail: 'Clear all 24 scenes', icon: '★' },
  { id: 'star-collector', name: 'Star Collector', detail: 'Earn 40 stars', icon: '✩' },
  { id: 'hardcore-clear', name: 'One Heart', detail: 'Clear a scene on Hardcore', icon: '♠' },
  { id: 'blitz-clear', name: 'Against the Clock', detail: 'Clear a scene on Blitz', icon: '⚡' },
];

export function unlockedAchievements(progress, hunt) {
  const unlocked = new Set();
  const found = progress.totalFound + (hunt ? hunt.foundThisScene : 0);
  if (found >= 1) unlocked.add('first-find');
  if (found >= 10) unlocked.add('ten-finds');
  if (progress.bestCombo >= 5 || (hunt && hunt.bestCombo >= 5)) unlocked.add('combo-five');
  if (hunt && hunt.clearedClean) unlocked.add('no-mistake');
  const chapterOneCleared = [0, 1, 2, 3, 4].every((i) => progress.cleared[i]);
  if (chapterOneCleared) unlocked.add('chapter-one');
  if (clearedCount(progress) >= 12) unlocked.add('halfway');
  if (clearedCount(progress) >= 24) unlocked.add('all-scenes');
  if (totalStars(progress) >= 40) unlocked.add('star-collector');
  if (hunt && hunt.modeId === 'hardcore' && hunt.clearedClean !== undefined && hunt.finished) unlocked.add('hardcore-clear');
  if (hunt && hunt.modeId === 'blitz' && hunt.finished) unlocked.add('blitz-clear');
  return unlocked;
}

export function achievementRows(progress, hunt) {
  const unlocked = unlockedAchievements(progress, hunt);
  return ACHIEVEMENTS.map((entry) => ({ ...entry, unlocked: unlocked.has(entry.id) }));
}
