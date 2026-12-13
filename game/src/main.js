// main.js — Embercreek boot: canvas, input (keyboard + mouse), the frame
// loop, sound cues on state changes, and ?shot= staging for screenshots.

import { speciesById } from "./species.js";
import { catchValue, isTrophy, newFight } from "./fishing.js";
import {
  beginCharge, buyGear, changeSpot, dismissCard, newGame, pressAction,
  releaseCast, splash, update,
} from "./state.js";
import { drawScene } from "./render-scene.js";
import { drawHud } from "./render-hud.js";
import { ensureAudio, sfx } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 20261213);
const game = newGame(seed);
let holding = false;
let prevMode = game.mode;
let reelTickAt = 0;

function playCue(from, to) {
  if (game.muted) return;
  if (from === "charging" && to === "casting") sfx.cast();
  else if (from === "casting" && to === "waiting") sfx.plip();
  else if (from === "waiting" && to === "bite") sfx.bite();
  else if (from === "bite" && to === "fight") sfx.hook();
  else if (from === "fight" && to === "caught") sfx.landed(game.caughtCard?.rarity ?? 0);
  else if (from === "fight" && to === "idle") sfx.snap();
  else if (from === "waiting" && to === "idle") sfx.plip();
}

// One press does the context action: charge, hook, or startle.
function press() {
  ensureAudio();
  if (game.mode === "idle") beginCharge(game);
  else if (game.mode === "bite" || game.mode === "waiting") pressAction(game);
  else if (game.mode === "caught" || game.mode === "summary") dismissCard(game);
  holding = true;
}
function release() {
  holding = false;
  if (game.mode === "charging") releaseCast(game);
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener("pointerdown", (event) => {
  const pos = canvasPos(event);
  const hit = game.buttons.find((b) => pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h);
  if (hit) {
    ensureAudio();
    if (hit.action === "buy" && buyGear(game, hit.arg) && !game.muted) sfx.coin();
    if (hit.action === "spot") changeSpot(game, hit.arg);
    return;
  }
  press();
});
window.addEventListener("pointerup", release);
canvas.addEventListener("pointermove", (event) => { game.hover = canvasPos(event); });

window.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  if (event.code === "Space") {
    event.preventDefault();
    press();
  } else if (event.code === "Enter") {
    ensureAudio();
    dismissCard(game);
  } else if (event.key >= "1" && event.key <= "3") {
    changeSpot(game, Number(event.key) - 1);
  } else if (event.key.toLowerCase() === "m") {
    game.muted = !game.muted;
    game.message = game.muted ? "Sound off. The creek keeps its own counsel." : "Sound on.";
  }
});
window.addEventListener("keyup", (event) => {
  if (event.code === "Space") release();
});

// ---- screenshot staging (?shot=cover|caught|night|summary&seed=1) ---------
function stagedCatch(speciesId, kg, spotName, phaseLabel) {
  const species = speciesById(speciesId);
  const entry = {
    speciesId, name: species.name, kg, value: catchValue(species, kg),
    rarity: species.rarity, trophy: isTrophy(species, kg),
    isNew: !game.lifetime.includes(speciesId), spot: spotName, phase: phaseLabel,
  };
  if (entry.isNew) game.lifetime.push(speciesId);
  game.log.push(entry);
  game.dayEarned += entry.value;
  return entry;
}

function stageShot(name) {
  game.time = 14.25;
  if (name === "cover") {
    // Dusk at the dock, mid-fight with a Lantern Koi, log and shop full.
    game.phaseIndex = 2;
    game.spotIndex = 0;
    game.coins = 486;
    game.gear = { rod: 1, line: 1, reel: 0, bait: 1 };
    game.quest = { id: "earn", text: (q) => `Earn ${q.goal} coins today`, goal: 600, reward: 120 };
    stagedCatch("ember-minnow", 0.42, "Lantern Dock", "Dusk");
    stagedCatch("dock-perch", 1.18, "Lantern Dock", "Dusk");
    stagedCatch("cinderfin", 1.64, "Lantern Dock", "Dusk");
    stagedCatch("ember-minnow", 0.31, "Lantern Dock", "Dusk");
    stagedCatch("dock-perch", 0.86, "Lantern Dock", "Dusk");
    stagedCatch("mothfish", 1.72, "Lantern Dock", "Dusk");
    game.questDone = true;
    game.dayEarned += 120;
    const species = speciesById("lantern-koi");
    game.hooked = { species, kg: 2.46, value: catchValue(species, 2.46) };
    game.fight = newFight(species, 2.46);
    game.fight.distance = 0.42;
    game.fight.tension = 0.63;
    game.fight.stamina = 0.5;
    game.fight.telegraph = 0.4;
    game.bobber = { x: 742, y: 452, zone: 2 };
    game.mode = "fight";
    game.message = "Lantern Koi on the line — ease off, it is about to surge!";
    splash(game, 560, 452, 26);
  } else if (name === "caught") {
    game.phaseIndex = 0;
    game.spotIndex = 1;
    game.coins = 392;
    game.gear = { rod: 1, line: 0, reel: 1, bait: 1 };
    game.quest = { id: "variety", text: (q) => `Catch ${q.goal} different species`, goal: 4, reward: 90 };
    stagedCatch("sunfin-dace", 0.48, "Reed Lake", "Dawn");
    stagedCatch("velvet-carp", 2.21, "Reed Lake", "Dawn");
    stagedCatch("bramble-pike", 2.87, "Reed Lake", "Dawn");
    const entry = stagedCatch("lily-queen", 2.54, "Reed Lake", "Dawn");
    game.questDone = true;
    game.dayEarned += 90;
    game.caughtCard = { ...entry, species: speciesById("lily-queen"), age: 1 };
    game.mode = "caught";
    game.message = "Lily Queen, 2.54 kg — catch #4 counted in today's log.";
  } else if (name === "night") {
    game.phaseIndex = 3;
    game.spotIndex = 2;
    game.coins = 618;
    game.gear = { rod: 2, line: 1, reel: 1, bait: 2 };
    game.quest = { id: "rare", text: (q) => `Land ${q.goal} rare-or-better fish`, goal: 2, reward: 120 };
    stagedCatch("glass-eel", 0.74, "Deep Channel", "Night");
    stagedCatch("violet-lancer", 1.96, "Deep Channel", "Night");
    stagedCatch("abyss-lantern", 1.38, "Deep Channel", "Night");
    stagedCatch("channel-hake", 1.61, "Deep Channel", "Night");
    const species = speciesById("ember-leviathan");
    game.wait = { species, kg: 8.4, biteAt: 1, nibbles: [], nibbled: 0, window: 0.8, age: 1, biteAge: 0 };
    game.bobber = { x: 716, y: 452, zone: 2 };
    game.mode = "bite";
    game.message = "BITE! Something huge just took the Ember Moth — press SPACE!";
    splash(game, 716, 452, 30);
  } else if (name === "summary") {
    game.phaseIndex = 3;
    game.spotIndex = 1;
    game.coins = 842;
    game.gear = { rod: 2, line: 2, reel: 1, bait: 2 };
    game.quest = { id: "earn", text: (q) => `Earn ${q.goal} coins today`, goal: 600, reward: 120 };
    game.questDone = true;
    stagedCatch("sunfin-dace", 0.52, "Reed Lake", "Dawn");
    stagedCatch("velvet-carp", 2.44, "Reed Lake", "Midday");
    stagedCatch("bramble-pike", 3.18, "Reed Lake", "Midday");
    stagedCatch("lily-queen", 2.54, "Reed Lake", "Dusk");
    stagedCatch("silt-cat", 4.12, "Reed Lake", "Night");
    stagedCatch("reed-crown", 7.86, "Reed Lake", "Dusk");
    game.dayEarned += 120;
    game.summary = {
      day: 1, count: game.log.length, earned: game.dayEarned,
      best: game.log[game.log.length - 1], species: 6, questDone: true,
    };
    game.mode = "summary";
    game.message = "Night closes the log. Spend the day's worth, then dawn again.";
  }
}

const shot = params.get("shot");
if (shot) {
  // Photo staging: fill the frame exactly, no page chrome in the picture.
  document.body.style.padding = "0";
  document.getElementById("fallback").style.display = "none";
  document.getElementById("stage").style.width = "1280px";
  stageShot(shot);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    update(game, dt, holding);
    if (game.mode !== prevMode) {
      playCue(prevMode, game.mode);
      prevMode = game.mode;
    }
    if (game.mode === "fight" && holding && now - reelTickAt > 90 && !game.muted) {
      reelTickAt = now;
      sfx.reelTick();
    }
  }
  drawScene(ctx, game);
  drawHud(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A handle for headless play-tests and curious players in the console.
window.EMBERCREEK = { game, press, release, buyGear, changeSpot };
