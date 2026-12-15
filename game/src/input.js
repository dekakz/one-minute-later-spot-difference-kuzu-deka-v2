// Input: mouse clicks on either panel, hover tracking for the lens, and a
// keyboard crosshair (arrow keys + Enter) so the hunt is fully playable
// without a mouse. Coordinates are converted to the 1280x800 stage space.
import { LAYOUT, panelRect } from './hud.js';

export function stagePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * LAYOUT.width,
    y: ((event.clientY - rect.top) / rect.height) * LAYOUT.height,
  };
}

export function panelAtPoint(point) {
  for (const side of ['left', 'right']) {
    const rect = panelRect(side);
    if (point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h) {
      return {
        side,
        fx: (point.x - rect.x) / rect.w,
        fy: (point.y - rect.y) / rect.h,
        rect,
      };
    }
  }
  return null;
}

export function buttonAtPoint(buttons, point) {
  return buttons.find((button) =>
    point.x >= button.x && point.x <= button.x + button.w &&
    point.y >= button.y && point.y <= button.y + button.h) || null;
}

export function attachInput(canvas, handlers) {
  canvas.addEventListener('pointermove', (event) => {
    handlers.onMove(stagePoint(canvas, event));
  });
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    handlers.onClick(stagePoint(canvas, event));
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    handlers.onKey(key, event);
  });
}

export function moveCrosshair(crosshair, key, step) {
  const rect = panelRect(crosshair.side);
  if (key === 'arrowleft') crosshair.x -= step;
  if (key === 'arrowright') crosshair.x += step;
  if (key === 'arrowup') crosshair.y -= step;
  if (key === 'arrowdown') crosshair.y += step;
  if (key === 'tab') crosshair.side = crosshair.side === 'left' ? 'right' : 'left';
  const active = panelRect(crosshair.side);
  crosshair.x = Math.min(Math.max(crosshair.x, active.x + 8), active.x + active.w - 8);
  crosshair.y = Math.min(Math.max(crosshair.y, active.y + 8), active.y + active.h - 8);
  void rect;
  return crosshair;
}
