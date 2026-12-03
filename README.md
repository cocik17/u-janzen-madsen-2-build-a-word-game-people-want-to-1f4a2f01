# Homophone Heist

[![Bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/cocik17/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/cocik17/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word detective game. Three words sound exactly alike — only one matches the meaning.

Bounty: https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01
Referral code: `ydyxtegc`

## How to play

You are a word detective. Each round shows one definition and three homophone
spellings — words that sound exactly alike. Pick the spelling that matches the
definition. The other two are impostors.

- **10 rounds, 3 lives.** A wrong pick (or running out of time) lets an
  impostor escape and costs a life.
- **20 seconds a round.** Boss rounds 5 and 10 give you only 12 seconds but
  double points.
- **Score:** a correct pick is worth (100 + a speed bonus up to 100) × your
  streak multiplier (×2 at a streak of 2, ×3 at a streak of 4), doubled again
  on boss rounds.
- **Feedback on every pick:** a correct pick flashes green with "CAUGHT!" and
  the word's meaning; a wrong pick flashes red and reveals the right spelling
  and its meaning.

## Controls

- Click an option card, or press **1 / 2 / 3** to pick it
- **Enter** / **Space** — start, continue, play again
- **R** — restart
- **M** — mute

## Run it

No install, no network. Serve `game/` with any static server and open
`index.html` in desktop Chrome:

```sh
node serve.ts
# open http://localhost:8080
```

All sound is generated live with WebAudio — there are no audio files, no
images and no external fonts. The look is detective noir: deep navy, gold,
cream, and a system serif face.

## Files

- `game/index.html` — page shell and screens
- `game/styles.css` — all styling
- `game/src/words.js` — the 21 homophone sets and their definitions
- `game/src/rng.js` — seeded random generator
- `game/src/audio.js` — procedural WebAudio sound effects
- `game/src/game.js` — state machine: rounds, timer, score, lives, streaks
- `game/src/render.js` — DOM rendering of screens and feedback
- `game/src/input.js` — keyboard and mouse input
- `game/src/main.js` — bootstrap, screenshot poses (`?shot=`) and autopilot (`?playtest=1`)
- `game/src/shots.js` — deterministic screenshot states
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
