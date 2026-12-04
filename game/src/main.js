// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer paints
// what is there. The game moves between four screens: title, play, paused and game
// over. Clicks on tiles forge words; keys 1-8 pick tiles, S shuffles, H hints.
//
// ?seed=N fixes the tile deals. ?shot=start|play|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_FIZZLE, EVENT_FORGE, EVENT_OVER } from './world.js';
import {
  ACTION_CONFIRM, ACTION_HINT, ACTION_PAUSE, ACTION_SHUFFLE, createInput,
} from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

// A tiny synth for feedback sounds: a bright chime on a forge, a low buzz on a
// fizzle. Created lazily on the first user gesture, so autoplay rules never block it.
let audio = null;
function tone(freq, seconds, type, gainValue) {
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + seconds);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + seconds);
  } catch {
    // No audio device, or audio is blocked: the game plays on silently.
  }
}
function playForge() {
  tone(523, 0.18, 'sine', 0.12);
  setTimeout(() => tone(784, 0.25, 'sine', 0.12), 70);
}
function playFizzle() {
  tone(140, 0.25, 'sawtooth', 0.06);
}

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Forge two words into one real compound word.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(`Time's up. Score ${world.state.score}. Best ${best}.`);
  }

  function handleEvents(events) {
    if (events & EVENT_FORGE) {
      playForge();
      const lastWord = world.state.forged[world.state.forged.length - 1];
      if (lastWord) announce(`Forged ${lastWord.word} for ${lastWord.points} points.`);
    } else if (events & EVENT_FIZZLE) {
      playFizzle();
      announce('Fizzle. That pair is not a word.');
    }
    if (events & EVENT_OVER) endGame();
  }

  function handleClicks() {
    for (const click of input.takeClicks()) {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
        startGame();
        return;
      }
      if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        return;
      }
      if (screen !== SCREEN_PLAY) return;
      const tile = renderer.tileAt(click.x, click.y);
      if (tile >= 0) {
        handleEvents(world.pickTile(tile));
        return;
      }
      if (renderer.shuffleAt(click.x, click.y)) {
        world.shuffleHand();
        announce('Fresh tiles dealt.');
        return;
      }
      if (renderer.hintAt(click.x, click.y)) {
        world.hint();
        announce('A working pair is highlighted.');
      }
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    const digit = input.takeDigit();
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) {
      startGame();
      return;
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      }
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    if (actions & ACTION_SHUFFLE) {
      world.shuffleHand();
      announce('Fresh tiles dealt.');
    }
    if (actions & ACTION_HINT) {
      world.hint();
      announce('A working pair is highlighted.');
    }
    if (digit >= 0 && digit < world.state.hand.length) {
      handleEvents(world.pickTile(digit));
    }
  }

  function step() {
    if (screen === SCREEN_PLAY) {
      const events = world.step(STEP);
      handleEvents(events);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleClicks();
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('WordForge. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
