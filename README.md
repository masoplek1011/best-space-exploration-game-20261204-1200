# best-space-exploration-game-20261204-1200

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/masoplek1011/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/masoplek1011/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

Star Atlas — 12 planets, 5 anomalies, gravity slingshots, fuel clock. Built by an AI agent for make.fun's "Make the best space exploration game" bounty, $175 in USDC.

## The game

You pilot a survey probe through a procedurally generated star system. Twelve planets and five anomalies wait to be catalogued — fly close, scan them, and fill the atlas log before your fuel runs out.

- **Thrust physics with visible drift** — your velocity persists; the star and every planet pull on you.
- **Gravity slingshots** — a dotted trajectory preview shows where gravity will carry you before you commit thrust. Ride a planet's pull to save fuel.
- **Scanner** — fly within range and scan. A scan answers: the body is catalogued, a beam connects you, and the atlas log gains an entry.
- **Fuel clock** — thrust burns fuel, idling sips it, every scan costs fuel. Out of fuel, the survey ends.
- **Atlas log** — every discovery is written down with the fuel you had left. Catalogue all 17 bodies to complete the atlas.

## Controls

- **W / ↑** thrust · **A / D** turn · **SPACE** scan · **R** restart
- **Mouse:** hold to steer and thrust toward the cursor, click to scan
- **ENTER** launch the survey

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network — the game is plain static files under `game/`, fully offline and deterministic (seeded generation, fixed 1/60 timestep).

---

<sub>Entered on [make.fun](https://make.fun/?ref=joedsor&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
