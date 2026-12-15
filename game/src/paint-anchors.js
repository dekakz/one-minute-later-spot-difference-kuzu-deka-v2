// Difference fixtures: each planted change is a small, plausible object —
// a lantern, a flag, a crate stack — drawn in its before state on the left
// panel and its after state on the right. Sizes stay modest (about 70px in
// a 600px panel) so changes are fair to find but never giant swaps.
import {
  fillCircle, fillEllipse, fillRect, roundedPanel, strokeLine,
  drawBird, drawCrate, drawMoon, drawPaperLantern, drawPerson, drawStar,
} from './paint-primitives.js';
import { makeRng } from './rng.js';

function drawLanternColour(ctx, x, y, colour) {
  strokeLine(ctx, x - 44, y - 46, x + 44, y - 46, 'rgba(30,24,44,0.85)', 2.4);
  strokeLine(ctx, x, y - 46, x, y - 26, 'rgba(30,24,44,0.85)', 2.4);
  drawPaperLantern(ctx, x - 34, y - 30, 10, '#ffd166');
  drawPaperLantern(ctx, x + 34, y - 30, 10, '#ff8fa3');
  drawPaperLantern(ctx, x, y, 21, colour);
}

function drawFlagPattern(ctx, x, y, pattern) {
  strokeLine(ctx, x - 26, y + 42, x - 26, y - 48, '#4a3a2e', 5);
  fillCircle(ctx, x - 26, y - 50, 5, '#ffd166');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 46);
  ctx.quadraticCurveTo(x + 14, y - 54, x + 44, y - 40);
  ctx.quadraticCurveTo(x + 14, y - 28, x - 24, y - 18);
  ctx.closePath();
  ctx.clip();
  if (pattern === 'stripes') {
    fillRect(ctx, x - 26, y - 56, 76, 12, '#e63946');
    fillRect(ctx, x - 26, y - 44, 76, 12, '#f7f0dd');
    fillRect(ctx, x - 26, y - 32, 76, 14, '#2471a3');
  } else {
    fillRect(ctx, x - 26, y - 56, 76, 40, '#2a9d8f');
    for (const [dx, dy] of [[-8, -42], [12, -34], [30, -44], [2, -26], [24, -24]]) {
      fillCircle(ctx, x + dx, y + dy, 5.5, '#ffe74c');
    }
  }
  ctx.restore();
}

function drawBirdsOnWire(ctx, x, y, count) {
  ctx.strokeStyle = 'rgba(30,30,44,0.9)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 52, y - 16);
  ctx.quadraticCurveTo(x, y + 6, x + 52, y - 16);
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const bx = x - 36 + i * 18;
    const by = y - 4 + Math.abs(i - 2) * -2;
    fillEllipse(ctx, bx, by, 8, 6, '#33415c');
    fillCircle(ctx, bx + 7, by - 5, 4.4, '#33415c');
    strokeLine(ctx, bx - 7, by, bx - 15, by + 7, '#33415c', 3);
    fillCircle(ctx, bx + 8, by - 6, 1.4, '#ffd166');
  }
}

function drawKiteTail(ctx, x, y, bows) {
  ctx.fillStyle = '#ef476f';
  ctx.beginPath();
  ctx.moveTo(x, y - 34);
  ctx.lineTo(x + 24, y - 6);
  ctx.lineTo(x, y + 22);
  ctx.lineTo(x - 24, y - 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.moveTo(x, y - 34);
  ctx.lineTo(x + 24, y - 6);
  ctx.lineTo(x, y - 6);
  ctx.closePath();
  ctx.fill();
  strokeLine(ctx, x, y - 6, x, y + 22, 'rgba(60,30,40,0.6)', 2);
  for (let i = 0; i < bows; i++) {
    const bx = x + Math.sin(i * 1.4) * 10;
    const by = y + 30 + i * 11;
    fillEllipse(ctx, bx - 6, by, 6, 3.6, i % 2 ? '#118ab2' : '#06d6a0');
    fillEllipse(ctx, bx + 6, by, 6, 3.6, i % 2 ? '#06d6a0' : '#118ab2');
  }
}

function drawClockHands(ctx, x, y, hour) {
  fillRect(ctx, x - 5, y - 52, 10, 16, '#4a3428');
  fillCircle(ctx, x, y, 31, '#f7f0dd');
  ctx.strokeStyle = '#4a3428';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x, y, 31, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    fillCircle(ctx, x + Math.sin(a) * 24, y - Math.cos(a) * 24, 2.2, '#4a3428');
  }
  const hourAngle = (hour / 12) * Math.PI * 2;
  strokeLine(ctx, x, y, x + Math.sin(hourAngle) * 16, y - Math.cos(hourAngle) * 16, '#22203a', 5);
  strokeLine(ctx, x, y, x, y - 24, '#c0392b', 3.4);
  fillCircle(ctx, x, y, 3.6, '#22203a');
}

function drawBuntingOrder(ctx, x, y, order) {
  const warm = ['#e63946', '#ffb703', '#f77f00', '#ef476f'];
  const cool = ['#118ab2', '#06d6a0', '#7b2cbf', '#2ec4b6'];
  const colours = order === 'warm' ? warm : cool;
  ctx.strokeStyle = 'rgba(30,24,44,0.85)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x - 52, y - 26);
  ctx.quadraticCurveTo(x, y - 4, x + 52, y - 26);
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7;
    const px = x - 52 + t * 104;
    const py = y - 26 + Math.sin(t * Math.PI) * 15;
    ctx.fillStyle = colours[i % colours.length];
    ctx.beginPath();
    ctx.moveTo(px - 8, py);
    ctx.lineTo(px + 8, py);
    ctx.lineTo(px, py + 19);
    ctx.closePath();
    ctx.fill();
  }
}

function drawWindowLight(ctx, x, y, state) {
  fillRect(ctx, x - 34, y - 42, 68, 84, '#8a6a52');
  fillRect(ctx, x - 34, y - 42, 68, 8, '#6e523e');
  const lit = state === 'lit';
  fillRect(ctx, x - 20, y - 28, 40, 52, lit ? '#ffd98a' : '#2e3a56');
  strokeLine(ctx, x, y - 28, x, y + 24, '#5c4433', 4);
  strokeLine(ctx, x - 20, y - 2, x + 20, y - 2, '#5c4433', 4);
  if (lit) {
    fillCircle(ctx, x - 10, y + 8, 7, '#c77d3a');
    fillRect(ctx, x + 6, y - 20, 9, 16, '#a9714b');
  } else {
    drawMoon(ctx, x + 8, y - 14, 8, '#e8ecf4', '#2e3a56');
  }
  fillRect(ctx, x - 24, y + 24, 48, 7, '#6e523e');
  for (const dx of [-16, -5, 6, 17]) fillCircle(ctx, x + dx, y + 22, 4.4, '#ef476f');
}

function drawSignDigit(ctx, x, y, digit) {
  strokeLine(ctx, x - 26, y + 44, x - 26, y - 20, '#4a3428', 5);
  strokeLine(ctx, x + 26, y + 44, x + 26, y - 20, '#4a3428', 5);
  roundedPanel(ctx, x - 40, y - 42, 80, 58, 6, '#3a2a4a');
  ctx.strokeStyle = '#ffe9b8';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 35, y - 37, 70, 48);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ONLY', x, y - 27);
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(digit + '¢', x, y + 2);
}

function drawAwningStripe(ctx, x, y, direction) {
  fillRect(ctx, x - 42, y + 2, 84, 44, '#7a5c42');
  fillRect(ctx, x - 34, y + 12, 68, 26, '#4a3a30');
  for (let i = 0; i < 6; i++) {
    fillCircle(ctx, x - 26 + i * 11, y + 30, 5.4, ['#ef476f', '#ffd166', '#06d6a0'][i % 3]);
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 48, y - 38, 96, 34);
  ctx.clip();
  if (direction === 'vertical') {
    for (let i = 0; i < 8; i++) fillRect(ctx, x - 48 + i * 12, y - 38, 12, 34, i % 2 ? '#f7f0dd' : '#c0392b');
  } else {
    for (let i = 0; i < 4; i++) fillRect(ctx, x - 48, y - 38 + i * 9, 96, 9, i % 2 ? '#f7f0dd' : '#c0392b');
  }
  ctx.restore();
  for (let i = 0; i < 8; i++) fillCircle(ctx, x - 42 + i * 12, y - 4, 6, i % 2 ? '#f7f0dd' : '#c0392b');
}

function drawDoorColour(ctx, x, y, colour) {
  fillRect(ctx, x - 36, y - 48, 72, 96, '#9a7a5c');
  fillRect(ctx, x - 36, y - 48, 72, 9, '#7a5f45');
  roundedPanel(ctx, x - 19, y - 34, 38, 82, 16, colour);
  strokeLine(ctx, x, y - 30, x, y + 46, 'rgba(30,24,30,0.4)', 3);
  fillCircle(ctx, x + 11, y + 8, 3.6, '#ffd166');
  fillCircle(ctx, x, y - 18, 9, '#ffe9b8');
  ctx.strokeStyle = 'rgba(30,24,30,0.5)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(x, y - 18, 9, 0, Math.PI * 2);
  ctx.stroke();
  fillRect(ctx, x - 30, y + 44, 60, 6, '#6e523e');
}

function drawBalloonBunch(ctx, x, y, count) {
  const spots = [[-22, -26], [0, -38], [22, -26], [-11, -12], [13, -10]];
  const colours = ['#ef476f', '#ffd166', '#118ab2', '#06d6a0', '#c77dff'];
  for (let i = 0; i < count; i++) {
    const [dx, dy] = spots[i];
    strokeLine(ctx, x, y + 44, x + dx, y + dy + 20, 'rgba(40,30,50,0.7)', 1.8);
    fillEllipse(ctx, x + dx, y + dy, 15, 19, colours[i]);
    fillEllipse(ctx, x + dx - 5, y + dy - 7, 4.6, 7, 'rgba(255,255,255,0.55)');
  }
  fillCircle(ctx, x, y + 46, 5, '#4a3428');
}

function drawPosterShape(ctx, x, y, shape) {
  fillRect(ctx, x - 38, y - 46, 76, 92, '#6a5a78');
  roundedPanel(ctx, x - 29, y - 38, 58, 76, 4, '#fdf3d8');
  if (shape === 'star') drawStar(ctx, x, y - 12, 20, '#f4a261');
  else drawMoon(ctx, x, y - 12, 18, '#5a6aa8', '#fdf3d8');
  ctx.fillStyle = '#3a2a4a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TONIGHT', x, y + 20);
  ctx.font = '11px Georgia, serif';
  ctx.fillText('at seven', x, y + 33);
}

function drawCrateCount(ctx, x, y, count) {
  drawCrate(ctx, x - 40, y + 6, 38, '#b07a45');
  drawCrate(ctx, x - 2, y + 6, 38, '#9a6a3a');
  if (count >= 3) drawCrate(ctx, x - 21, y - 32, 38, '#c08a52');
  fillCircle(ctx, x - 24, y + 2, 7, '#e63946');
  fillCircle(ctx, x + 14, y + 2, 7, '#ffb703');
  if (count >= 3) fillCircle(ctx, x - 4, y - 36, 7, '#06d6a0');
}

function drawFlowerColour(ctx, x, y, colour) {
  const rng = makeRng(4242);
  ctx.fillStyle = '#b5522f';
  ctx.beginPath();
  ctx.moveTo(x - 20, y + 12);
  ctx.lineTo(x + 20, y + 12);
  ctx.lineTo(x + 15, y + 46);
  ctx.lineTo(x - 15, y + 46);
  ctx.closePath();
  ctx.fill();
  fillRect(ctx, x - 21, y + 6, 42, 9, '#8c3d22');
  for (let i = 0; i < 8; i++) {
    const fx = x - 26 + i * 7.5 + (rng() - 0.5) * 6;
    const fy = y - 16 - rng() * 22;
    strokeLine(ctx, x, y + 8, fx, fy, '#2e7d32', 2.6);
    fillCircle(ctx, fx, fy, 8.4, colour);
    fillCircle(ctx, fx, fy, 3, '#fff3b0');
  }
}

function drawHatPerson(ctx, x, y, hatColour) {
  const rng = makeRng(777);
  drawPerson(ctx, rng, x, y + 46, 86, { hat: hatColour, cloth: '#2471a3', bagColour: '#c0392b' });
}

function drawScarfPerson(ctx, x, y, scarfColour) {
  const rng = makeRng(888);
  drawPerson(ctx, rng, x, y + 46, 86, { hat: '#5c4033', cloth: '#7d3c98', scarf: scarfColour, bag: false });
  fillCircle(ctx, x + 30, y - 34, 4, '#ffd166');
  fillCircle(ctx, x + 42, y - 48, 3.2, '#ffd166');
}

function drawBottleRow(ctx, x, y, count) {
  fillRect(ctx, x - 48, y + 26, 96, 8, '#6e4f35');
  strokeLine(ctx, x - 42, y + 34, x - 42, y + 48, '#4a3428', 5);
  strokeLine(ctx, x + 42, y + 34, x + 42, y + 48, '#4a3428', 5);
  const colours = ['#2a9d8f', '#e76f51', '#e9c46a', '#457b9d', '#9d4edd', '#ef476f'];
  for (let i = 0; i < count; i++) {
    const bx = x - 38 + i * 15.5;
    fillRect(ctx, bx, y - 8, 11, 34, colours[i]);
    fillRect(ctx, bx + 3, y - 20, 5, 13, colours[i]);
    fillRect(ctx, bx + 1.5, y + 4, 8, 11, '#fdf3d8');
  }
}

function drawUmbrellaState(ctx, x, y, state) {
  strokeLine(ctx, x, y + 48, x, y - 6, '#4a3428', 5);
  if (state === 'open') {
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#f7f0dd' : '#e63946';
      ctx.beginPath();
      ctx.moveTo(x, y - 42);
      ctx.arc(x, y - 6, 52, Math.PI + (i * Math.PI) / 6, Math.PI + ((i + 1) * Math.PI) / 6);
      ctx.closePath();
      ctx.fill();
    }
    fillCircle(ctx, x, y - 46, 4.4, '#ffd166');
  } else {
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.moveTo(x, y - 48);
    ctx.quadraticCurveTo(x + 15, y - 6, x + 7, y + 26);
    ctx.lineTo(x - 7, y + 26);
    ctx.quadraticCurveTo(x - 15, y - 6, x, y - 48);
    ctx.closePath();
    ctx.fill();
    fillRect(ctx, x - 8, y + 2, 16, 6, '#f7f0dd');
  }
  fillEllipse(ctx, x, y + 50, 26, 5, 'rgba(30,24,40,0.25)');
}

function drawBucketColour(ctx, x, y, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 16);
  ctx.lineTo(x + 24, y - 16);
  ctx.lineTo(x + 18, y + 40);
  ctx.lineTo(x - 18, y + 40);
  ctx.closePath();
  ctx.fill();
  fillEllipse(ctx, x, y - 16, 24, 7, 'rgba(255,255,255,0.5)');
  ctx.strokeStyle = '#4a4a5a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y - 16, 22, Math.PI, 0);
  ctx.stroke();
  fillCircle(ctx, x - 8, y + 8, 6, 'rgba(255,255,255,0.35)');
  drawCrate(ctx, x + 26, y + 8, 32, '#b07a45');
}

function drawCatTail(ctx, x, y, side) {
  fillEllipse(ctx, x, y + 50, 34, 6, 'rgba(30,24,40,0.22)');
  fillEllipse(ctx, x, y + 26, 30, 20, '#e8913a');
  fillCircle(ctx, x - 24, y + 8, 16, '#e8913a');
  ctx.fillStyle = '#e8913a';
  for (const dx of [-34, -16]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y - 2);
    ctx.lineTo(x + dx + 5, y - 16);
    ctx.lineTo(x + dx + 11, y - 2);
    ctx.closePath();
    ctx.fill();
  }
  fillCircle(ctx, x - 29, y + 6, 2.6, '#22203a');
  fillCircle(ctx, x - 18, y + 6, 2.6, '#22203a');
  strokeLine(ctx, x - 24, y + 14, x - 24, y + 17, '#c0392b', 2.4);
  for (const dx of [-12, 2, 16]) strokeLine(ctx, x + dx, y + 10, x + dx, y + 26, '#c46a1e', 4);
  ctx.strokeStyle = '#e8913a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (side === 'left') {
    ctx.moveTo(x + 26, y + 34);
    ctx.quadraticCurveTo(x + 52, y + 26, x + 46, y - 6);
  } else {
    ctx.moveTo(x + 26, y + 34);
    ctx.quadraticCurveTo(x + 54, y + 44, x + 58, y + 16);
  }
  ctx.stroke();
  strokeLine(ctx, x - 14, y + 42, x - 14, y + 52, '#c46a1e', 6);
  strokeLine(ctx, x + 12, y + 42, x + 12, y + 52, '#c46a1e', 6);
}

const ANCHOR_PAINTERS = {
  lanternColour: drawLanternColour,
  flagPattern: drawFlagPattern,
  birdsOnWire: drawBirdsOnWire,
  kiteTail: drawKiteTail,
  clockHands: drawClockHands,
  buntingOrder: drawBuntingOrder,
  windowLight: drawWindowLight,
  signDigit: drawSignDigit,
  awningStripe: drawAwningStripe,
  doorColour: drawDoorColour,
  balloonBunch: drawBalloonBunch,
  posterShape: drawPosterShape,
  crateCount: drawCrateCount,
  flowerColour: drawFlowerColour,
  hatColour: drawHatPerson,
  bottleRow: drawBottleRow,
  umbrellaState: drawUmbrellaState,
  bucketColour: drawBucketColour,
  scarfColour: drawScarfPerson,
  catTail: drawCatTail,
};

// Draw one difference fixture centred at panel pixel (x, y) in the given
// state ('before' for the left panel, 'after' for the right).
export function drawDifferenceFixture(ctx, difference, x, y, side) {
  const painter = ANCHOR_PAINTERS[difference.kind];
  if (painter) painter(ctx, x, y, side === 'before' ? difference.before : difference.after);
}

export function drawFoundRing(ctx, x, y, radius, pulse) {
  const r = radius + Math.sin(pulse * 6) * 2;
  ctx.strokeStyle = '#ffe74c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#1d7a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, r - 5, 0, Math.PI * 2);
  ctx.stroke();
  fillCircle(ctx, x + r * 0.72, y - r * 0.72, 13, '#1d9e4b');
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + r * 0.72 - 6, y - r * 0.72);
  ctx.lineTo(x + r * 0.72 - 1.5, y - r * 0.72 + 5);
  ctx.lineTo(x + r * 0.72 + 7, y - r * 0.72 - 6);
  ctx.stroke();
}

export function drawHintRing(ctx, x, y, radius, pulse) {
  const r = radius + 8 + Math.sin(pulse * 7) * 6;
  ctx.strokeStyle = 'rgba(80,220,255,0.95)';
  ctx.lineWidth = 5;
  ctx.setLineDash([12, 9]);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  fillCircle(ctx, x, y - r - 14, 11, '#118ab2');
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', x, y - r - 13);
}

export function drawMissMark(ctx, x, y, age) {
  const alpha = Math.max(0, 1 - age * 1.4);
  ctx.strokeStyle = 'rgba(230,57,70,' + alpha.toFixed(2) + ')';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const s = 17;
  ctx.beginPath();
  ctx.moveTo(x - s, y - s);
  ctx.lineTo(x + s, y + s);
  ctx.moveTo(x + s, y - s);
  ctx.lineTo(x - s, y + s);
  ctx.stroke();
}
