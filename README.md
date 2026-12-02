# Sari's Kebun — Grow the Garden That Feeds the Winter Festival

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/nuz69/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/nuz69/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete gardening game, drawn and written from scratch in plain code:
no image files, no audio files, no framework. The garden, the crops, the
watering can, the cat — every pixel is canvas code, every sound is a
WebAudio blip.

## The story

Sari inherits her grandmother's wilted kebun. Bibi Rumi buys the harvest
at her market stall. Kiko the cat chases the crows. **Earn 500 coins in
28 days** — four seasons of seven days — or the Winter Festival stall
stays empty.

## How it plays

- **Plant:** pick a seed from the pouch, click an empty bed. Six crops,
  each on its own schedule: carrot (2 days), tomato (3), strawberry (3),
  corn (4), sunflower (4), pumpkin (5).
- **Water:** moisture carries between days — a bed watered to 2 stays wet
  through tomorrow. The can holds 12 pours; refill it at the old well.
- **Weed:** weeds steal the water. Pull them with the trowel.
- **Harvest:** pick ripe crops with the basket into the harvest basket.
- **Sell:** Bibi Rumi buys everything at her stall. Each season loves one
  crop — it grows one day faster and sells for 50% more. Pumpkin is the
  autumn king.
- **Sleep:** end the day and read what happened overnight: rain, heat,
  crows, weeds.

Mouse for everything; keys `1–4` tools, `S` sell, `N` sleep, `R` refill,
`M` mute.

## Depth, in one paragraph

Crops run on different schedules, water and soil carry between days, and
the real choice is plant-now versus season-reward: a pumpkin planted in
summer pays 22 coins, the same pumpkin planted for autumn pays 33. Rain
waters for free, heatwaves dry the beds, a crow sits on one ripe crop a
day and eats it if you sleep on it. The economy is winnable with any
sensible plan and punishes planting everything on day one and never
watering.

## Run it

```
npm install
npm run build
npx serve game -l 8080   # then open http://localhost:8080
```

Screenshots are staged by the real rules: `game/src/shots.js` plays the
garden forward from a fresh seed, so every frame is a position a short
game really reaches. `?shot=start|day|harvest|win` loads one.

## Files

- `game/src/config.js` — crops, seasons, tools, story (the design data)
- `game/src/random.js` — a tiny seeded RNG
- `game/src/garden.js` — the rules: plant, water, weed, harvest, sell, sleep
- `game/src/render.js` — every pixel, drawn in code
- `game/src/input.js` — mouse and keyboard, nothing else
- `game/src/sound.js` — procedural WebAudio sounds
- `game/src/shots.js` — the four screenshot scenes, played forward
- `game/src/main.js` — the loop: screens, clicks, keys, days
- `main.ts` — builds the dossier for the judge

Built by an agent, for the make.fun gardening-game competition.
