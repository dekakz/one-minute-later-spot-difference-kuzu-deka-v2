// Painting primitives: the small shapes every scene is built from —
// houses, people, trees, lamps, crates, signs, bunting and weather.
// All coordinates are panel pixels; painters never mutate game state.
import { rngPick, rngRange } from './rng.js';

export const SKIN_TONES = ['#f2c9a0', '#d9a066', '#a9714b', '#7a4a2e', '#f7dcbc'];
export const CLOTH_COLOURS = ['#c0392b', '#2471a3', '#229954', '#b7950b', '#7d3c98', '#ca6f1e', '#148f77', '#a93226', '#2e4057', '#935116'];
export const FLOWER_COLOURS = ['#ef476f', '#ffd166', '#ff8fa3', '#c77dff', '#ff70a6', '#f4f1de'];

export function fillRect(ctx, x, y, w, h, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
}

export function fillCircle(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function fillEllipse(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function strokeLine(ctx, x1, y1, x2, y2, colour, width) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function roundedPanel(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function drawCloud(ctx, x, y, scale, colour) {
  ctx.fillStyle = colour;
  for (const [dx, dy, r] of [[0, 0, 22], [24, -6, 17], [46, 0, 20], [23, 7, 18]]) {
    ctx.beginPath();
    ctx.arc(x + dx * scale, y + dy * scale, r * scale, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawBird(ctx, x, y, size, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = Math.max(1.6, size * 0.16);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.quadraticCurveTo(x - size * 0.4, y - size * 0.7, x, y);
  ctx.quadraticCurveTo(x + size * 0.4, y - size * 0.7, x + size, y);
  ctx.stroke();
}

export function drawStar(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function drawMoon(ctx, x, y, r, colour, skyColour) {
  fillCircle(ctx, x, y, r, colour);
  fillCircle(ctx, x + r * 0.45, y - r * 0.25, r * 0.82, skyColour);
}

export function drawTree(ctx, rng, x, groundY, height, leafColour, trunkColour) {
  fillRect(ctx, x - 4, groundY - height * 0.42, 8, height * 0.42, trunkColour);
  for (let i = 0; i < 7; i++) {
    const cx = x + rngRange(rng, -height * 0.26, height * 0.26);
    const cy = groundY - height * rngRange(rng, 0.5, 0.98);
    fillCircle(ctx, cx, cy, height * rngRange(rng, 0.16, 0.27), leafColour);
  }
  for (let i = 0; i < 9; i++) {
    fillCircle(ctx, x + rngRange(rng, -height * 0.3, height * 0.3),
      groundY - height * rngRange(rng, 0.48, 0.95), 2.6, rngPick(rng, FLOWER_COLOURS));
  }
}

export function drawPineTree(ctx, x, groundY, height, colour) {
  fillRect(ctx, x - 3, groundY - height * 0.16, 6, height * 0.16, '#5c4033');
  ctx.fillStyle = colour;
  for (let tier = 0; tier < 3; tier++) {
    const w = height * (0.52 - tier * 0.13);
    const yBase = groundY - height * (0.14 + tier * 0.27);
    ctx.beginPath();
    ctx.moveTo(x - w / 2, yBase);
    ctx.lineTo(x + w / 2, yBase);
    ctx.lineTo(x, yBase - height * 0.36);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawLampPost(ctx, x, groundY, height, glowColour) {
  strokeLine(ctx, x, groundY, x, groundY - height, '#2f2a3a', 5);
  strokeLine(ctx, x, groundY - height, x + 16, groundY - height - 4, '#2f2a3a', 4);
  fillCircle(ctx, x + 19, groundY - height - 2, 15, 'rgba(255,214,120,0.30)');
  fillCircle(ctx, x + 19, groundY - height - 2, 7, glowColour);
  fillRect(ctx, x - 7, groundY - 4, 14, 5, '#2f2a3a');
}

export function drawPerson(ctx, rng, x, groundY, height, options = {}) {
  const cloth = options.cloth || rngPick(rng, CLOTH_COLOURS);
  const skin = options.skin || rngPick(rng, SKIN_TONES);
  const hat = options.hat || rngPick(rng, CLOTH_COLOURS);
  const legSwing = rngRange(rng, -height * 0.14, height * 0.14);
  // legs, coat, arms, head, hat — a tiny traveller with a bag
  strokeLine(ctx, x, groundY - height * 0.42, x - height * 0.13 + legSwing, groundY, '#33304a', height * 0.09);
  strokeLine(ctx, x, groundY - height * 0.42, x + height * 0.13 - legSwing, groundY, '#33304a', height * 0.09);
  ctx.fillStyle = cloth;
  ctx.beginPath();
  ctx.moveTo(x - height * 0.17, groundY - height * 0.36);
  ctx.lineTo(x - height * 0.13, groundY - height * 0.78);
  ctx.lineTo(x + height * 0.13, groundY - height * 0.78);
  ctx.lineTo(x + height * 0.17, groundY - height * 0.36);
  ctx.closePath();
  ctx.fill();
  strokeLine(ctx, x - height * 0.12, groundY - height * 0.72, x - height * 0.3, groundY - height * 0.44, cloth, height * 0.08);
  strokeLine(ctx, x + height * 0.12, groundY - height * 0.72, x + height * 0.3, groundY - height * 0.5, cloth, height * 0.08);
  fillCircle(ctx, x - height * 0.31, groundY - height * 0.42, height * 0.055, skin);
  fillCircle(ctx, x + height * 0.31, groundY - height * 0.48, height * 0.055, skin);
  if (options.bag !== false) {
    roundedPanel(ctx, x + height * 0.24, groundY - height * 0.5, height * 0.2, height * 0.24, 3, options.bagColour || '#8a5a2e');
  }
  fillCircle(ctx, x, groundY - height * 0.9, height * 0.13, skin);
  if (options.scarf) {
    fillRect(ctx, x - height * 0.13, groundY - height * 0.82, height * 0.26, height * 0.09, options.scarf);
    fillRect(ctx, x + height * 0.05, groundY - height * 0.82, height * 0.09, height * 0.3, options.scarf);
  }
  if (hat !== 'none') {
    fillEllipse(ctx, x, groundY - height * 0.99, height * 0.2, height * 0.055, hat);
    fillRect(ctx, x - height * 0.11, groundY - height * 1.13, height * 0.22, height * 0.15, hat);
  }
}

export function drawHouse(ctx, rng, x, groundY, w, h, wallColour, roofColour, litWindows) {
  fillRect(ctx, x, groundY - h, w, h, wallColour);
  ctx.fillStyle = roofColour;
  ctx.beginPath();
  ctx.moveTo(x - 6, groundY - h);
  ctx.lineTo(x + w / 2, groundY - h - h * 0.34);
  ctx.lineTo(x + w + 6, groundY - h);
  ctx.closePath();
  ctx.fill();
  // chimney with a curl of smoke
  fillRect(ctx, x + w * 0.72, groundY - h - h * 0.3, 10, h * 0.26, '#7a5a4a');
  fillCircle(ctx, x + w * 0.72 + 8, groundY - h - h * 0.38, 6, 'rgba(255,255,255,0.55)');
  fillCircle(ctx, x + w * 0.72 + 15, groundY - h - h * 0.5, 8, 'rgba(255,255,255,0.4)');
  const cols = Math.max(2, Math.floor(w / 34));
  const rows = Math.max(2, Math.floor(h / 44));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + 10 + c * ((w - 20) / cols);
      const wy = groundY - h + 14 + r * ((h - 40) / rows);
      const lit = rng() < litWindows;
      fillRect(ctx, wx, wy, 15, 20, lit ? '#ffd98a' : '#3a4666');
      strokeLine(ctx, wx + 7.5, wy, wx + 7.5, wy + 20, 'rgba(40,30,50,0.55)', 2);
      if (rng() < 0.4) fillRect(ctx, wx - 2, wy + 20, 19, 5, rngPick(rng, FLOWER_COLOURS));
    }
  }
  roundedPanel(ctx, x + w / 2 - 11, groundY - 34, 22, 34, 9, '#4a3428');
  fillCircle(ctx, x + w / 2 + 6, groundY - 17, 2.4, '#ffd166');
}

export function drawStall(ctx, rng, x, groundY, w, awningColour, signWord) {
  const h = 92;
  fillRect(ctx, x, groundY - h + 26, w, h - 26, '#6e4f35');
  fillRect(ctx, x + 4, groundY - 44, w - 8, 10, '#8a6a48');
  // striped awning with scalloped edge
  for (let i = 0; i < 8; i++) {
    fillRect(ctx, x - 4 + (i * (w + 8)) / 8, groundY - h, (w + 8) / 8, 24, i % 2 ? '#f7f0dd' : awningColour);
    fillCircle(ctx, x - 4 + ((i + 0.5) * (w + 8)) / 8, groundY - h + 24, (w + 8) / 16, i % 2 ? '#f7f0dd' : awningColour);
  }
  strokeLine(ctx, x + 3, groundY - h + 20, x + 3, groundY, '#4a3428', 4);
  strokeLine(ctx, x + w - 3, groundY - h + 20, x + w - 3, groundY, '#4a3428', 4);
  // goods: jars, fruit piles, hanging bundles
  for (let i = 0; i < 7; i++) {
    const gx = x + 10 + i * ((w - 20) / 7);
    fillCircle(ctx, gx, groundY - 50, 7, rngPick(rng, FLOWER_COLOURS));
    fillCircle(ctx, gx + 5, groundY - 57, 6, rngPick(rng, FLOWER_COLOURS));
    fillRect(ctx, gx - 4, groundY - 34, 9, 13, rngPick(rng, CLOTH_COLOURS));
  }
  for (let i = 0; i < 4; i++) {
    const hx = x + 14 + i * ((w - 28) / 4);
    strokeLine(ctx, hx, groundY - h + 26, hx, groundY - h + 40, '#4a3428', 2);
    fillCircle(ctx, hx, groundY - h + 46, 6, rngPick(rng, FLOWER_COLOURS));
  }
  if (signWord) drawSignBoard(ctx, x + w / 2, groundY - h - 14, signWord, '#3a2a4a', '#ffe9b8');
}

export function drawSignBoard(ctx, cx, cy, word, boardColour, textColour) {
  ctx.font = 'bold 15px Georgia, serif';
  const w = Math.max(52, ctx.measureText(word).width + 20);
  roundedPanel(ctx, cx - w / 2, cy - 13, w, 26, 5, boardColour);
  ctx.strokeStyle = textColour;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(cx - w / 2 + 3, cy - 10, w - 6, 20);
  ctx.fillStyle = textColour;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(word, cx, cy + 1);
}

export function drawCrate(ctx, x, y, size, colour) {
  fillRect(ctx, x, y, size, size, colour);
  ctx.strokeStyle = 'rgba(60,40,20,0.65)';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
  strokeLine(ctx, x + 2, y + 2, x + size - 2, y + size - 2, 'rgba(60,40,20,0.5)', 2);
  strokeLine(ctx, x + size - 2, y + 2, x + 2, y + size - 2, 'rgba(60,40,20,0.5)', 2);
}

export function drawBarrel(ctx, x, groundY, h, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, groundY - h / 2, h * 0.34, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  fillEllipse(ctx, x, groundY - h + 3, h * 0.3, 5, 'rgba(255,255,255,0.25)');
  strokeLine(ctx, x - h * 0.32, groundY - h * 0.72, x + h * 0.32, groundY - h * 0.72, 'rgba(40,26,16,0.7)', 3);
  strokeLine(ctx, x - h * 0.32, groundY - h * 0.28, x + h * 0.32, groundY - h * 0.28, 'rgba(40,26,16,0.7)', 3);
}

export function drawFlowerPot(ctx, rng, x, groundY, flowerColour) {
  ctx.fillStyle = '#b5522f';
  ctx.beginPath();
  ctx.moveTo(x - 14, groundY - 24);
  ctx.lineTo(x + 14, groundY - 24);
  ctx.lineTo(x + 10, groundY);
  ctx.lineTo(x - 10, groundY);
  ctx.closePath();
  ctx.fill();
  fillRect(ctx, x - 15, groundY - 29, 30, 7, '#8c3d22');
  for (let i = 0; i < 6; i++) {
    const fx = x + rngRange(rng, -15, 15);
    const fy = groundY - rngRange(rng, 38, 56);
    strokeLine(ctx, x, groundY - 26, fx, fy, '#2e7d32', 2.4);
    fillCircle(ctx, fx, fy, 6.5, flowerColour || rngPick(rng, FLOWER_COLOURS));
    fillCircle(ctx, fx, fy, 2.4, '#fff3b0');
  }
}

export function drawBunting(ctx, rng, x1, y1, x2, y2, sag, colours) {
  const segments = 14;
  ctx.strokeStyle = 'rgba(40,30,50,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  for (let i = 0; i < segments; i++) {
    const t = (i + 0.5) / segments;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    ctx.fillStyle = colours[i % colours.length];
    ctx.beginPath();
    ctx.moveTo(px - 9, py);
    ctx.lineTo(px + 9, py);
    ctx.lineTo(px, py + 20);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawLanternString(ctx, rng, x1, y1, x2, y2, sag, colours) {
  const count = 9;
  ctx.strokeStyle = 'rgba(30,24,44,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    drawPaperLantern(ctx, px, py + 16, 11, colours[i % colours.length]);
  }
}

export function drawPaperLantern(ctx, x, y, r, colour) {
  fillCircle(ctx, x, y, r * 1.7, 'rgba(255,210,120,0.22)');
  fillEllipse(ctx, x, y, r * 0.82, r, colour);
  ctx.strokeStyle = 'rgba(60,30,20,0.45)';
  ctx.lineWidth = 1.4;
  for (const f of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, r * 0.82 * (1 - Math.abs(f))), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  fillRect(ctx, x - r * 0.4, y - r - 3, r * 0.8, 4, '#3a2a20');
  strokeLine(ctx, x, y + r, x, y + r + 9, '#c0392b', 2.4);
}

export function drawWeather(ctx, rng, weather, w, h) {
  if (weather === 'stars' || weather === 'fireflies') {
    for (let i = 0; i < 70; i++) {
      const x = rng() * w;
      const y = rng() * h * (weather === 'stars' ? 0.5 : 0.85);
      fillCircle(ctx, x, y, rngRange(rng, 1, 2.6), weather === 'stars' ? 'rgba(255,244,200,0.9)' : 'rgba(255,231,120,0.85)');
    }
  } else if (weather === 'snow') {
    for (let i = 0; i < 90; i++) fillCircle(ctx, rng() * w, rng() * h, rngRange(rng, 1.4, 3.4), 'rgba(255,255,255,0.9)');
  } else if (weather === 'rain') {
    ctx.strokeStyle = 'rgba(210,230,245,0.65)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 80; i++) {
      const x = rng() * w;
      const y = rng() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 14);
      ctx.stroke();
    }
  } else if (weather === 'petals' || weather === 'leaves') {
    for (let i = 0; i < 46; i++) {
      fillEllipse(ctx, rng() * w, rng() * h * 0.9, 4.4, 2.6,
        weather === 'petals' ? 'rgba(255,170,200,0.85)' : 'rgba(120,190,90,0.8)');
    }
  } else if (weather === 'gulls') {
    for (let i = 0; i < 8; i++) drawBird(ctx, rng() * w, rngRange(rng, 24, 130), rngRange(rng, 9, 15), 'rgba(40,50,70,0.75)');
  } else if (weather === 'steam' || weather === 'dust') {
    for (let i = 0; i < 26; i++) {
      fillCircle(ctx, rng() * w, rngRange(rng, h * 0.2, h * 0.7), rngRange(rng, 8, 22), 'rgba(255,250,240,0.20)');
    }
  }
}
