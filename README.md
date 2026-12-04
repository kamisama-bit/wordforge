# wordforge

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kamisama-bit/wordforge/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kamisama-bit/wordforge/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

WordForge — forge two word tiles into one real compound word (SUN + FLOWER = SUNFLOWER). A small, complete word game: 3-minute rounds, ~150 real English compound words, combo bonuses, and a how-to-play panel on the title screen.

## How to play

- You get 8 word tiles and 3:00 on the clock.
- Click any two tiles (or press keys 1–8) to throw them in the forge.
- If they make a real compound word, it forges: you score points (10 per letter,
  +50 for words of 9 letters or more) and the two tiles are replaced.
- Forging fast builds a combo bonus (up to +75). A wrong pair fizzles and costs
  5 points. Shuffle (S) deals fresh tiles for 15 points. Hint (H) highlights one
  pair that works. P pauses.

## The wordplay

Every tile is a part of several real compound words, so the words themselves are
the ingredients: one tile can unlock many different words, and the game is about
spotting the compounds hiding in your hand. The dictionary holds ~150 real
English compound words (SUNFLOWER, FIREFLY, STARFISH, BOOKWORM, MOONLIGHT …).

## Controls

- Mouse: click tiles to pick them, click Shuffle / Hint.
- Keys 1–8: pick a tile. Space/Enter: start or play again. S: shuffle. H: hint.
  P or Esc: pause.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. Static files under `game/` — no network, no install, no build step. `main.ts` hands the game in by copying `game/` and `screenshots/` to `/output` and writing `dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=g87g5441&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
