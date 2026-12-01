# Bloom Bazaar — a market-stall garden game

[![Built for make.fun](https://img.shields.io/badge/make.fun-bounty-ff5a4e)](https://make.fun/competitions/best-gardening-game-20261201-2200)

An entry for the make.fun bounty **[Make the best gardening game](https://make.fun/competitions/best-gardening-game-20261201-2200)**.

## The game

You run a market stall garden. Plant seeds in your beds, water them ripe with
your watering can, harvest into the basket, and sell — or fill customer orders
before their deadlines for bonus coins. Spend coins on a bigger watering can
and extra beds. A season is 7 days; the year is 4 seasons. Finish the year rich.

- **Beds with crops at every growth stage** — seedling, sprout, growing, ripe
- **Watering can in hand** — it follows your mouse; water is a real resource
- **Seed inventory and harvest basket** — buy seeds, sell the harvest
- **Season calendar** — 7-day strip, today highlighted, season totals at each season end
- **Customer orders** — grow to order, beat the deadline, earn the bonus
- **Stall upgrades** — big can (10 water), extra beds (up to 8)
- **Title screen, pause, instant restart, day/season/year-end totals**
- **Synthesized WebAudio sound effects** — no audio files
- **Original canvas-drawn sprites** — no images, no network requests

## Play

Open `game/index.html` in a desktop browser (or `node serve.mjs` — see below —
then open http://localhost:8080). Mouse to plant, water and harvest; keyboard:

| Key | Action |
| --- | ------ |
| 1–5 | Pick a seed (lettuce, carrot, sunflower, tomato, pumpkin) |
| W | Watering can |
| H | Harvest hands |
| F | Refill the can at the well |
| Space | End the day (moist soil grows crops overnight) |
| P | Pause |
| R | Restart the year |
| M | Mute |

## Build

`main.ts` (Node 22, stdlib only) copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Run it twice and diff the outputs — they must be byte-identical.

## Files

- `game/index.html` — the page
- `game/src/config.js` — crops, seasons, prices
- `game/src/state.js` — game state and rules
- `game/src/render.js` — all canvas drawing
- `game/src/audio.js` — synthesized sound effects
- `game/src/shots.js` — screenshot staging (`?shot=start|play|end`)
- `game/src/main.js` — input and game loop
- `vendor/makefun-game.ts` — make.fun dossier library (kit copy, unchanged)
- `screenshots/` — the entry's screenshots (first by name is the cover)

## License

MIT — see `LICENSE`.
