// Keyboard and pointer input. One-shot presses (start, pause, shuffle, hint, the
// number keys that pick tiles) are queued and taken once by the loop, so a press
// between two frames is never lost and never counted twice. Pointer clicks are
// queued with their canvas coordinates; the loop maps them to tiles and buttons.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_SHUFFLE = 4;
export const ACTION_HINT = 8;

const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const SHUFFLE = new Set(['KeyS']);
const HINT = new Set(['KeyH']);
const DIGITS = new Set(['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8']);

export function createInput(target) {
  let actions = 0;
  let digit = -1;
  let clicks = [];

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (SHUFFLE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_SHUFFLE;
    } else if (HINT.has(event.code)) {
      if (!event.repeat) actions |= ACTION_HINT;
    } else if (DIGITS.has(event.code)) {
      if (!event.repeat) digit = Number(event.code.slice(5)) - 1;
    } else return;
    event.preventDefault();
  });

  target.addEventListener('pointerdown', (event) => {
    const rect = target.getBoundingClientRect();
    clicks.push({
      x: (event.clientX - rect.left) * (target.width / rect.width),
      y: (event.clientY - rect.top) * (target.height / rect.height),
    });
  });

  return {
    /** The one-shot action flags since the last call. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The number-key tile index pressed since the last call, or -1. */
    takeDigit() {
      const taken = digit;
      digit = -1;
      return taken;
    },
    /** Click positions since the last call, in canvas pixels. */
    takeClicks() {
      const taken = clicks;
      clicks = [];
      return taken;
    },
  };
}
