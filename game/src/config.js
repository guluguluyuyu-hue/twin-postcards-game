// Twin Postcards — every layout number and tuning knob in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule depends on the screen size. Each picture panel is
// 580x500 scene units, and every difference coordinate in scenes.js lives in
// that same space, so a click on either panel maps to identical scene x/y.

export const VIEW = { width: 1280, height: 720 };
export const PANEL = { w: 580, h: 500, y: 112, leftX: 34, rightX: 666 };
export const PANELS = [
  { x: PANEL.leftX, y: PANEL.y, label: 'ORIGINAL' },
  { x: PANEL.rightX, y: PANEL.y, label: 'THE TWIN' },
];

/** Seconds on the clock for each postcard. A wrong click also burns time. */
export const TIME_LIMIT = 180;
export const WRONG_TIME_PENALTY = 3;
export const WRONG_SCORE_PENALTY = 25;
export const HINT_SCORE_COST = 40;
export const HINTS_PER_SCENE = 3;
/** A found difference pays this, plus a streak bonus that grows per chain. */
export const FIND_POINTS = 100;
export const STREAK_STEP = 15;
export const STREAK_CAP = 90;
/** Leftover seconds convert to points when a postcard is finished. */
export const TIME_BONUS_PER_SECOND = 2;
/** How long a hint ring / wrong-click cross stays on the pictures. */
export const HINT_SECONDS = 2.6;
export const WRONG_MARK_SECONDS = 0.9;

/** Bottom-bar buttons, shared by the renderer (draw) and input (hit-test). */
export const BUTTONS = [
  { id: 'hint', x: 34, y: 640, w: 168, h: 52 },
  { id: 'lens', x: 214, y: 640, w: 150, h: 52 },
  { id: 'pause', x: 376, y: 640, w: 132, h: 52 },
  { id: 'restart', x: 520, y: 640, w: 150, h: 52 },
  { id: 'scene0', x: 1006, y: 640, w: 72, h: 52 },
  { id: 'scene1', x: 1088, y: 640, w: 72, h: 52 },
  { id: 'scene2', x: 1170, y: 640, w: 76, h: 52 },
];

/** The big centre overlay button (start / next postcard / play again). */
export const OVERLAY_BUTTON = { id: 'overlay', x: 490, y: 470, w: 300, h: 64 };

export const PALETTE = {
  ink: '#2b2135',
  paper: '#fff6e8',
  cream: '#f7e8cf',
  coral: '#ff6b5e',
  coralDark: '#d94f43',
  teal: '#1f9e93',
  tealDark: '#14746c',
  gold: '#f2b63c',
  plum: '#3a2a4d',
  plumDeep: '#241a33',
  muted: '#a99bc0',
  good: '#37c978',
};

export const FONT = '"Avenir Next", "Trebuchet MS", system-ui, -apple-system, "Segoe UI", sans-serif';
export const DISPLAY_FONT = 'Georgia, "Iowan Old Style", "Times New Roman", serif';

/** Where the best total score is kept between visits (this browser only). */
export const BEST_KEY = 'twin-postcards.best';
