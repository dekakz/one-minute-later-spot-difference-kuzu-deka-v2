// Scene composer: paints one dense, layered place — sky, landmark, houses,
// stalls, trees, lamps, crowds and props — from the scene seed. Both panels
// run this with the same seed; only the difference fixtures change side.
import { makeRng, rngInt, rngPick, rngRange } from './rng.js';
import {
  CLOTH_COLOURS, FLOWER_COLOURS, drawBarrel, drawBunting, drawCloud, drawCrate,
  drawFlowerPot, drawHouse, drawLampPost, drawLanternString, drawMoon,
  drawPerson, drawPineTree, drawSignBoard, drawStall, drawStar, drawTree,
  drawWeather, fillCircle, fillEllipse, fillRect, roundedPanel, strokeLine,
} from './paint-primitives.js';
import { drawDifferenceFixture } from './paint-anchors.js';

export const PANEL_W = 600;
export const PANEL_H = 560;

function paintSky(ctx, scene, rng) {
  const p = scene.palette;
  const gradient = ctx.createLinearGradient(0, 0, 0, PANEL_H * 0.72);
  gradient.addColorStop(0, p.skyTop);
  gradient.addColorStop(1, p.skyBot);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  const night = scene.weather === 'stars' || scene.weather === 'fireflies';
  if (night) {
    drawMoon(ctx, 512, 66, 30, '#f7ead0', p.skyTop);
    drawStar(ctx, 90, 52, 7, '#ffe9b8');
    drawStar(ctx, 210, 36, 5, '#ffe9b8');
  } else {
    fillCircle(ctx, 516, 70, 52, 'rgba(255,214,120,0.35)');
    fillCircle(ctx, 516, 70, 34, '#ffd97a');
    fillCircle(ctx, 516, 70, 27, '#ffe9a8');
  }
  for (let i = 0; i < 6; i++) {
    drawCloud(ctx, rngRange(rng, -30, 500), rngRange(rng, 22, 130), rngRange(rng, 0.7, 1.3),
      night ? 'rgba(90,80,140,0.55)' : 'rgba(255,255,255,0.85)');
  }
}

function paintFarSkyline(ctx, scene, rng) {
  const p = scene.palette;
  // rolling far hills
  ctx.fillStyle = p.far;
  ctx.beginPath();
  ctx.moveTo(0, 330);
  for (let x = 0; x <= PANEL_W; x += 60) {
    ctx.quadraticCurveTo(x + 30, 330 - rngRange(rng, 40, 105), x + 60, 330 - rngRange(rng, 0, 40));
  }
  ctx.lineTo(PANEL_W, 380);
  ctx.lineTo(0, 380);
  ctx.closePath();
  ctx.fill();
  // distant rooftops and chimneys along the horizon
  let x = -10;
  while (x < PANEL_W) {
    const w = rngRange(rng, 44, 84);
    const h = rngRange(rng, 52, 118);
    fillRect(ctx, x, 356 - h, w, h, p.far);
    ctx.fillStyle = p.roof;
    ctx.beginPath();
    ctx.moveTo(x - 4, 356 - h);
    ctx.lineTo(x + w / 2, 356 - h - rngRange(rng, 16, 34));
    ctx.lineTo(x + w + 4, 356 - h);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      fillRect(ctx, x + rngRange(rng, 6, w - 14), 356 - h + rngRange(rng, 10, h - 22), 8, 11,
        rng() < 0.5 ? '#ffd98a' : 'rgba(30,36,60,0.65)');
    }
    x += w + rngRange(rng, 2, 16);
  }
}

function paintLandmark(ctx, scene, rng) {
  const p = scene.palette;
  const cx = 300;
  const base = 372;
  const kind = scene.landmark;
  ctx.save();
  if (kind === 'lighthouse') {
    for (let i = 0; i < 6; i++) fillRect(ctx, cx - 30 + i * 2, base - 34 - i * 34, 60 - i * 4, 34, i % 2 ? '#f4f1de' : '#c0392b');
    fillRect(ctx, cx - 24, base - 262, 48, 30, '#2f2a3a');
    fillCircle(ctx, cx, base - 247, 15, '#ffe74c');
    ctx.fillStyle = 'rgba(255,231,120,0.30)';
    ctx.beginPath();
    ctx.moveTo(cx + 12, base - 247);
    ctx.lineTo(cx + 230, base - 300);
    ctx.lineTo(cx + 230, base - 196);
    ctx.closePath();
    ctx.fill();
    fillRect(ctx, cx - 14, base - 52, 28, 52, '#4a3428');
  } else if (kind === 'ferris') {
    strokeLine(ctx, cx, base - 190, cx - 86, base, '#3a2a5c', 9);
    strokeLine(ctx, cx, base - 190, cx + 86, base, '#3a2a5c', 9);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, base - 190, 128, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, base - 190, 92, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const gx = cx + Math.cos(a) * 128;
      const gy = base - 190 + Math.sin(a) * 128;
      strokeLine(ctx, cx, base - 190, gx, gy, 'rgba(255,209,102,0.7)', 2.6);
      roundedPanel(ctx, gx - 15, gy - 4, 30, 24, 7, CLOTH_COLOURS[i % CLOTH_COLOURS.length]);
      fillCircle(ctx, gx, gy - 10, 5, '#ffe74c');
    }
    fillCircle(ctx, cx, base - 190, 17, '#ef476f');
    drawStar(ctx, cx, base - 190, 11, '#ffe74c');
  } else if (kind === 'pagoda' || kind === 'temple') {
    let w = 190;
    for (let tier = 0; tier < 4; tier++) {
      const y = base - tier * 58;
      fillRect(ctx, cx - w / 2 + 18, y - 44, w - 36, 44, tier % 2 ? '#7a3a4a' : '#8c4a52');
      for (let i = 0; i < 5; i++) fillRect(ctx, cx - w / 2 + 30 + i * ((w - 60) / 5), y - 34, 13, 22, '#ffd98a');
      ctx.fillStyle = '#2e4a5c';
      ctx.beginPath();
      ctx.moveTo(cx - w / 2 - 14, y - 42);
      ctx.quadraticCurveTo(cx, y - 78, cx + w / 2 + 14, y - 42);
      ctx.quadraticCurveTo(cx, y - 56, cx - w / 2 - 14, y - 42);
      ctx.fill();
      w -= 34;
    }
    strokeLine(ctx, cx, base - 232, cx, base - 268, '#ffd166', 5);
    fillCircle(ctx, cx, base - 272, 8, '#ffd166');
  } else if (kind === 'carousel' || kind === 'bandstand') {
    fillRect(ctx, cx - 120, base - 16, 240, 16, '#5c4033');
    for (const dx of [-104, -52, 0, 52, 104]) fillRect(ctx, cx + dx - 5, base - 168, 10, 152, '#8a6a48');
    // striped cone roof with a scalloped valance
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 142, base - 168);
    ctx.lineTo(cx, base - 256);
    ctx.lineTo(cx + 142, base - 168);
    ctx.closePath();
    ctx.clip();
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 ? '#f7f0dd' : p.accent;
      ctx.beginPath();
      ctx.moveTo(cx, base - 256);
      ctx.lineTo(cx - 142 + i * 28.4, base - 164);
      ctx.lineTo(cx - 142 + (i + 1) * 28.4, base - 164);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    for (let i = 0; i < 10; i++) {
      fillCircle(ctx, cx - 128 + i * 28.4, base - 166, 14, i % 2 ? '#f7f0dd' : p.accent);
    }
    fillCircle(ctx, cx, base - 258, 9, '#ffd166');
    for (let i = 0; i < 5; i++) {
      const hx = cx - 88 + i * 44;
      const hy = base - 78 + (i % 2) * 18;
      strokeLine(ctx, hx, base - 168, hx, hy - 14, '#c9a86a', 3.4);
      fillEllipse(ctx, hx, hy, 21, 12, CLOTH_COLOURS[(i * 3) % CLOTH_COLOURS.length]);
      fillCircle(ctx, hx + 20, hy - 12, 8.5, CLOTH_COLOURS[(i * 3) % CLOTH_COLOURS.length]);
      strokeLine(ctx, hx - 12, hy + 8, hx - 16, hy + 26, '#4a3428', 4.4);
      strokeLine(ctx, hx + 12, hy + 8, hx + 17, hy + 26, '#4a3428', 4.4);
      fillRect(ctx, hx - 8, hy - 13, 17, 10, '#ffd166');
    }
  } else if (kind === 'observatory' || kind === 'dome' || kind === 'greenhouse' || kind === 'library') {
    fillRect(ctx, cx - 118, base - 128, 236, 128, p.mid);
    for (let i = 0; i < 7; i++) {
      fillRect(ctx, cx - 100 + i * 32, base - 104, 17, 30, '#ffd98a');
      fillRect(ctx, cx - 100 + i * 32, base - 58, 17, 30, i % 2 ? '#ffd98a' : '#33415c');
    }
    ctx.fillStyle = kind === 'greenhouse' ? 'rgba(150,220,190,0.85)' : p.roof;
    ctx.beginPath();
    ctx.arc(cx, base - 128, 104, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    if (kind === 'greenhouse') {
      ctx.strokeStyle = 'rgba(40,90,70,0.8)';
      ctx.lineWidth = 3;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(cx, base - 128, 104, Math.PI, 0);
        ctx.stroke();
        strokeLine(ctx, cx + i * 30, base - 128, cx + i * 16, base - 224, 'rgba(40,90,70,0.8)', 3);
      }
    }
    if (kind === 'observatory') {
      strokeLine(ctx, cx + 18, base - 196, cx + 128, base - 268, '#d8dee9', 17);
      strokeLine(ctx, cx + 18, base - 196, cx + 128, base - 268, '#5a6a84', 8);
      fillRect(ctx, cx - 8, base - 240, 44, 34, '#2f2a3a');
    }
    drawSignBoard(ctx, cx, base - 140, scene.signs[0], '#2e2440', '#ffe9b8');
    roundedPanel(ctx, cx - 24, base - 66, 48, 66, 20, '#3a2a20');
  } else if (kind === 'clocktower' || kind === 'tower') {
    fillRect(ctx, cx - 52, base - 250, 104, 250, p.mid);
    for (let r = 0; r < 5; r++) {
      fillRect(ctx, cx - 32, base - 96 - r * 34, 17, 24, r % 2 ? '#ffd98a' : '#33415c');
      fillRect(ctx, cx + 15, base - 96 - r * 34, 17, 24, r % 2 ? '#33415c' : '#ffd98a');
    }
    ctx.fillStyle = p.roof;
    ctx.beginPath();
    ctx.moveTo(cx - 68, base - 250);
    ctx.lineTo(cx, base - 322);
    ctx.lineTo(cx + 68, base - 250);
    ctx.closePath();
    ctx.fill();
    fillCircle(ctx, cx, base - 330, 7, '#ffd166');
    fillCircle(ctx, cx, base - 212, 34, '#f7f0dd');
    ctx.strokeStyle = '#3a2a20';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, base - 212, 34, 0, Math.PI * 2);
    ctx.stroke();
    strokeLine(ctx, cx, base - 212, cx + 17, base - 198, '#22203a', 5);
    strokeLine(ctx, cx, base - 212, cx - 4, base - 238, '#c0392b', 3.6);
    roundedPanel(ctx, cx - 20, base - 58, 40, 58, 17, '#3a2a20');
  } else if (kind === 'windmill') {
    ctx.fillStyle = '#e8dcc4';
    ctx.beginPath();
    ctx.moveTo(cx - 58, base);
    ctx.lineTo(cx - 34, base - 196);
    ctx.lineTo(cx + 34, base - 196);
    ctx.lineTo(cx + 58, base);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = p.roof;
    ctx.beginPath();
    ctx.moveTo(cx - 46, base - 196);
    ctx.lineTo(cx, base - 244);
    ctx.lineTo(cx + 46, base - 196);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.5;
      const ex = cx + Math.cos(a) * 108;
      const ey = base - 214 + Math.sin(a) * 108;
      strokeLine(ctx, cx, base - 214, ex, ey, '#6e4f35', 7);
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(a + Math.PI / 2);
      fillRect(ctx, -6, -34, 30, 58, 'rgba(247,240,221,0.92)');
      ctx.strokeStyle = '#8a6a48';
      ctx.lineWidth = 2;
      for (let s = 0; s < 4; s++) strokeLine(ctx, -6, -34 + s * 15, 24, -34 + s * 15, '#8a6a48', 2);
      ctx.restore();
    }
    roundedPanel(ctx, cx - 19, base - 56, 38, 56, 16, '#4a3428');
    fillRect(ctx, cx - 13, base - 140, 26, 32, '#ffd98a');
  } else if (kind === 'crane' || kind === 'ferry' || kind === 'station') {
    if (kind === 'crane') {
      strokeLine(ctx, cx - 90, base, cx - 90, base - 250, '#5c4033', 11);
      strokeLine(ctx, cx - 90, base - 250, cx + 150, base - 250, '#5c4033', 9);
      strokeLine(ctx, cx - 90, base - 250, cx + 60, base - 120, '#5c4033', 5);
      strokeLine(ctx, cx + 96, base - 250, cx + 96, base - 150, '#33304a', 3.4);
      drawCrate(ctx, cx + 72, base - 150, 48, '#b07a45');
      fillRect(ctx, cx - 118, base - 44, 70, 44, p.mid);
      fillRect(ctx, cx - 104, base - 34, 16, 20, '#ffd98a');
    } else if (kind === 'ferry') {
      ctx.fillStyle = '#33566e';
      ctx.beginPath();
      ctx.moveTo(cx - 168, base - 52);
      ctx.lineTo(cx + 168, base - 52);
      ctx.lineTo(cx + 128, base);
      ctx.lineTo(cx - 128, base);
      ctx.closePath();
      ctx.fill();
      fillRect(ctx, cx - 132, base - 118, 264, 66, '#f4f1de');
      for (let i = 0; i < 8; i++) fillRect(ctx, cx - 116 + i * 30, base - 100, 19, 24, '#8ecae6');
      fillRect(ctx, cx - 70, base - 160, 140, 44, '#e8dcc4');
      for (let i = 0; i < 5; i++) fillRect(ctx, cx - 56 + i * 26, base - 148, 16, 20, '#ffd98a');
      fillRect(ctx, cx + 44, base - 216, 26, 58, '#c0392b');
      fillCircle(ctx, cx + 62, base - 228, 13, 'rgba(255,255,255,0.75)');
      fillCircle(ctx, cx + 82, base - 246, 17, 'rgba(255,255,255,0.55)');
      strokeLine(ctx, cx - 120, base - 118, cx - 120, base - 216, '#4a3428', 6);
      ctx.fillStyle = p.accent;
      ctx.beginPath();
      ctx.moveTo(cx - 120, base - 216);
      ctx.lineTo(cx - 72, base - 204);
      ctx.lineTo(cx - 120, base - 192);
      ctx.closePath();
      ctx.fill();
    } else {
      fillRect(ctx, cx - 170, base - 150, 340, 150, p.mid);
      ctx.fillStyle = p.roof;
      ctx.beginPath();
      ctx.moveTo(cx - 186, base - 150);
      ctx.lineTo(cx, base - 222);
      ctx.lineTo(cx + 186, base - 150);
      ctx.closePath();
      ctx.fill();
      fillCircle(ctx, cx, base - 168, 27, '#f7f0dd');
      strokeLine(ctx, cx, base - 168, cx + 13, base - 156, '#22203a', 4.4);
      strokeLine(ctx, cx, base - 168, cx, base - 188, '#c0392b', 3.2);
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = '#2e3a4c';
        ctx.beginPath();
        ctx.arc(cx - 132 + i * 53, base - 78, 19, Math.PI, 0);
        ctx.fillRect(cx - 151 + i * 53, base - 78, 38, 78);
        ctx.fill();
        fillRect(ctx, cx - 144 + i * 53, base - 104, 24, 26, '#ffd98a');
      }
      drawSignBoard(ctx, cx, base - 128, scene.signs[0], '#2e2440', '#ffe9b8');
    }
  } else if (kind === 'arch') {
    fillRect(ctx, cx - 150, base - 210, 52, 210, p.mid);
    fillRect(ctx, cx + 98, base - 210, 52, 210, p.mid);
    fillRect(ctx, cx - 150, base - 252, 300, 46, p.mid);
    ctx.fillStyle = p.roof;
    ctx.beginPath();
    ctx.moveTo(cx - 164, base - 252);
    ctx.lineTo(cx, base - 308);
    ctx.lineTo(cx + 164, base - 252);
    ctx.closePath();
    ctx.fill();
    for (const dx of [-124, 124]) {
      fillRect(ctx, cx + dx - 14, base - 176, 28, 38, '#ffd98a');
      fillRect(ctx, cx + dx - 14, base - 112, 28, 38, '#33415c');
    }
    drawSignBoard(ctx, cx, base - 229, scene.signs[0], '#2e2440', '#ffe9b8');
    drawStar(ctx, cx, base - 282, 13, '#ffd166');
  } else if (kind === 'dunes') {
    ctx.fillStyle = '#e8c07a';
    ctx.beginPath();
    ctx.moveTo(0, base);
    ctx.quadraticCurveTo(150, base - 190, 330, base - 96);
    ctx.quadraticCurveTo(470, base - 30, 600, base - 120);
    ctx.lineTo(600, base);
    ctx.closePath();
    ctx.fill();
    for (const [tx, ts] of [[cx - 120, 1], [cx + 30, 1.25], [cx + 150, 0.9]]) {
      ctx.fillStyle = '#f4ead2';
      ctx.beginPath();
      ctx.moveTo(tx - 62 * ts, base);
      ctx.lineTo(tx, base - 96 * ts);
      ctx.lineTo(tx + 62 * ts, base);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4a3428';
      ctx.beginPath();
      ctx.moveTo(tx - 17 * ts, base);
      ctx.lineTo(tx, base - 52 * ts);
      ctx.lineTo(tx + 17 * ts, base);
      ctx.closePath();
      ctx.fill();
      strokeLine(ctx, tx, base - 96 * ts, tx, base - 118 * ts, '#4a3428', 3.4);
      ctx.fillStyle = p.accent;
      ctx.beginPath();
      ctx.moveTo(tx, base - 118 * ts);
      ctx.lineTo(tx + 30 * ts, base - 110 * ts);
      ctx.lineTo(tx, base - 102 * ts);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
  void rng;
}

function paintMidground(ctx, scene, rng) {
  const p = scene.palette;
  const groundY = 408;
  // houses flanking the landmark
  drawHouse(ctx, rng, 8, groundY, 104, 148, '#e8d3ac', p.roof, 0.55);
  drawHouse(ctx, rng, 118, groundY, 88, 118, '#dcc0a0', p.accent, 0.45);
  drawHouse(ctx, rng, 402, groundY, 92, 128, '#e2c9a8', p.roof, 0.5);
  drawHouse(ctx, rng, 500, groundY, 96, 156, '#ecd8b4', p.accent2, 0.6);
  // market stalls with signs
  drawStall(ctx, rng, 26, 478, 128, p.accent, scene.signs[1]);
  drawStall(ctx, rng, 238, 486, 132, p.accent2, scene.signs[2]);
  drawStall(ctx, rng, 452, 478, 126, p.accent, scene.signs[3]);
  // trees between buildings
  drawTree(ctx, rng, 222, 430, 128, '#3f7d44', '#5c4033');
  drawTree(ctx, rng, 392, 436, 112, '#4a8a4d', '#5c4033');
  drawPineTree(ctx, 158, 452, 104, '#2e6b46');
  drawPineTree(ctx, 446, 458, 92, '#2e6b46');
}

function paintGround(ctx, scene, rng) {
  const p = scene.palette;
  fillRect(ctx, 0, 404, PANEL_W, PANEL_H - 404, p.ground);
  // cobbled path sweeping through the foreground
  ctx.fillStyle = p.path;
  ctx.beginPath();
  ctx.moveTo(150, PANEL_H);
  ctx.quadraticCurveTo(240, 470, 300, 408);
  ctx.quadraticCurveTo(360, 470, 470, PANEL_H);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 90; i++) {
    const y = rngRange(rng, 416, 552);
    const spread = 40 + (y - 408) * 0.75;
    fillEllipse(ctx, 300 + rngRange(rng, -spread, spread), y, rngRange(rng, 7, 15), rngRange(rng, 3, 6),
      'rgba(90,70,50,0.28)');
  }
  for (let i = 0; i < 130; i++) {
    const x = rng() * PANEL_W;
    const y = rngRange(rng, 412, 556);
    strokeLine(ctx, x, y, x + rngRange(rng, -4, 4), y - rngRange(rng, 5, 11),
      rng() < 0.24 ? rngPick(rng, FLOWER_COLOURS) : 'rgba(40,90,40,0.75)', 2);
  }
}

function paintForeground(ctx, scene, rng) {
  const p = scene.palette;
  drawLampPost(ctx, 66, 512, 150, '#ffe1a0');
  drawLampPost(ctx, 536, 518, 158, '#ffe1a0');
  drawLampPost(ctx, 300, 470, 116, '#ffe1a0');
  // crowd of tiny travellers at three depths
  const crowd = [
    [96, 452, 62], [188, 446, 58], [330, 450, 60], [428, 444, 57], [512, 454, 63],
    [58, 522, 84], [168, 536, 90], [268, 524, 82], [386, 538, 92], [492, 526, 86], [556, 544, 80],
  ];
  for (const [x, y, h] of crowd) drawPerson(ctx, rng, x + rngRange(rng, -8, 8), y, h);
  // props: crates, barrels, pots, sacks
  drawCrate(ctx, 120, 486, 36, '#b07a45');
  drawCrate(ctx, 156, 494, 30, '#9a6a3a');
  drawCrate(ctx, 428, 490, 34, '#b07a45');
  drawBarrel(ctx, 214, 520, 52, '#8a5a35');
  drawBarrel(ctx, 244, 526, 44, '#75502e');
  drawBarrel(ctx, 368, 522, 50, '#8a5a35');
  drawFlowerPot(ctx, rng, 34, 556);
  drawFlowerPot(ctx, rng, 566, 556);
  drawFlowerPot(ctx, rng, 206, 560);
  drawFlowerPot(ctx, rng, 404, 560);
  for (const [x, y] of [[300, 548], [322, 554], [96, 548]]) {
    fillEllipse(ctx, x, y, 19, 15, '#c9b18a');
    strokeLine(ctx, x - 8, y - 13, x + 8, y - 13, '#8a6a48', 3.4);
  }
  // overhead strings: bunting by day, lanterns by night
  const night = scene.weather === 'stars' || scene.weather === 'fireflies';
  if (night) {
    drawLanternString(ctx, rng, -6, 92, 306, 58, 44, [p.accent, '#ffd166', p.accent2, '#ff8fa3']);
    drawLanternString(ctx, rng, 294, 58, 606, 96, 44, ['#ffd166', p.accent2, '#ff8fa3', p.accent]);
  } else {
    drawBunting(ctx, rng, -6, 86, 306, 52, 40, [p.accent, '#ffd166', p.accent2, '#f7f0dd']);
    drawBunting(ctx, rng, 294, 52, 606, 90, 40, [p.accent2, '#f7f0dd', p.accent, '#ffd166']);
  }
}

// Paint a whole panel. `side` is 'before' (left) or 'after' (right).
export function paintScenePanel(ctx, scene, differences, side) {
  const rng = makeRng(scene.seed);
  paintSky(ctx, scene, rng);
  paintFarSkyline(ctx, scene, rng);
  paintLandmark(ctx, scene, rng);
  paintGround(ctx, scene, rng);
  paintMidground(ctx, scene, rng);
  paintForeground(ctx, scene, rng);
  const weatherRng = makeRng(scene.seed + 555);
  drawWeather(ctx, weatherRng, scene.weather, PANEL_W, PANEL_H);
  // difference fixtures last, so every change is honestly visible
  for (const difference of differences) {
    drawDifferenceFixture(ctx, difference, difference.x * PANEL_W, difference.y * PANEL_H, side);
  }
  // soft vignette to seat the picture in its frame
  const vignette = ctx.createRadialGradient(300, 280, 240, 300, 280, 470);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(16,8,28,0.28)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

export function panelSeedSummary(scene) {
  return scene.name + ' seed ' + scene.seed + ' landmark ' + scene.landmark;
}

export function crowdCountForScene(sceneIndex) {
  return 11 + (sceneIndex % 3);
}

export { rngInt };
