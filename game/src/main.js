// ONE MINUTE LATER — boot, screens, render loop and hunt interactions.
// Two pictures of the same place, one minute apart: click every change.
import { SCENES, TOTAL_SCENES } from './scenes-data.js';
import { differenceAt } from './differences.js';
import { paintScenePanel, PANEL_W, PANEL_H } from './paint-scene.js';
import { drawFoundRing, drawHintRing, drawMissMark } from './paint-anchors.js';
import {
  LAYOUT, drawBackdrop, drawCrosshair, drawFloatingScore, drawFooterStrip,
  drawHeartsAndHints, drawHuntButtons, drawPanelFrame, drawProgressPips,
  drawRemainingCounter, drawScoreBlock, drawTimerBar, drawTitleBlock,
  huntButtons, panelRect,
} from './hud.js';
import { drawChapterMapScreen, drawEndScreen, drawPauseOverlay, endButtonRects, modeCardRects, sceneNodeRects } from './screens.js';
import { drawMagnifierLens } from './magnifier.js';
import { attachInput, buttonAtPoint, moveCrosshair, panelAtPoint } from './input.js';
import { createHunt, huntRemaining, registerFind, registerMiss, tickHuntClock, useHint } from './state.js';
import { freshProgress, isSceneUnlocked, loadProgress, recordClear } from './campaign.js';
import {
  ensureAudio, playButtonClick, playFoundChime, playHintPing, playMissBuzz,
  playSceneClearFanfare, playTickTock,
} from './audio.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const game = {
  screen: 'map', // map | hunt | end
  modeId: 'campaign',
  progress: loadProgress(),
  hunt: null,
  starsEarned: 0,
  paused: false,
  magnifierOn: false,
  pointer: { x: 900, y: 420 },
  pointerInPanel: null,
  crosshair: { side: 'left', x: 320, y: 430 },
  crosshairVisible: false,
  missMarks: [],
  floatingScores: [],
  endTimer: 0,
  recordedClear: false,
  lastTickSecond: -1,
  frozenClock: false,
  pulse: 0,
};

const panelCanvases = { left: document.createElement('canvas'), right: document.createElement('canvas') };
panelCanvases.left.width = PANEL_W;
panelCanvases.left.height = PANEL_H;
panelCanvases.right.width = PANEL_W;
panelCanvases.right.height = PANEL_H;

function renderPanels() {
  paintScenePanel(panelCanvases.left.getContext('2d'), game.hunt.scene, game.hunt.differences, 'before');
  paintScenePanel(panelCanvases.right.getContext('2d'), game.hunt.scene, game.hunt.differences, 'after');
}

function startHunt(sceneIndex, modeId) {
  game.hunt = createHunt(sceneIndex, modeId || game.modeId);
  game.modeId = game.hunt.modeId;
  game.screen = 'hunt';
  game.paused = false;
  game.magnifierOn = false;
  game.missMarks = [];
  game.floatingScores = [];
  game.endTimer = 0;
  game.recordedClear = false;
  game.lastTickSecond = -1;
  renderPanels();
}

function finishToEndScreen() {
  const hunt = game.hunt;
  if (!hunt.failed && !game.recordedClear) {
    game.starsEarned = recordClear(game.progress, hunt.sceneIndex, {
      mistakes: hunt.mistakes,
      hintsUsed: hunt.hintsUsed,
      secondsUsed: hunt.secondsUsed,
      secondsAllowed: hunt.mode.secondsPerScene,
      score: hunt.score,
    });
    game.progress.bestCombo = Math.max(game.progress.bestCombo, hunt.bestCombo);
    game.recordedClear = true;
  }
  game.screen = 'end';
}

function markAtPoint(point) {
  const hunt = game.hunt;
  if (!hunt || hunt.finished || game.paused) return;
  const hit = panelAtPoint(point);
  if (!hit) return;
  ensureAudio();
  const difference = differenceAt(hunt.differences, hit.fx, hit.fy);
  if (difference) {
    const points = registerFind(hunt, difference);
    playFoundChime(hunt.combo);
    for (const side of ['left', 'right']) {
      const rect = panelRect(side);
      game.floatingScores.push({
        x: rect.x + difference.x * rect.w,
        y: rect.y + difference.y * rect.h - 44,
        points,
        age: 0,
      });
    }
    if (hunt.finished) {
      playSceneClearFanfare();
      game.endTimer = 1.15;
    }
  } else {
    registerMiss(hunt);
    playMissBuzz();
    game.missMarks.push({ x: point.x, y: point.y, age: 0 });
    if (hunt.finished) game.endTimer = 1.15;
  }
}

function activateHuntButton(id) {
  ensureAudio();
  playButtonClick();
  if (id === 'hint') {
    const target = useHint(game.hunt);
    if (target) playHintPing();
  } else if (id === 'magnifier') {
    game.magnifierOn = !game.magnifierOn;
  } else if (id === 'pause') {
    game.paused = !game.paused;
  } else if (id === 'restart') {
    startHunt(game.hunt.sceneIndex, game.hunt.modeId);
  }
}

function handleClick(point) {
  game.pointer = point;
  if (game.screen === 'map') {
    const modeCard = buttonAtPoint(modeCardRects(), point);
    if (modeCard) {
      game.modeId = modeCard.id;
      playButtonClick();
      return;
    }
    for (const node of sceneNodeRects()) {
      if (Math.hypot(point.x - node.x, point.y - node.y + 8) <= node.r + 6) {
        if (isSceneUnlocked(game.progress, node.sceneIndex)) {
          playButtonClick();
          startHunt(node.sceneIndex, game.modeId);
        }
        return;
      }
    }
    return;
  }
  if (game.screen === 'end') {
    const button = buttonAtPoint(endButtonRects(), point);
    if (!button) return;
    playButtonClick();
    if (button.id === 'next') {
      const next = Math.min(game.hunt.sceneIndex + 1, TOTAL_SCENES - 1);
      startHunt(next, game.modeId);
    } else if (button.id === 'replay') {
      startHunt(game.hunt.sceneIndex, game.modeId);
    } else {
      game.screen = 'map';
    }
    return;
  }
  // hunt screen
  const button = buttonAtPoint(huntButtons(), point);
  if (button) {
    activateHuntButton(button.id);
    return;
  }
  if (game.paused) {
    game.paused = false;
    return;
  }
  markAtPoint(point);
}

function handleKey(key) {
  if (game.screen !== 'hunt') {
    if (key === 'enter' && game.screen === 'map') startHunt(0, game.modeId);
    return;
  }
  if (key === 'h') activateHuntButton('hint');
  else if (key === 'm') activateHuntButton('magnifier');
  else if (key === 'p' || key === 'escape') activateHuntButton('pause');
  else if (key === 'r') activateHuntButton('restart');
  else if (key.startsWith('arrow') || key === 'tab') {
    game.crosshairVisible = true;
    moveCrosshair(game.crosshair, key, key === 'tab' ? 0 : 22);
  } else if (key === 'enter' || key === ' ') {
    game.crosshairVisible = true;
    markAtPoint({ x: game.crosshair.x, y: game.crosshair.y });
  }
}

function drawHuntScreen() {
  const hunt = game.hunt;
  drawBackdrop(ctx);
  drawTitleBlock(ctx, hunt);
  drawRemainingCounter(ctx, hunt, game.pulse);
  drawScoreBlock(ctx, hunt);
  drawProgressPips(ctx, hunt);
  drawHeartsAndHints(ctx, hunt);
  drawTimerBar(ctx, hunt, game.pulse);
  drawHuntButtons(ctx, { magnifier: game.magnifierOn, pause: game.paused });
  for (const side of ['left', 'right']) {
    const rect = panelRect(side);
    ctx.drawImage(panelCanvases[side], rect.x, rect.y);
    drawPanelFrame(ctx, side,
      side === 'left' ? 'BEFORE' : 'ONE MINUTE LATER',
      side === 'left' ? hunt.scene.name + ' · as it was' : 'same place · ' + huntRemaining(hunt) + ' changes still hiding');
  }
  // found rings mirrored on both panels, hint ring, miss marks
  for (const difference of hunt.differences) {
    if (!difference.found) continue;
    for (const side of ['left', 'right']) {
      const rect = panelRect(side);
      drawFoundRing(ctx, rect.x + difference.x * rect.w, rect.y + difference.y * rect.h, 40, game.pulse);
    }
  }
  if (hunt.hintTargetId >= 0) {
    const target = hunt.differences[hunt.hintTargetId];
    for (const side of ['left', 'right']) {
      const rect = panelRect(side);
      drawHintRing(ctx, rect.x + target.x * rect.w, rect.y + target.y * rect.h, 42, game.pulse);
    }
  }
  for (const mark of game.missMarks) drawMissMark(ctx, mark.x, mark.y, mark.age);
  for (const floater of game.floatingScores) drawFloatingScore(ctx, floater.x, floater.y, floater.points, floater.age);
  if (game.crosshairVisible && !game.paused) drawCrosshair(ctx, game.crosshair.x, game.crosshair.y);
  drawFooterStrip(ctx, hunt);
  if (game.magnifierOn && game.pointerInPanel && !game.paused) {
    drawMagnifierLens(ctx, panelCanvases[game.pointerInPanel], panelRect(game.pointerInPanel), game.pointer);
  }
  if (game.paused) drawPauseOverlay(ctx, hunt);
}

function drawFrame() {
  if (game.screen === 'map') {
    drawChapterMapScreen(ctx, game.progress, game.modeId, game.hunt);
  } else if (game.screen === 'end') {
    drawEndScreen(ctx, game.hunt, game.progress, game.starsEarned);
  } else {
    drawHuntScreen();
  }
}

let lastTimestamp = performance.now();
function frameLoop(timestamp) {
  const delta = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  game.pulse += delta;
  if (game.screen === 'hunt' && !game.paused && !game.frozenClock) {
    const hunt = game.hunt;
    if (!hunt.finished) {
      const event = tickHuntClock(hunt, delta);
      const wholeSecond = Math.ceil(hunt.secondsLeft);
      if (hunt.mode.secondsPerScene > 0 && wholeSecond <= 5 && wholeSecond >= 1 && wholeSecond !== game.lastTickSecond) {
        game.lastTickSecond = wholeSecond;
        playTickTock();
      }
      if (event === 'timeout') game.endTimer = 1.15;
    } else if (game.endTimer > 0) {
      game.endTimer -= delta;
      if (game.endTimer <= 0) finishToEndScreen();
    }
  }
  for (const mark of game.missMarks) mark.age += delta;
  game.missMarks = game.missMarks.filter((mark) => mark.age < 0.8);
  for (const floater of game.floatingScores) floater.age += delta;
  game.floatingScores = game.floatingScores.filter((floater) => floater.age < 1.1);
  drawFrame();
  requestAnimationFrame(frameLoop);
}

// ---- deterministic screenshot states (?shot=1..4) ----
function presetProgress(clearedThrough) {
  const progress = freshProgress();
  for (let i = 0; i <= clearedThrough; i++) {
    progress.cleared[i] = { stars: i % 3 === 0 ? 2 : 3, bestScore: 1800 + i * 140, bestSeconds: 96 + i * 7 };
    progress.totalFound += SCENES[i].differences;
  }
  progress.bestCombo = 7;
  progress.scenesPlayed = clearedThrough + 1;
  return progress;
}

function markFound(hunt, count) {
  let marked = 0;
  for (const difference of hunt.differences) {
    if (marked >= count) break;
    difference.found = true;
    marked += 1;
  }
  hunt.foundThisScene = marked;
}

function applyShotState(shot) {
  game.frozenClock = true;
  if (shot === '1') {
    // Cover: Night Market Lanterns mid-hunt, 6 found rings, 6 still hiding.
    game.progress = presetProgress(15);
    startHunt(16, 'campaign');
    markFound(game.hunt, 6);
    game.hunt.score = 1475;
    game.hunt.combo = 4;
    game.hunt.bestCombo = 6;
    game.hunt.hearts = 2;
    game.hunt.hintsLeft = 2;
    game.hunt.mistakes = 1;
    game.hunt.secondsLeft = 137;
    game.hunt.lastFoundLabel = game.hunt.differences[5].label;
  } else if (shot === '2') {
    game.progress = presetProgress(9);
    game.hunt = createHunt(10, 'campaign');
    game.screen = 'map';
    game.modeId = 'campaign';
  } else if (shot === '3') {
    // Hint ring + magnifier lens over the Carousel Corner.
    game.progress = presetProgress(16);
    startHunt(17, 'campaign');
    markFound(game.hunt, 3);
    game.hunt.score = 825;
    game.hunt.combo = 3;
    game.hunt.hearts = 3;
    game.hunt.hintsLeft = 1;
    game.hunt.hintsUsed = 2;
    game.hunt.secondsLeft = 96;
    game.hunt.lastFoundLabel = game.hunt.differences[2].label;
    const unfound = game.hunt.differences.filter((d) => !d.found);
    // hint ring on a mid-picture change; lens over another, away from edges
    const hintTarget = unfound.find((d) => d.y > 0.3 && d.y < 0.75) || unfound[0];
    game.hunt.hintTargetId = hintTarget.id;
    game.hunt.hintSecondsLeft = 3;
    const lensTarget = unfound.find((d) => d !== hintTarget && d.x > 0.3 && d.x < 0.72 && d.y > 0.35 && d.y < 0.8)
      || unfound[unfound.length - 1];
    const rect = panelRect('right');
    game.magnifierOn = true;
    game.pointerInPanel = 'right';
    game.pointer = { x: rect.x + lensTarget.x * rect.w, y: rect.y + lensTarget.y * rect.h };
  } else if (shot === '4') {
    game.progress = presetProgress(16);
    startHunt(16, 'campaign');
    markFound(game.hunt, game.hunt.differences.length);
    game.hunt.score = 3240;
    game.hunt.combo = 9;
    game.hunt.bestCombo = 9;
    game.hunt.hearts = 3;
    game.hunt.hintsLeft = 3;
    game.hunt.hintsUsed = 0;
    game.hunt.mistakes = 0;
    game.hunt.secondsUsed = 118;
    game.hunt.secondsLeft = 122;
    game.hunt.finished = true;
    game.hunt.clearedClean = true;
    game.starsEarned = 3;
    game.recordedClear = true;
    game.screen = 'end';
  }
}

attachInput(canvas, {
  onMove: (point) => {
    game.pointer = point;
    const hit = panelAtPoint(point);
    game.pointerInPanel = hit ? hit.side : null;
  },
  onClick: handleClick,
  onKey: handleKey,
});

const shotParam = new URLSearchParams(window.location.search).get('shot');
if (shotParam) applyShotState(shotParam);
else game.screen = 'map';

// Small handle for automated play-testing; harmless in normal play.
window.__oneMinuteLater = {
  game,
  startHunt,
  summary: () => ({
    screen: game.screen,
    scene: game.hunt ? game.hunt.scene.name : null,
    remaining: game.hunt ? huntRemaining(game.hunt) : null,
    score: game.hunt ? game.hunt.score : null,
  }),
};

void LAYOUT;
requestAnimationFrame(frameLoop);
