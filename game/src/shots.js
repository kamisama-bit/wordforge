// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world, steered by a simple autopilot that forges real
// compound words, so the frame is what a short game really looks like and the same
// seed always gives the same frame.

import { ROUND_SECONDS, STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Forge one valid pair from the hand, if the hand has one. */
function forgeOnce(world) {
  const pair = world.findPair(world.state.hand);
  if (!pair) return false;
  world.pickTile(pair[0]);
  world.pickTile(pair[1]);
  return true;
}

/** Advance the clock by `seconds` in fixed steps. */
function advance(world, seconds) {
  for (let t = 0; t < seconds; t += STEP) {
    if (world.step(STEP) & 4) break;
  }
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and
 * return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  // The play scene: a mid-game table with words already forged and time left.
  const forges = name === 'end' ? 7 : 5;
  for (let n = 0; n < forges; n += 1) {
    if (!forgeOnce(world)) break;
    advance(world, 6);
  }
  if (name === 'play') {
    // Leave two tiles in the forge slots, mid-attempt, for a lively frame.
    const pair = world.findPair(world.state.hand);
    if (pair) {
      world.state.hand[pair[0]].selected = true;
      world.state.hand[pair[1]].selected = true;
      world.state.forge = [world.state.hand[pair[0]], world.state.hand[pair[1]]];
    }
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  // The end scene: run the clock out after a good round.
  advance(world, ROUND_SECONDS);
  return { screen: SCREEN_OVER, best: world.state.score };
}
