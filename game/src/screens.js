// Full screens: the chapter map with modes and trophies, the scored end
// screen listing everything that changed, and the pause overlay.
import { fillCircle, roundedPanel, drawStar } from './paint-primitives.js';
import { drawBackdrop, LAYOUT } from './hud.js';
import { CHAPTERS, SCENES, TOTAL_DIFFERENCES, TOTAL_SCENES, chapterDifferenceTotal } from './scenes-data.js';
import { MODES } from './modes.js';
import {
  campaignPercent, chapterStars, clearedCount, isSceneUnlocked, totalStars,
} from './campaign.js';
import { achievementRows } from './achievements.js';
import { formatClock, gradeForHunt, huntFound } from './state.js';

export function modeCardRects() {
  return MODES.map((mode, i) => ({ id: mode.id, x: 44 + i * 224, y: 128, w: 208, h: 78 }));
}

export function sceneNodeRects() {
  const rects = [];
  let rowY = 252;
  for (let chapter = 0; chapter < CHAPTERS.length; chapter++) {
    const scenes = SCENES.map((s, i) => ({ s, i })).filter((entry) => entry.s.chapter === chapter);
    scenes.forEach((entry, position) => {
      rects.push({
        sceneIndex: entry.i,
        x: 372 + position * 108,
        y: rowY,
        r: 36,
      });
    });
    rowY += 92;
  }
  return rects;
}

export function endButtonRects() {
  return [
    { id: 'next', label: 'NEXT SCENE  →', x: 356, y: 700, w: 236, h: 54 },
    { id: 'replay', label: 'REPLAY', x: 612, y: 700, w: 180, h: 54 },
    { id: 'map', label: 'CHAPTER MAP', x: 812, y: 700, w: 212, h: 54 },
  ];
}

function drawStarsRow(ctx, cx, cy, earned, scale) {
  for (let i = 0; i < 3; i++) {
    drawStar(ctx, cx + (i - 1) * 26 * scale, cy, 11 * scale, i < earned ? '#ffb703' : 'rgba(190,170,225,0.35)');
  }
}

export function drawChapterMapScreen(ctx, progress, selectedModeId, hunt) {
  drawBackdrop(ctx);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('ONE MINUTE LATER', 44, 48);
  ctx.fillStyle = '#c9b8e8';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(TOTAL_SCENES + ' scenes · ' + TOTAL_DIFFERENCES + ' changes · 5 chapters · 4 modes', 46, 88);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(clearedCount(progress) + '/' + TOTAL_SCENES + ' cleared · ★ ' + totalStars(progress) + ' · ' + campaignPercent(progress) + '%', 1236, 48);
  ctx.fillStyle = '#9a86c4';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('pick a mode, then a scene — changes shrink as chapters rise', 1236, 80);

  // mode cards
  for (const rect of modeCardRects()) {
    const mode = MODES.find((m) => m.id === rect.id);
    const selected = mode.id === selectedModeId;
    roundedPanel(ctx, rect.x, rect.y, rect.w, rect.h, 14, selected ? '#5c2e7a' : '#2c1e47');
    ctx.strokeStyle = selected ? '#ffb703' : '#5a4785';
    ctx.lineWidth = selected ? 3.4 : 2;
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 14);
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = selected ? '#ffe9b8' : '#d9ccf5';
    ctx.font = 'bold 23px Georgia, serif';
    ctx.fillText(mode.name, rect.x + 18, rect.y + 26);
    ctx.fillStyle = '#b3a1d9';
    ctx.font = '12.5px Georgia, serif';
    ctx.fillText(mode.blurb, rect.x + 18, rect.y + 54);
  }
  // trophies panel on the right of the mode row
  roundedPanel(ctx, 956, 128, 280, 78, 14, '#2c1e47');
  ctx.strokeStyle = '#5a4785';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(956, 128, 280, 78, 14);
  ctx.stroke();
  const rows = achievementRows(progress, hunt);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('TROPHIES  ' + rows.filter((r) => r.unlocked).length + '/' + rows.length, 976, 150);
  rows.slice(0, 10).forEach((row, i) => {
    const x = 984 + i * 26.5;
    const y = 184;
    fillCircle(ctx, x, y, 12.5, row.unlocked ? '#7a4a12' : 'rgba(120,100,170,0.3)');
    ctx.fillStyle = row.unlocked ? '#ffd166' : 'rgba(200,185,235,0.45)';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(row.icon, x, y + 1);
  });

  // chapter rows with scene nodes
  const nodes = sceneNodeRects();
  let rowY = 252;
  for (let chapter = 0; chapter < CHAPTERS.length; chapter++) {
    roundedPanel(ctx, 44, rowY - 44, 1192, 86, 14, 'rgba(44,30,71,0.75)');
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 16.5px Georgia, serif';
    ctx.fillText(CHAPTERS[chapter].name, 64, rowY - 16);
    ctx.fillStyle = '#9a86c4';
    ctx.font = '13.5px Georgia, serif';
    ctx.fillText(CHAPTERS[chapter].blurb, 64, rowY + 6);
    ctx.fillStyle = '#c9b8e8';
    ctx.font = 'bold 13.5px Georgia, serif';
    ctx.fillText(chapterDifferenceTotal(chapter) + ' changes · ★ ' + chapterStars(progress, chapter), 64, rowY + 26);
    rowY += 92;
  }
  for (const node of nodes) {
    const scene = SCENES[node.sceneIndex];
    const unlocked = isSceneUnlocked(progress, node.sceneIndex);
    const entry = progress.cleared[node.sceneIndex];
    fillCircle(ctx, node.x, node.y - 8, node.r, entry ? '#1d7a3a' : unlocked ? '#5c3a8a' : 'rgba(90,75,130,0.45)');
    ctx.strokeStyle = entry ? '#8fd6b4' : unlocked ? '#c9a86a' : 'rgba(150,135,190,0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(node.x, node.y - 8, node.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = unlocked ? '#ffffff' : 'rgba(220,210,245,0.55)';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText(unlocked ? String(node.sceneIndex + 1) : '🔒', node.x, node.y - 14);
    ctx.font = 'bold 12.5px Georgia, serif';
    ctx.fillStyle = '#ffe9b8';
    ctx.fillText(scene.differences + ' changes', node.x, node.y + 8);
    if (entry) drawStarsRow(ctx, node.x, node.y + 27, entry.stars, 0.58);
    ctx.fillStyle = 'rgba(220,210,245,0.85)';
    ctx.font = '11px Georgia, serif';
    const shortName = scene.name.length > 17 ? scene.name.slice(0, 16) + '…' : scene.name;
    ctx.fillText(shortName, node.x, entry ? node.y + 40 : node.y + 34);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9a86c4';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Every scene: two pictures, one minute apart. Find every change before your hearts or the clock run out.', 640, 762);
}

export function drawEndScreen(ctx, hunt, progress, starsEarned) {
  drawBackdrop(ctx);
  const cleared = !hunt.failed;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = cleared ? '#8fd6b4' : '#ff8a8a';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText(cleared ? 'EVERY CHANGE FOUND!' : 'THE MINUTE WINS…', 640, 62);
  ctx.fillStyle = '#c9b8e8';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('Scene ' + (hunt.sceneIndex + 1) + ' — ' + hunt.scene.name + ' · ' + hunt.mode.name + ' mode', 640, 104);

  // grade medallion
  fillCircle(ctx, 210, 230, 92, cleared ? '#7a4a12' : '#3a2a58');
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(210, 230, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 96px Georgia, serif';
  ctx.fillText(gradeForHunt(hunt), 210, 224);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('GRADE', 210, 292);
  if (cleared) drawStarsRow(ctx, 210, 352, starsEarned, 1.5);

  // score breakdown
  roundedPanel(ctx, 356, 140, 330, 252, 16, 'rgba(44,30,71,0.9)');
  ctx.strokeStyle = '#5a4785';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(356, 140, 330, 252, 16);
  ctx.stroke();
  const lines = [
    ['Changes found', huntFound(hunt) + ' / ' + hunt.differences.length],
    ['Score', hunt.score.toLocaleString('en-GB')],
    ['Best combo', 'x' + hunt.bestCombo],
    ['Mistakes', String(hunt.mistakes)],
    ['Hints used', String(hunt.hintsUsed)],
    ['Hearts left', hunt.mode.id === 'zen' ? '∞' : String(Math.max(0, hunt.hearts))],
    ['Time', formatClock(hunt.secondsUsed)],
  ];
  ctx.font = 'bold 19px Georgia, serif';
  lines.forEach(([label, value], i) => {
    const y = 176 + i * 31;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#b3a1d9';
    ctx.fillText(label, 384, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffe9b8';
    ctx.fillText(value, 658, y);
  });

  // what changed list
  roundedPanel(ctx, 716, 140, 520, 252, 16, 'rgba(44,30,71,0.9)');
  ctx.strokeStyle = '#5a4785';
  ctx.beginPath();
  ctx.roundRect(716, 140, 520, 252, 16);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('WHAT CHANGED IN THAT MINUTE', 744, 168);
  ctx.font = '15.5px Georgia, serif';
  hunt.differences.forEach((difference, i) => {
    const column = i < 7 ? 0 : 1;
    const row = i % 7;
    const x = 744 + column * 262;
    const y = 202 + row * 27;
    ctx.fillStyle = difference.found ? '#8fd6b4' : '#ff8a8a';
    ctx.fillText(difference.found ? '✓' : '✗', x, y);
    ctx.fillStyle = '#e6dcfa';
    const label = difference.label.length > 30 ? difference.label.slice(0, 29) + '…' : difference.label;
    ctx.fillText(label, x + 22, y);
  });

  // campaign strip: per-chapter stars
  roundedPanel(ctx, 120, 436, 1040, 150, 16, 'rgba(44,30,71,0.9)');
  ctx.strokeStyle = '#5a4785';
  ctx.beginPath();
  ctx.roundRect(120, 436, 1040, 150, 16);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('CAMPAIGN — ' + clearedCount(progress) + '/' + TOTAL_SCENES + ' SCENES · ★ ' + totalStars(progress) + ' · ' + campaignPercent(progress) + '%', 640, 468);
  CHAPTERS.forEach((chapter, i) => {
    const cx = 232 + i * 204;
    ctx.fillStyle = '#c9b8e8';
    ctx.font = 'bold 14.5px Georgia, serif';
    ctx.fillText(chapter.name.split('·')[1].trim(), cx, 502);
    ctx.fillStyle = '#ffb703';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('★ ' + chapterStars(progress, i), cx, 532);
    ctx.fillStyle = '#9a86c4';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(chapterDifferenceTotal(i) + ' changes', cx, 556);
  });

  // trophies earned
  const rows = achievementRows(progress, hunt).filter((row) => row.unlocked);
  ctx.fillStyle = '#c9b8e8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(rows.length
    ? 'Trophies: ' + rows.map((row) => row.icon + ' ' + row.name).join('   ·   ')
    : 'Trophies await sharp eyes…', 640, 626);
  ctx.fillStyle = '#7a68a4';
  ctx.font = '14.5px Georgia, serif';
  ctx.fillText(cleared
    ? 'Next scene hides ' + (SCENES[Math.min(hunt.sceneIndex + 1, TOTAL_SCENES - 1)].differences) + ' changes — smaller, sneakier.'
    : 'The unfound changes are marked ✗ above. One more look?', 640, 656);

  for (const button of endButtonRects()) {
    const primary = button.id === 'next';
    roundedPanel(ctx, button.x, button.y, button.w, button.h, 13, primary ? '#1d7a3a' : '#3a2a58');
    ctx.strokeStyle = primary ? '#8fd6b4' : '#6a559c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(button.x, button.y, button.w, button.h, 13);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2 + 1);
  }
  void LAYOUT;
}

export function drawPauseOverlay(ctx, hunt) {
  ctx.fillStyle = 'rgba(14,9,24,0.78)';
  ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);
  roundedPanel(ctx, 390, 240, 500, 320, 20, '#2c1e47');
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(390, 240, 500, 320, 20);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText('PAUSED', 640, 320);
  ctx.fillStyle = '#c9b8e8';
  ctx.font = '18px Georgia, serif';
  ctx.fillText(hunt.scene.name + ' · ' + huntFound(hunt) + ' found · ' + (hunt.differences.length - huntFound(hunt)) + ' to go', 640, 378);
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillStyle = '#8fd6b4';
  ctx.fillText('Press P or click PAUSE to keep hunting', 640, 440);
  ctx.fillStyle = '#9a86c4';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('H hint · M lens · R restart · arrows + Enter marks a change', 640, 492);
}
