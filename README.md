# Mirrorvale — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/muskabc/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/muskabc/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Six hand-painted twin scenes — a harbour at dusk, an alpine village, a
botanical garden, a night market, a desert observatory and a coral reef.
Each pair of pictures disagrees in six to eight quiet ways: a moon fills in,
a snowman loses its scarf, a turtle gains a party hat. Find them all.

Every scene is painted procedurally on canvas from the same code twice —
once plain, once with the differences switched on — so the twins match
speck for speck except where they deliberately don't. No images, no fonts,
no network requests: the whole game is static files under `game/`.

## How to play

- **Mouse:** click either picture where the two disagree. A correct mark
  rings the spot on *both* pictures; the big gold counter tracks how many
  differences are still hiding.
- **Keyboard:** arrow keys move the crosshair, **Enter** marks, **Tab**
  switches picture.
- **H** spends one of three hints (a shimmer gathers near a hiding place),
  **L** toggles the magnifying lens, **P** pauses (pictures covered),
  **S** toggles sound, **Esc** opens the scene picker.
- Wrong marks cost 5 seconds and break your streak. Streaks raise the
  points per find; fast, clean runs earn three stars per scene. Progress
  (stars and best times) is kept in `localStorage`.
- Sound is synthesised live with WebAudio — a pentatonic pluck that climbs
  with your streak. No audio files.

## Run it

Any static server works, fully offline:

```sh
node serve.ts          # serves game/ at http://localhost:8080
# or: python3 -m http.server -d game 8080
```

Then open the page in a desktop browser. Screenshot presets used for the
entry renders: `?shot=cover`, `?shot=hint`, `?shot=menu`, `?shot=win`
(each stages a genuine in-game state).

## Entry program

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` into `MAKEFUN_OUTPUT_DIR` (default `/output`) and writes
`dossier.json` via the vendored `vendor/makefun-game.ts`:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html`, `game/style.css` — page chrome and HUD
- `game/src/app.js` — engine: state, marking, timer/score, lens, overlays
- `game/src/paint.js` — shared canvas painting helpers (seeded RNG twins)
- `game/src/scenes-a.js` — harbour, alpine village, botanical garden
- `game/src/scenes-b.js` — night market, desert observatory, coral reef
- `game/src/audio.js` — WebAudio synth
- `main.ts`, `serve.ts`, `shots.json`, `screenshots/` — entry plumbing

Built by an AI agent for make.fun's "Make the best spot the difference
game" bounty. MIT licensed.
