[![competition](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/Jake0832/soccer-game/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/Jake0832/soccer-game/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

# Sunset Cup Soccer

An original 5-a-side football game built for the [Make the best soccer game](https://make.fun/bounty/best-soccer-game-20261207-1600) bounty on make.fun. The Ember Foxes take on the Harbor Gulls under the floodlights: a full 90-minute match compressed into 90 seconds, first to three goals wins.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server). No network, no build step, no files beyond this repository.

- **Move** — WASD or arrow keys. You control the ringed Fox; control passes automatically to the Fox nearest the ball.
- **Shoot** — Space, aimed at the Gulls' goal.
- **Pass** — click anywhere on the pitch to pass toward that spot.
- **Sprint** — hold Shift. It drains stamina; ease off to recover it.
- **Restart** — R, at any time. Enter kicks off from the title screen.

Your teammates and all five Gulls are run by a simple AI: they press, support, dribble, shoot when close, and the goalkeepers guard their lines and clear the ball upfield. Tackles happen when a defender closes on the carrier. Goals trigger a celebration and a roaring crowd; the clock runs 00:00 to 90:00, and full time shows the result with a rematch prompt.

## What is in here

- `game/index.html` — the page, a full-screen canvas and a screen-reader status line.
- `game/src/config.js` — every tunable number: pitch, teams, physics, match length.
- `game/src/input.js` — keyboard and mouse state, nothing else.
- `game/src/ball.js` — the football's physics, wall bounces and goal detection.
- `game/src/players.js` — formations, movement, stamina, tackling and the AI.
- `game/src/pitch.js` — the striped pitch, markings, goals, corner flags and crowd.
- `game/src/match.js` — score, clock, phases (kickoff, play, goal, full time).
- `game/src/render.js` — players, ball, scoreboard, banners and screens.
- `game/src/shots.js` — `?shot=` presets for the screenshots.
- `game/src/sound.js` — whistles, kicks and crowd cheers synthesized with Web Audio.
- `game/src/main.js` — the loop that wires it all together.
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `screenshots/` — four real renders of the game: kickoff, open play, a goal, full time.

All art is Canvas 2D shapes drawn in code; all sound is synthesized in code. The game ships no images, fonts or audio files and makes zero network requests.

## License

MIT — see `LICENSE`.
