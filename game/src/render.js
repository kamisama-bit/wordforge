// The canvas renderer: it paints the world state onto a fixed 1280x720 logical
// field, scaled by CSS to the window. Four screens: title (with the how-to-play
// panel), play, paused and game over. It also answers hit tests, so the loop can
// turn a click into a tile, the shuffle button or the hint button.

import { FIELD, FONT, LAYOUT, PALETTE, ROUND_SECONDS } from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'center', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function handRects() {
  const { y, tileWidth, tileHeight, gap } = LAYOUT.hand;
  const total = 8 * tileWidth + 7 * gap;
  const startX = (FIELD.width - total) / 2;
  const rects = [];
  for (let i = 0; i < 8; i += 1) {
    rects.push({ x: startX + i * (tileWidth + gap), y, w: tileWidth, h: tileHeight });
  }
  return rects;
}

export function createRenderer(canvas) {
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const ctx = canvas.getContext('2d');

  function tileAt(x, y) {
    const rects = handRects();
    for (let i = 0; i < rects.length; i += 1) {
      const r = rects[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
    }
    return -1;
  }

  function inRect(x, y, r) {
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  }

  function drawTopBar(state, best) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 0, FIELD.width, LAYOUT.topBar.height);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, LAYOUT.topBar.height - 2, FIELD.width, 2);
    text(ctx, 'WORDFORGE', 30, 32, 28, PALETTE.accent, 'left', '800');
    text(ctx, `Score  ${state.score}`, 330, 32, 22, PALETTE.text, 'left');
    const mins = Math.floor(state.timeLeft / 60);
    const secs = Math.floor(state.timeLeft % 60);
    const timeText = `${mins}:${String(secs).padStart(2, '0')}`;
    const timeColor = state.timeLeft <= 30 ? PALETTE.bad : PALETTE.text;
    text(ctx, timeText, 640, 32, 26, timeColor, 'center', '800');
    text(ctx, `Best  ${Math.max(best, state.score)}`, 1250, 32, 22, PALETTE.muted, 'right');
  }

  function drawForge(state) {
    const { x, y, radius } = LAYOUT.forge;
    const fb = state.feedback;
    // Glow.
    const glow = ctx.createRadialGradient(x, y, radius * 0.4, x, y, radius * 1.5);
    const glowColor = fb && fb.kind === 'forge'
      ? 'rgba(242, 201, 76, 0.45)'
      : fb && fb.kind === 'fizzle'
        ? 'rgba(229, 83, 75, 0.30)'
        : 'rgba(245, 166, 35, 0.28)';
    glow.addColorStop(0, glowColor);
    glow.addColorStop(1, 'rgba(245, 166, 35, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, radius * 1.5, 0, Math.PI * 2);
    ctx.fill();
    // Cauldron.
    ctx.fillStyle = PALETTE.forge;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.forgeGlow;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();
    // Embers.
    ctx.fillStyle = PALETTE.forgeEmber;
    for (const [ex, ey, er] of [[-46, 34, 7], [30, 52, 6], [58, -12, 5], [-20, -58, 6], [8, 8, 4]]) {
      ctx.beginPath();
      ctx.arc(x + ex, y + ey, er, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, 'THE FORGE', x, y - radius - 22, 16, PALETTE.muted, 'center', '700');
    // The two slots: the selected tiles land here.
    const [a, b] = state.forge;
    const slots = [{ x: x - 62, y }, { x: x + 62, y }];
    for (let i = 0; i < 2; i += 1) {
      const s = slots[i];
      const tile = i === 0 ? a : b;
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = PALETTE.muted;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 40, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      if (tile) {
        ctx.fillStyle = PALETTE.tile;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 38, 0, Math.PI * 2);
        ctx.fill();
        text(ctx, tile.word, s.x, s.y, 17, PALETTE.tileText, 'center', '800');
      }
    }
    // Feedback line under the forge.
    if (fb) {
      const color = fb.kind === 'forge' ? PALETTE.gold : fb.kind === 'fizzle' ? PALETTE.bad : PALETTE.muted;
      const size = fb.kind === 'forge' ? 30 : 20;
      text(ctx, fb.text, x, y + radius + 34, size, color, 'center', '800');
    }
    // Floating points.
    for (const f of state.floaters) {
      const alpha = Math.max(0, 1 - f.t / 1.4);
      ctx.globalAlpha = alpha;
      text(ctx, f.text, f.x, f.y - f.t * 46, 26, PALETTE.gold, 'center', '800');
      ctx.globalAlpha = 1;
    }
  }

  function drawHand(state) {
    const rects = handRects();
    const { tileHeight } = LAYOUT.hand;
    text(ctx, 'YOUR TILES — click two to forge a word', 640, LAYOUT.hand.y - 18, 15, PALETTE.muted, 'center', '600');
    for (let i = 0; i < state.hand.length; i += 1) {
      const tile = state.hand[i];
      const r = rects[i];
      const hinted = state.hintPair && state.hintPair.includes(i);
      ctx.fillStyle = tile.selected ? PALETTE.tileSelected : hinted ? '#cfe8a8' : PALETTE.tile;
      roundRect(ctx, r.x, r.y, r.w, tileHeight, 10);
      ctx.fill();
      ctx.strokeStyle = tile.selected ? PALETTE.accent : PALETTE.tileEdge;
      ctx.lineWidth = tile.selected ? 3 : 2;
      roundRect(ctx, r.x, r.y, r.w, tileHeight, 10);
      ctx.stroke();
      const size = tile.word.length > 6 ? 20 : 24;
      text(ctx, tile.word, r.x + r.w / 2, r.y + tileHeight / 2, size, PALETTE.tileText, 'center', '800');
      text(ctx, String(i + 1), r.x + r.w / 2, r.y + tileHeight - 8, 11, PALETTE.muted, 'center', '600');
    }
  }

  function drawForged(state) {
    const { x, y, width, rowHeight, maxRows } = LAYOUT.forged;
    text(ctx, 'FORGED WORDS', x + width / 2, y - 14, 16, PALETTE.accent, 'center', '800');
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, x, y, width, maxRows * rowHeight + 16, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, width, maxRows * rowHeight + 16, 10);
    ctx.stroke();
    const shown = state.forged.slice(-maxRows);
    if (shown.length === 0) {
      text(ctx, 'Nothing forged yet.', x + width / 2, y + 30, 15, PALETTE.muted, 'center', '600');
      text(ctx, 'Forge SUN + FLOWER', x + width / 2, y + 56, 15, PALETTE.muted, 'center', '600');
      text(ctx, 'to make SUNFLOWER!', x + width / 2, y + 78, 15, PALETTE.muted, 'center', '600');
    }
    for (let i = 0; i < shown.length; i += 1) {
      const item = shown[i];
      const rowY = y + 16 + i * rowHeight + rowHeight / 2;
      text(ctx, item.word, x + 14, rowY, 17, PALETTE.text, 'left', '700');
      text(ctx, `+${item.points}`, x + width - 14, rowY, 15, PALETTE.gold, 'right', '700');
    }
    if (state.combo > 0) {
      text(ctx, `COMBO x${state.combo + 1}`, x + width / 2, y + maxRows * rowHeight + 40, 18, PALETTE.gold, 'center', '800');
    }
  }

  function drawButtons() {
    const s = LAYOUT.shuffle;
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, s.x, s.y, s.width, s.height, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, s.x, s.y, s.width, s.height, 8);
    ctx.stroke();
    text(ctx, 'Shuffle  (S)', s.x + s.width / 2, s.y + s.height / 2, 16, PALETTE.text, 'center', '700');
    const h = LAYOUT.hint;
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, h.x, h.y, h.width, h.height, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, h.x, h.y, h.width, h.height, 8);
    ctx.stroke();
    text(ctx, 'Hint  (H)', h.x + h.width / 2, h.y + h.height / 2, 16, PALETTE.text, 'center', '700');
    text(ctx, 'Click two tiles to forge  •  P pauses  •  3:00 on the clock', 640, 672, 14, PALETTE.muted, 'center', '600');
  }

  function drawTitle(state, best) {
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, 'WORDFORGE', 640, 96, 64, PALETTE.accent, 'center', '800');
    text(ctx, 'Forge two words into one real word.', 640, 146, 22, PALETTE.text, 'center', '600');
    // How-to-play panel: the rules, the controls and the twist, all on screen.
    const px = 290;
    const py = 186;
    const pw = 700;
    const ph = 330;
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, px, py, pw, ph, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, px, py, pw, ph, 14);
    ctx.stroke();
    text(ctx, 'HOW TO PLAY', 640, py + 34, 22, PALETTE.accent, 'center', '800');
    const lines = [
      ['1.', 'You get 8 word tiles. Click any two to throw them in the forge.'],
      ['2.', 'If they make a REAL compound word, it forges: SUN + FLOWER = SUNFLOWER.'],
      ['3.', 'Longer words score more. Forging fast builds a combo bonus.'],
      ['4.', 'A wrong pair fizzles and costs 5 points. Shuffle (S) deals fresh tiles for 15.'],
      ['5.', 'Hint (H) shows you one pair that works. You have 3:00 — forge them all!'],
    ];
    let ly = py + 84;
    for (const [num, line] of lines) {
      text(ctx, num, px + 36, ly, 18, PALETTE.gold, 'left', '800');
      text(ctx, line, px + 62, ly, 17, PALETTE.text, 'left', '600');
      ly += 34;
    }
    text(ctx, 'THE TWIST: the words themselves are the ingredients —', 640, py + 268, 16, PALETTE.muted, 'center', '600');
    text(ctx, 'every tile is part of several real words. Find them all.', 640, py + 292, 16, PALETTE.muted, 'center', '600');
    if (best > 0) text(ctx, `Best score: ${best}`, 640, 566, 20, PALETTE.gold, 'center', '800');
    text(ctx, 'Click or press Space to start', 640, 612, 22, PALETTE.text, 'center', '700');
    text(ctx, 'Mouse to pick tiles  •  Keys 1–8 pick tiles  •  P pauses', 640, 648, 15, PALETTE.muted, 'center', '600');
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, 'PAUSED', 640, 330, 52, PALETTE.text, 'center', '800');
    text(ctx, 'Press P or click to keep forging', 640, 392, 20, PALETTE.muted, 'center', '600');
  }

  function drawOver(state, best) {
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, "TIME'S UP!", 640, 120, 56, PALETTE.accent, 'center', '800');
    text(ctx, `Final score: ${state.score}`, 640, 200, 34, PALETTE.text, 'center', '800');
    text(ctx, `Words forged: ${state.forged.length}   •   Best: ${Math.max(best, state.score)}`, 640, 250, 20, PALETTE.muted, 'center', '600');
    const top = [...state.forged].sort((a, b) => b.points - a.points).slice(0, 5);
    text(ctx, 'YOUR BEST FORGES', 640, 310, 18, PALETTE.accent, 'center', '800');
    let ly = 348;
    for (const item of top) {
      text(ctx, `${item.word}`, 520, ly, 20, PALETTE.text, 'left', '700');
      text(ctx, `+${item.points}`, 760, ly, 20, PALETTE.gold, 'right', '700');
      ly += 32;
    }
    if (top.length === 0) text(ctx, 'No words forged this time.', 640, 348, 20, PALETTE.muted, 'center', '600');
    text(ctx, 'Click or press Space to play again', 640, 600, 22, PALETTE.text, 'center', '700');
  }

  function draw(state, screen, best) {
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    if (screen === SCREEN_TITLE) {
      drawTitle(state, best);
      return;
    }
    if (screen === SCREEN_OVER) {
      drawOver(state, best);
      return;
    }
    drawTopBar(state, best);
    drawForge(state);
    drawHand(state);
    drawForged(state);
    drawButtons();
    if (screen === SCREEN_PAUSED) drawPaused();
  }

  return {
    draw,
    tileAt,
    shuffleAt(x, y) {
      return inRect(x, y, LAYOUT.shuffle);
    },
    hintAt(x, y) {
      return inRect(x, y, LAYOUT.hint);
    },
  };
}
