# 🏮 LANTERNFALL — Nine Lanterns over the Flood

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/rsronihasan5/best-card-game-20261218-0000-entry/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/rsronihasan5/best-card-game-20261218-0000-entry/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

Entered in [Make the best card game on make.fun](https://make.fun/c/best-card-game-20261218-0000).

A lane-duelling card game against **Mother Vane, Keeper of the Flood**. She commits her
cards face-down first — suit and power declared — then you counter-play across three
drowned lanes (West Ford, Bell Bridge, East Steps).

## How it plays

- **Telegraphed rival:** her intent sits in the lanes with ⚠ WILL PLAY tags before you move.
- **Counter wheel:** ▲ Ember burns ◆ Thorn, ◆ chokes ★ Bell, ★ stills ● Tide, ● drowns ▲ (+2 power).
- **Oil economy:** 3 oil, +1 per round to 7. 44 original cards, 8 keywords
  (Guard, Surge, Kindle, Mend, Pierce, Echo, Rally, Drain).
- **Named combos:** Twin Flames, Full Peal, Rainbow of Lanterns, Rising Stair…
- **Second systems:** draft 1 of 3 relics (12 total) and 1 of 3 cards after every night.
- **Modes:** Five Nights campaign, Quick Duel, Endless Flood. Three difficulties.
- **Feel:** deal/flip/snap animation, combo banners, WebAudio bells, undo, a hint
  lantern that brute-forces every legal line, live log, score breakdown.
- **Keys:** `1–9` pick a card, `Q/W/E` play to a lane, `Enter` end turn, `U` undo, `H` hint.

## Run it

Static files, no build step, no network: serve `game/` with any static server
(`node serve.ts`, then http://localhost:8080) or open `game/index.html` in desktop Chrome.

`node main.ts` hands the entry in: it copies `game/` and `screenshots/` to `/output`
(or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `vendor/makefun-game.ts`.

## Layout

One job per file: `game/js/` holds rng, cards-data, deck, combos, combat, rival-ai,
relics, campaign, state (engine), hint, audio, fx, input, render-cards, render-board,
render-screens and main; `game/css/` holds theme, cards, board, screens and fx.

MIT licensed. Original idea, names, art (CSS/emoji) and sounds (WebAudio).
