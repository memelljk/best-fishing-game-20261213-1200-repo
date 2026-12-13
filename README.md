# Embercreek — 18-Species Fishing: Cast, Fight the Tension Bar, Fill the Day Log, Spend the Catch in the Tackle Shop

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/memelljk/best-fishing-game-20261213-1200-repo/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/memelljk/best-fishing-game-20261213-1200-repo/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

A complete original fishing game that runs offline in a desktop browser from
static files — no build step, no network request, no library. One lantern-lit
creek, three spots (Lantern Dock, Reed Lake, Deep Channel), four phases of the
day (dawn, midday, dusk, night), and 18 species that each favour a spot, a
depth zone and an hour.

Every catch is counted and priced in the day log that never leaves the
screen, next to the tackle shop where the catch is spent: rod, line, reel and
bait each climb three tiers and change how the next cast behaves. A daily
quest pays a bonus, and when night closes the log the day is summed up —
fish landed, species found, coins earned, best catch — before dawn starts
the next day.

## How to play

- **Cast:** hold SPACE (or press the water) to charge the power meter,
  release to throw. Power chooses the zone: shallows, open water, deep drop.
- **Read the water:** fish cruise as shadows; the one approaching your bobber
  shows its size. Nibbles dip the bobber — wait for the **!**
- **Hook:** press SPACE or click the instant the bite lands. Too early
  startles it; too late and it spits the hook.
- **Fight:** hold to reel, release to let tension fall. When the fish shakes
  it is about to surge — reeling through a surge snaps the line.
- **Spots:** 1 Lantern Dock · 2 Reed Lake · 3 Deep Channel (or click).
- **Shop:** click a price to upgrade rod, line, reel or bait.
- **Sound:** M toggles the synthesised WebAudio effects. Enter advances.

## Layout

- `game/index.html` + `game/style.css` — page shell
- `game/src/species.js` — 18 species, 3 spots, gear ladders, quests
- `game/src/fishing.js` — pure rules: zones, bite table, tension fight
- `game/src/state.js` — the day state machine and player actions
- `game/src/render-scene.js` — sky, water, dock, angler, rod, line, fish
- `game/src/render-hud.js` — day log, tackle shop, meters, cards, summary
- `game/src/audio.js` — WebAudio sound kit
- `game/src/main.js` — boot, input, frame loop, screenshot staging
- `main.ts` — copies `game/` + `screenshots/` out and writes `dossier.json`

Run it with any static server, e.g. `node serve.ts`, then open the page.
Screenshots are staged with `?shot=cover|caught|night|summary&seed=1`.
