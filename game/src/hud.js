// Heads-up display: title, the huge remaining counter, score, combo,
// hearts, hints, timer bar and the hunt buttons. The counter is the
// biggest thing on screen after the pictures themselves.
import { fillCircle, fillRect, roundedPanel, strokeLine } from './paint-primitives.js';
import { huntFound, huntRemaining, formatClock } from './state.js';
import { timerPressure } from './modes.js';
import { TOTAL_DIFFERENCES, TOTAL_SCENES } from './scenes-data.js';

export const LAYOUT = {
  width: 1280,
  height: 800,
  panelY: 166,
  panelW: 600,
  panelH: 560,
  leftPanelX: 24,
  rightPanelX: 656,
  footerY: 734,
};

export function panelRect(side) {
  return {
    x: side === 'left' ? LAYOUT.leftPanelX : LAYOUT.rightPanelX,
    y: LAYOUT.panelY,
    w: LAYOUT.panelW,
    h: LAYOUT.panelH,
  };
}

export function huntButtons() {
  return [
    { id: 'hint', label: 'HINT  [H]', x: 742, y: 106, w: 118, h: 42 },
    { id: 'magnifier', label: 'LENS  [M]', x: 868, y: 106, w: 118, h: 42 },
    { id: 'pause', label: 'PAUSE  [P]', x: 994, y: 106, w: 118, h: 42 },
    { id: 'restart', label: 'RESTART  [R]', x: 1120, y: 106, w: 136, h: 42 },
  ];
}

export function drawBackdrop(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, 0, LAYOUT.height);
  gradient.addColorStop(0, '#241536');
  gradient.addColorStop(0.55, '#1a1029');
  gradient.addColorStop(1, '#120b1e');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % LAYOUT.width;
    const y = (i * 97) % 150;
    fillCircle(ctx, x, y, 1.6, 'rgba(255,233,184,0.5)');
  }
}

export function drawTitleBlock(ctx, hunt) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 37px Georgia, serif';
  ctx.fillText('ONE MINUTE LATER', 24, 34);
  ctx.fillStyle = '#c9b8e8';
  ctx.font = 'bold 16.5px Georgia, serif';
  ctx.fillText(TOTAL_SCENES + ' scenes · ' + TOTAL_DIFFERENCES + ' changes between two moments', 26, 68);
  ctx.fillStyle = '#9a86c4';
  ctx.font = '15px Georgia, serif';
  const sceneLabel = 'Scene ' + (hunt.sceneIndex + 1) + ' of ' + TOTAL_SCENES + ' — ' + hunt.scene.name;
  ctx.fillText(sceneLabel, 26, 126);
  ctx.fillStyle = '#7a68a4';
  ctx.font = '13.5px Georgia, serif';
  ctx.fillText(hunt.mode.name + ' mode · ' + hunt.mode.blurb, 26, 146);
}

export function drawRemainingCounter(ctx, hunt, pulse) {
  const remaining = huntRemaining(hunt);
  const cx = 640;
  const wobble = remaining <= 3 && remaining > 0 ? Math.sin(pulse * 8) * 2 : 0;
  roundedPanel(ctx, cx - 118, 12 + wobble, 236, 80, 18, remaining === 0 ? '#1d7a3a' : '#c1121f');
  ctx.strokeStyle = '#ffe9b8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(cx - 118, 12 + wobble, 236, 80, 18);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText(remaining + ' LEFT', cx, 46 + wobble);
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText(huntFound(hunt) + ' of ' + hunt.differences.length + ' changes found', cx, 80 + wobble);
}

export function drawScoreBlock(ctx, hunt) {
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(hunt.score.toLocaleString('en-GB'), 1256, 30);
  ctx.fillStyle = '#9a86c4';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('SCORE', 1256, 54);
  // combo meter: a row of sparks that fills as the streak grows
  const combo = hunt.combo;
  ctx.fillStyle = combo >= 3 ? '#ffb703' : '#c9b8e8';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(combo > 1 ? 'COMBO x' + combo : 'COMBO —', 1256, 80);
  for (let i = 0; i < 8; i++) {
    fillCircle(ctx, 1250 - i * 17, 96, 5.5, i < Math.min(combo, 8) ? '#ffb703' : 'rgba(180,160,220,0.3)');
  }
}

export function drawHeartsAndHints(ctx, hunt) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 21px Georgia, serif';
  let x = 404;
  if (hunt.mode.id === 'zen') {
    ctx.fillStyle = '#8fd6b4';
    ctx.fillText('♥ ∞  ZEN', x, 133);
  } else {
    for (let i = 0; i < hunt.mode.hearts; i++) {
      ctx.fillStyle = i < hunt.hearts ? '#ff5964' : 'rgba(255,89,100,0.25)';
      ctx.fillText('♥', x + i * 26, 133);
    }
  }
  ctx.fillStyle = '#8fd8f2';
  ctx.font = 'bold 18px Georgia, serif';
  const hintsText = hunt.mode.id === 'zen' ? '✦ hints ∞' : '✦ hints ' + hunt.hintsLeft;
  ctx.fillText(hintsText, x + 92, 133);
  ctx.fillStyle = '#c9b8e8';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('mistakes ' + hunt.mistakes, x + 196, 133);
}

export function drawTimerBar(ctx, hunt, pulse) {
  const x = 404;
  const y = 146;
  const w = 322;
  roundedPanel(ctx, x, y, w, 16, 7, 'rgba(180,160,220,0.25)');
  if (hunt.mode.secondsPerScene === 0) {
    ctx.fillStyle = '#8fd6b4';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NO TIMER — TAKE YOUR TIME', x + w / 2, y + 7);
    return;
  }
  const fraction = Math.max(0, hunt.secondsLeft / hunt.mode.secondsPerScene);
  const pressure = timerPressure(hunt.secondsLeft, hunt.mode.secondsPerScene);
  const colour = pressure === 'critical'
    ? (Math.sin(pulse * 10) > 0 ? '#ff2333' : '#ff8a8a')
    : pressure === 'urgent' ? '#f77f00' : '#2ec4b6';
  if (fraction > 0) roundedPanel(ctx, x, y, Math.max(16, w * fraction), 16, 7, colour);
  ctx.fillStyle = '#10231c';
  ctx.font = 'bold 12.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('⏱ ' + formatClock(hunt.secondsLeft) + (pressure === 'critical' ? '  HURRY!' : ''), x + w / 2, y + 8.5);
}

export function drawProgressPips(ctx, hunt) {
  const total = hunt.differences.length;
  const startX = 404;
  for (let i = 0; i < total; i++) {
    const found = hunt.differences[i].found;
    fillCircle(ctx, startX + i * 24, 108, 8.5, found ? '#1d9e4b' : 'rgba(200,180,235,0.3)');
    if (found) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(startX + i * 24 - 4, 108);
      ctx.lineTo(startX + i * 24 - 1, 111.5);
      ctx.lineTo(startX + i * 24 + 5, 103.5);
      ctx.stroke();
    }
  }
}

export function drawHuntButtons(ctx, active) {
  for (const button of huntButtons()) {
    const isActive = active[button.id];
    roundedPanel(ctx, button.x, button.y, button.w, button.h, 11, isActive ? '#118ab2' : '#3a2a58');
    ctx.strokeStyle = isActive ? '#8fd8f2' : '#6a559c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(button.x, button.y, button.w, button.h, 11);
    ctx.stroke();
    ctx.fillStyle = '#f2e9ff';
    ctx.font = 'bold 15.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2 + 1);
  }
}

export function drawPanelFrame(ctx, side, label, sublabel) {
  const rect = panelRect(side);
  // frame is stroke-only: the painted scene underneath must stay visible
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 18;
  ctx.strokeStyle = '#0e0918';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.roundRect(rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8, 14);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = side === 'left' ? '#c9a86a' : '#8fd8f2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8, 14);
  ctx.stroke();
  // corner label chip: BEFORE / ONE MINUTE LATER
  ctx.font = 'bold 19px Georgia, serif';
  const labelW = ctx.measureText(label).width + 30;
  roundedPanel(ctx, rect.x + 12, rect.y + 12, labelW, 36, 10, 'rgba(18,11,30,0.86)');
  ctx.strokeStyle = side === 'left' ? '#c9a86a' : '#8fd8f2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(rect.x + 12, rect.y + 12, labelW, 36, 10);
  ctx.stroke();
  ctx.fillStyle = side === 'left' ? '#ffe9b8' : '#bdeaff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + 27, rect.y + 31);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = 'rgba(240,230,255,0.9)';
  ctx.fillText(sublabel, rect.x + 14, rect.y + rect.h - 16);
}

export function drawFooterStrip(ctx, hunt) {
  const y = LAYOUT.footerY;
  roundedPanel(ctx, 24, y, 1232, 54, 12, 'rgba(52,38,84,0.85)');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#c9b8e8';
  ctx.font = '15.5px Georgia, serif';
  ctx.fillText('Click a change in either picture · arrows + Enter for keyboard · H hint · M lens · P pause', 44, y + 18);
  ctx.fillStyle = hunt.lastFoundLabel ? '#8fd6b4' : '#7a68a4';
  ctx.font = 'bold 16px Georgia, serif';
  const ticker = hunt.lastFoundLabel
    ? 'Found: ' + hunt.lastFoundLabel + '  ·  ' + huntRemaining(hunt) + ' still hiding'
    : 'Same place, one minute apart — what moved, changed colour, or vanished?';
  ctx.fillText(ticker, 44, y + 40);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9a86c4';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('wrong click = −40 and a heart', 1236, y + 27);
}

export function drawCrosshair(ctx, x, y) {
  ctx.strokeStyle = 'rgba(255,231,120,0.95)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y, 17, 0, Math.PI * 2);
  ctx.stroke();
  strokeLine(ctx, x - 26, y, x - 10, y, 'rgba(255,231,120,0.95)', 2.6);
  strokeLine(ctx, x + 10, y, x + 26, y, 'rgba(255,231,120,0.95)', 2.6);
  strokeLine(ctx, x, y - 26, x, y - 10, 'rgba(255,231,120,0.95)', 2.6);
  strokeLine(ctx, x, y + 10, x, y + 26, 'rgba(255,231,120,0.95)', 2.6);
  fillRect(ctx, x - 1.5, y - 1.5, 3, 3, '#ffe74c');
}

export function drawFloatingScore(ctx, x, y, points, age) {
  const alpha = Math.max(0, 1 - age * 0.9);
  ctx.fillStyle = 'rgba(255,231,120,' + alpha.toFixed(2) + ')';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('+' + points, x, y - age * 46);
}
