// Magnifier lens: a round 2.2x zoom that follows the pointer over either
// panel, for hunting the smallest changes in the busiest scenes.
import { fillCircle, strokeLine } from './paint-primitives.js';

export const LENS_RADIUS = 104;
export const LENS_ZOOM = 2.2;

export function drawMagnifierLens(ctx, panelCanvas, panelRectValue, pointer) {
  const localX = pointer.x - panelRectValue.x;
  const localY = pointer.y - panelRectValue.y;
  const sourceSize = (LENS_RADIUS * 2) / LENS_ZOOM;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 22;
  fillCircle(ctx, pointer.x, pointer.y, LENS_RADIUS + 7, '#2e2440');
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(pointer.x, pointer.y, LENS_RADIUS, 0, Math.PI * 2);
  ctx.clip();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(
    panelCanvas,
    localX - sourceSize / 2, localY - sourceSize / 2, sourceSize, sourceSize,
    pointer.x - LENS_RADIUS, pointer.y - LENS_RADIUS, LENS_RADIUS * 2, LENS_RADIUS * 2,
  );
  // glass sheen
  const sheen = ctx.createLinearGradient(pointer.x - LENS_RADIUS, pointer.y - LENS_RADIUS, pointer.x + LENS_RADIUS, pointer.y + LENS_RADIUS);
  sheen.addColorStop(0, 'rgba(255,255,255,0.20)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(pointer.x - LENS_RADIUS, pointer.y - LENS_RADIUS, LENS_RADIUS * 2, LENS_RADIUS * 2);
  ctx.restore();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(pointer.x, pointer.y, LENS_RADIUS + 3, 0, Math.PI * 2);
  ctx.stroke();
  // handle
  strokeLine(ctx, pointer.x + LENS_RADIUS * 0.72, pointer.y + LENS_RADIUS * 0.72,
    pointer.x + LENS_RADIUS * 1.28, pointer.y + LENS_RADIUS * 1.28, '#8a5a2e', 19);
  strokeLine(ctx, pointer.x + LENS_RADIUS * 0.72, pointer.y + LENS_RADIUS * 0.72,
    pointer.x + LENS_RADIUS * 1.28, pointer.y + LENS_RADIUS * 1.28, '#a9714b', 11);
  // centre reticle
  ctx.strokeStyle = 'rgba(255,231,120,0.9)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(pointer.x, pointer.y, 13, 0, Math.PI * 2);
  ctx.stroke();
  fillCircle(ctx, pointer.x, pointer.y, 2.4, '#ffe74c');
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LENS x2.2', pointer.x, pointer.y - LENS_RADIUS - 20);
}
