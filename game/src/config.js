// Every tuning number, colour and layout in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Seconds in one round. */
export const ROUND_SECONDS = 180;

/** Tiles in the hand at once. */
export const HAND_SIZE = 8;

/** Points per letter of a forged compound, before bonuses. */
export const POINTS_PER_LETTER = 10;
/** Bonus points for a compound of 9 letters or more. */
export const LONG_WORD_BONUS = 50;
/** Points lost when the forge fizzles on a non-word. */
export const FIZZLE_PENALTY = 5;
/** Seconds within which a second forge counts as a combo step. */
export const COMBO_WINDOW = 10;
/** Extra points per combo step beyond the first. */
export const COMBO_BONUS = 15;
/** The combo stops growing here, so fast forging cannot inflate the score. */
export const COMBO_MAX = 5;

/** How many seconds the forge glow and the floating points last. */
export const FEEDBACK_SECONDS = 1.4;

/** The best score key (this browser only). */
export const BEST_KEY = 'wordforge.best';

/** Layout: the forge circle, the hand row, the forged list and the buttons. */
export const LAYOUT = {
  topBar: { height: 64 },
  forge: { x: 640, y: 300, radius: 118, slotY: 300 },
  hand: { y: 520, tileWidth: 118, tileHeight: 64, gap: 12 },
  forged: { x: 1000, y: 110, width: 240, rowHeight: 30, maxRows: 11 },
  shuffle: { x: 1120, y: 650, width: 130, height: 44 },
  hint: { x: 30, y: 650, width: 130, height: 44 },
};

export const PALETTE = {
  backdrop: '#1a120b',
  panel: '#2a1e12',
  panelEdge: '#4a3520',
  forge: '#3a2412',
  forgeGlow: '#f5a623',
  forgeEmber: '#e5534b',
  tile: '#f5ead6',
  tileEdge: '#c9a86a',
  tileSelected: '#ffd76a',
  tileText: '#2a1e12',
  text: '#f5ead6',
  muted: '#b8a88a',
  good: '#7fc94c',
  bad: '#e5534b',
  gold: '#f2c94c',
  accent: '#f5a623',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
