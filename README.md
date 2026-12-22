# Salt & Signal — The Keeper's Room

[![make.fun](https://img.shields.io/badge/make.fun-bounty-2c3e46)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![owner](https://img.shields.io/badge/owner-harryypotterzz-c9932f)](https://github.com/harryypotterzz/makefun-best-escape-room-game-20261221)
[![repo](https://img.shields.io/badge/repo-makefun--best--escape--room--game--20261221-33565e)](https://github.com/harryypotterzz/makefun-best-escape-room-game-20261221)

An original escape room game for the Make.fun bounty
[Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600).

You are locked in a lighthouse keeper's room while the storm sea comes back.
One room in a single frame, three locks on the iron-bound door, and every clue
in plain sight:

1. **Lock 1 · Brass padlock** — the brass key hides behind a screwed vent;
   the screwdriver is in a locked drawer; the tiny drawer key is under the rug.
2. **Lock 2 · Keypad** — the keeper set it to low tide, as always. The logbook
   says so, the tide chart is circled in red, and the stopped clock agrees: 04:17.
3. **Lock 3 · Symbol dial** — the 1897 sampler stitches the order:
   *wave greets, bell warns, gull returns.*

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
node serve.ts   # if present, else any static server
```

- **Mouse:** click objects to search them, click an inventory item to hold it,
  then click where to use it. Most uses also work automatically if you carry
  the right item.
- **Keyboard:** `1`–`9` search the rug, drawer, vent, chart, sampler and the
  three locks; type digits on the keypad; `1`–`3` turn the dials; `H` asks for
  a hint once you are stalled; `R` restarts; `Esc` steps back from a close-up.
- Sounds are synthesised in the browser — no audio files, no network.

Escape time, clicks and a keeper's rank are shown when the door opens.

## Layout

- `game/index.html` — the page; everything it loads lives under `game/`
- `game/src/state.js` — the puzzle chain, locks, hints and scoring
- `game/src/room.js` — the painted room: window, desk, rug, cat, door, locks
- `game/src/overlays.js` — keypad, symbol dial and readable-clue close-ups
- `game/src/audio.js` — synthesised clicks, clunks, buzzes and the escape bell
- `game/src/main.js` — HUD, inventory bar, mouse/keyboard, screenshot states
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`
- `screenshots/` — four real renders of the game

MIT licensed. Built for make.fun.
