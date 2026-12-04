// The game state and rules: the hand of word tiles, the forge, the timer, the
// score, the combo and the list of forged words. Nothing here touches the screen;
// the renderer paints this state and the input feeds it tile clicks.

import {
  COMBO_BONUS, COMBO_MAX, COMBO_WINDOW, FIZZLE_PENALTY, HAND_SIZE, LONG_WORD_BONUS,
  POINTS_PER_LETTER, ROUND_SECONDS,
} from './config.js';
import { COMPOUNDS, PARTS, compoundOf, compoundsWith } from './words.js';

export const EVENT_NONE = 0;
export const EVENT_FORGE = 1;
export const EVENT_FIZZLE = 2;
export const EVENT_OVER = 4;

let nextTileId = 1;

/** A tile is a word part the player can pick up and put in the forge. */
function makeTile(word) {
  return { id: nextTileId, word, selected: false };
}

export function createWorld(random) {
  const state = {
    hand: [],
    forge: [null, null],
    score: 0,
    timeLeft: ROUND_SECONDS,
    forged: [],
    combo: 0,
    comboLeft: 0,
    feedback: null,
    floaters: [],
    over: false,
    started: false,
    shuffles: 0,
    hintPair: null,
    hintLeft: 0,
  };

  /** Two hand indexes that form a valid compound, or null when there is none. */
  function findPair(hand) {
    for (let i = 0; i < hand.length; i += 1) {
      for (let j = i + 1; j < hand.length; j += 1) {
        if (compoundOf(hand[i].word, hand[j].word) || compoundOf(hand[j].word, hand[i].word)) {
          return [i, j];
        }
      }
    }
    return null;
  }

  /** A random part that completes a compound with some tile already in the hand. */
  function partnerFor(hand) {
    const options = [];
    for (const tile of hand) {
      for (const [a, b] of compoundsWith(tile.word)) {
        const other = a === tile.word ? b : a;
        if (!hand.some((t) => t.word === other)) options.push(other);
      }
    }
    if (options.length === 0) return null;
    return options[Math.floor(random() * options.length)];
  }

  /** Fill the hand to HAND_SIZE, keeping at least one forgeable pair in it. */
  function fillHand(hand) {
    while (hand.length < HAND_SIZE) {
      const partner = partnerFor(hand);
      const word = partner ?? PARTS[Math.floor(random() * PARTS.length)];
      hand.push(makeTile(word));
    }
    if (!findPair(hand)) {
      // No pair survived the draw: force one in by swapping a tile.
      const victim = Math.floor(random() * hand.length);
      const partner = partnerFor(hand.filter((_, i) => i !== victim));
      if (partner) hand[victim] = makeTile(partner);
    }
    return hand;
  }

  function dealFresh() {
    const hand = [];
    // Seed the hand with two whole compounds so it always opens with a move.
    for (let n = 0; n < 2; n += 1) {
      const [a, b] = COMPOUNDS[Math.floor(random() * COMPOUNDS.length)];
      if (!hand.some((t) => t.word === a)) hand.push(makeTile(a));
      if (!hand.some((t) => t.word === b)) hand.push(makeTile(b));
    }
    return fillHand(hand);
  }

  function reset() {
    state.hand = dealFresh();
    state.forge = [null, null];
    state.score = 0;
    state.timeLeft = ROUND_SECONDS;
    state.forged = [];
    state.combo = 0;
    state.comboLeft = 0;
    state.feedback = null;
    state.floaters = [];
    state.over = false;
    state.started = true;
    state.shuffles = 0;
    state.hintPair = null;
    state.hintLeft = 0;
  }

  function clearSelection() {
    for (const tile of state.hand) tile.selected = false;
    state.forge = [null, null];
  }

  function selectedTiles() {
    return state.hand.filter((t) => t.selected);
  }

  function addFloater(text, x, y) {
    state.floaters.push({ text, x, y, t: 0 });
  }

  function tryForge() {
    const picked = selectedTiles();
    if (picked.length !== 2) return EVENT_NONE;
    const [a, b] = picked;
    const word = compoundOf(a.word, b.word) ?? compoundOf(b.word, a.word);
    if (!word) {
      state.score = Math.max(0, state.score - FIZZLE_PENALTY);
      state.combo = 0;
      state.comboLeft = 0;
      state.feedback = { kind: 'fizzle', text: `${a.word} + ${b.word} is not a word`, t: 0 };
      clearSelection();
      return EVENT_FIZZLE;
    }
    let points = word.length * POINTS_PER_LETTER;
    if (word.length >= 9) points += LONG_WORD_BONUS;
    if (state.comboLeft > 0) {
      state.combo = Math.min(state.combo + 1, COMBO_MAX);
      points += state.combo * COMBO_BONUS;
    } else {
      state.combo = 0;
    }
    state.comboLeft = COMBO_WINDOW;
    state.score += points;
    state.forged.push({ word, points });
    state.feedback = { kind: 'forge', text: word, t: 0 };
    addFloater(`+${points}`, 640, 210);
    // The two forged tiles leave the hand and two fresh ones arrive.
    const keep = state.hand.filter((t) => t !== a && t !== b);
    state.hand = fillHand(keep);
    state.forge = [null, null];
    return EVENT_FORGE;
  }

  /** Click (or number-key) a tile: select it, or forge when two are selected. */
  function pickTile(index) {
    if (state.over || !state.started) return EVENT_NONE;
    const tile = state.hand[index];
    if (!tile) return EVENT_NONE;
    state.hintPair = null;
    state.hintLeft = 0;
    tile.selected = !tile.selected;
    const picked = selectedTiles();
    if (picked.length > 2) {
      // Keep only the two most recently picked: unselect the oldest.
      picked[0].selected = false;
    }
    if (selectedTiles().length === 2) {
      const [a, b] = selectedTiles();
      state.forge = [a, b];
      return tryForge();
    }
    return EVENT_NONE;
  }

  /** Deal a fresh hand (the tiles change, the score does not). Costs 15 points. */
  function shuffleHand() {
    if (state.over || !state.started) return EVENT_NONE;
    state.score = Math.max(0, state.score - 15);
    state.shuffles += 1;
    state.hand = dealFresh();
    state.forge = [null, null];
    state.hintPair = null;
    state.hintLeft = 0;
    state.feedback = { kind: 'info', text: 'Fresh tiles dealt', t: 0 };
    return EVENT_NONE;
  }

  /** Highlight one forgeable pair for a few seconds, so a stuck player can learn. */
  function hint() {
    if (state.over || !state.started) return EVENT_NONE;
    const pair = findPair(state.hand);
    if (!pair) return EVENT_NONE;
    state.hintPair = pair;
    state.hintLeft = 4;
    return EVENT_NONE;
  }

  function step(dt) {
    if (!state.started || state.over) return EVENT_NONE;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.over = true;
      clearSelection();
      return EVENT_OVER;
    }
    if (state.comboLeft > 0) {
      state.comboLeft -= dt;
      if (state.comboLeft <= 0) state.combo = 0;
    }
    if (state.feedback) {
      state.feedback.t += dt;
      if (state.feedback.t > 1.6) state.feedback = null;
    }
    if (state.hintLeft > 0) {
      state.hintLeft -= dt;
      if (state.hintLeft <= 0) state.hintPair = null;
    }
    for (const f of state.floaters) f.t += dt;
    state.floaters = state.floaters.filter((f) => f.t < 1.4);
    return EVENT_NONE;
  }

  return { state, reset, pickTile, shuffleHand, hint, step, findPair };
}
