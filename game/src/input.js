// Pointer and keyboard plumbing. The renderer owns the letterbox transform;
// this module turns DOM events into logical 1280x720 coordinates and hands
// them to main.js, which decides what a click means.
import { BUTTONS, OVERLAY_BUTTON, PANEL, PANELS } from './config.js';

/** Which picture panel a logical point is in, and where inside it. */
export function panelAt(x, y) {
  for (let i = 0; i < PANELS.length; i += 1) {
    const p = PANELS[i];
    if (x >= p.x && x <= p.x + PANEL.w && y >= p.y && y <= p.y + PANEL.h) {
      return { panel: i, x: x - p.x, y: y - p.y };
    }
  }
  return null;
}

/** The bottom-bar or overlay button under a logical point, if any. */
export function buttonAt(x, y, overlayVisible) {
  const all = overlayVisible ? [OVERLAY_BUTTON, ...BUTTONS] : BUTTONS;
  for (const b of all) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  }
  return null;
}

export function attachInput(canvas, toLogical, { onPointer, onMove, onKey }) {
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const { x, y } = toLogical(event.clientX, event.clientY);
    onPointer(x, y);
  });
  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toLogical(event.clientX, event.clientY);
    onMove(x, y);
  });
  canvas.addEventListener('pointerleave', () => onMove(-1, -1));
  window.addEventListener('keydown', (event) => {
    const handled = onKey(event.key, event);
    if (handled) event.preventDefault();
  });
}
