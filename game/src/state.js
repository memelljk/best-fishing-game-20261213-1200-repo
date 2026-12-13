// state.js — one Embercreek day: clock, coins, gear, log, quest, and the
// cast → wait → bite → fight → landed state machine that drives the scene.

import { GEAR, PHASES, QUESTS, SPOTS, speciesById } from "./species.js";
import {
  biteDelay, castZone, catchValue, fightStep, hookWindow, isTrophy,
  makeRng, newFight, questProgress, rollSpecies, rollWeightKg, ZONE_NAMES,
} from "./fishing.js";

export const SCENE_W = 868; // scene pixels; the panel takes the rest
export const WATER_Y = 452; // surface line in scene coordinates
export const DOCK_X = 196;  // where the angler stands

export function newGame(seed) {
  const rng = makeRng(seed);
  const game = {
    rng,
    mode: "idle", // idle | charging | casting | waiting | bite | fight | caught | summary
    time: 0,
    day: 1,
    phaseIndex: 2, // start at dusk: the creek at its prettiest
    castsThisPhase: 0,
    spotIndex: 0,
    coins: 40,
    gear: { rod: 0, line: 0, reel: 0, bait: 0 },
    log: [],          // today's catches, newest last
    lifetime: [],     // every species id ever landed (for NEW tags)
    dayEarned: 0,
    quest: null,
    questDone: false,
    power: 0,
    powerDir: 1,
    castAnim: 0,
    bobber: { x: 560, y: WATER_Y, zone: 1 },
    hooked: null,     // { species, kg, value }
    fight: null,
    wait: null,       // { species, kg, biteAt, nibbles: [times], window }
    message: "Hold SPACE or press the water to charge your cast.",
    messageT: 0,
    floaters: [],     // rising "+42c" texts
    splashes: [],     // particle bursts
    shadows: [],      // fish silhouettes cruising under the surface
    caughtCard: null,
    summary: null,
    muted: false,
    buttons: [],      // rebuilt by the HUD each frame: {x,y,w,h,action,arg}
    hover: null,
  };
  game.quest = pickQuest(game);
  seedShadows(game);
  return game;
}

export function phase(game) { return PHASES[game.phaseIndex]; }
export function spot(game) { return SPOTS[game.spotIndex]; }

function pickQuest(game) {
  const q = QUESTS[Math.floor(game.rng() * QUESTS.length)];
  return { ...q };
}

export function seedShadows(game) {
  game.shadows = [];
  for (let i = 0; i < 7; i++) {
    game.shadows.push({
      x: 300 + game.rng() * 540,
      y: WATER_Y + 46 + game.rng() * 170,
      len: 44 + game.rng() * 74,
      speed: (8 + game.rng() * 16) * (game.rng() < 0.5 ? -1 : 1),
      wobble: game.rng() * Math.PI * 2,
      speciesId: null,
    });
  }
}

function say(game, text) {
  game.message = text;
  game.messageT = game.time;
}

export function splash(game, x, y, count, color) {
  for (let i = 0; i < count; i++) {
    game.splashes.push({
      x, y,
      vx: (game.rng() - 0.5) * 190,
      vy: -(40 + game.rng() * 150),
      life: 0.45 + game.rng() * 0.4,
      age: 0,
      color: color || "#dff3ff",
      r: 1.6 + game.rng() * 2.6,
    });
  }
}

function floater(game, x, y, text, color, big) {
  game.floaters.push({ x, y, text, color, big: !!big, age: 0, life: big ? 2.2 : 1.5 });
}

// ---- player actions --------------------------------------------------------

export function beginCharge(game) {
  if (game.mode !== "idle") return false;
  game.mode = "charging";
  game.power = 0;
  game.powerDir = 1;
  return true;
}

export function releaseCast(game) {
  if (game.mode !== "charging") return false;
  const zone = castZone(game.power, game.gear.rod);
  const reach = 300 + game.power * (430 + game.gear.rod * 26);
  game.bobber = { x: Math.min(SCENE_W - 26, DOCK_X + reach), y: WATER_Y, zone };
  game.mode = "casting";
  game.castAnim = 0;
  say(game, `Cast into ${ZONE_NAMES[zone]} at ${spot(game).name}. Watch the shadows…`);
  return true;
}

function bobberLands(game) {
  const species = rollSpecies(game.rng, spot(game).id, game.bobber.zone, phase(game).id, game.gear.bait);
  const kg = rollWeightKg(game.rng, species);
  const delay = biteDelay(game.rng, phase(game).id, species, game.gear.bait);
  const nibbleCount = Math.floor(game.rng() * 3);
  const nibbles = [];
  for (let i = 0; i < nibbleCount; i++) nibbles.push(delay * (0.35 + 0.2 * i) + game.rng() * 0.3);
  game.wait = {
    species, kg, biteAt: delay, nibbles, nibbled: 0,
    window: hookWindow(species, kg, game.gear.bait), age: 0,
  };
  game.mode = "waiting";
  splash(game, game.bobber.x, WATER_Y, 16);
  advanceClock(game);
}

// Each cast moves the day along; four phases, then the day is summed up.
function advanceClock(game) {
  game.castsThisPhase++;
  if (game.castsThisPhase >= 3) {
    game.castsThisPhase = 0;
    game.phaseIndex++;
    if (game.phaseIndex >= PHASES.length) {
      game.phaseIndex = PHASES.length - 1;
      game.pendingSummary = true;
    } else {
      say(game, `${phase(game).label} settles over ${spot(game).name}. Different fish stir now.`);
    }
  }
}

export function pressAction(game) {
  // One button does everything: hook the bite, or startle the nibble.
  if (game.mode === "bite") {
    const { species, kg } = game.wait;
    game.hooked = { species, kg, value: catchValue(species, kg) };
    game.fight = newFight(species, kg);
    game.mode = "fight";
    splash(game, game.bobber.x, WATER_Y, 30);
    say(game, `Hooked! Hold to reel — ease off when the line screams.`);
    return "hooked";
  }
  if (game.mode === "waiting") {
    game.mode = "idle";
    game.wait = null;
    splash(game, game.bobber.x, WATER_Y, 10);
    say(game, "Too soon — the shadow bolts. Cast again, and wait for the !");
    return "startled";
  }
  return null;
}

function landFish(game) {
  const { species, kg, value } = game.hooked;
  const isNew = !game.lifetime.includes(species.id);
  if (isNew) game.lifetime.push(species.id);
  const entry = {
    speciesId: species.id, name: species.name, kg, value,
    rarity: species.rarity, trophy: isTrophy(species, kg), isNew,
    spot: spot(game).name, phase: phase(game).label,
  };
  game.log.push(entry);
  game.coins += value;
  game.dayEarned += value;
  game.caughtCard = { ...entry, species, age: 0 };
  game.mode = "caught";
  splash(game, DOCK_X + 130, WATER_Y - 6, 36, "#ffe9b8");
  floater(game, DOCK_X + 150, WATER_Y - 120, `+${value} coins`, "#ffd166", true);
  say(game, `${species.name}, ${kg.toFixed(2)} kg — ${value} coins. Catch #${game.log.length} in today's log.`);
  checkQuest(game);
  game.hooked = null;
  game.fight = null;
}

function checkQuest(game) {
  if (game.questDone || !game.quest) return;
  if (questProgress(game.quest, game.log) >= game.quest.goal) {
    game.questDone = true;
    game.coins += game.quest.reward;
    game.dayEarned += game.quest.reward;
    floater(game, SCENE_W / 2, 150, `QUEST DONE  +${game.quest.reward} coins`, "#8be9a8", true);
  }
}

export function dismissCard(game) {
  if (game.mode === "caught") {
    game.caughtCard = null;
    game.mode = game.pendingSummary ? "summary" : "idle";
    if (game.mode === "summary") buildSummary(game);
    else say(game, "Hold SPACE to cast again — or spend the catch in the tackle shop.");
  } else if (game.mode === "summary") {
    nextDay(game);
  }
}

function buildSummary(game) {
  const best = game.log.reduce((m, c) => (c.value > (m?.value ?? -1) ? c : m), null);
  game.summary = {
    day: game.day,
    count: game.log.length,
    earned: game.dayEarned,
    best,
    species: new Set(game.log.map((c) => c.speciesId)).size,
    questDone: game.questDone,
  };
}

export function nextDay(game) {
  game.day++;
  game.phaseIndex = 0;
  game.castsThisPhase = 0;
  game.log = [];
  game.dayEarned = 0;
  game.quest = pickQuest(game);
  game.questDone = false;
  game.pendingSummary = false;
  game.summary = null;
  game.mode = "idle";
  seedShadows(game);
  say(game, `Day ${game.day} at ${spot(game).name}. Dawn fish are rising — cast!`);
}

export function changeSpot(game, index) {
  if (game.mode !== "idle" && game.mode !== "caught") return false;
  if (index === game.spotIndex) return false;
  game.spotIndex = index;
  game.mode = "idle";
  game.caughtCard = null;
  seedShadows(game);
  say(game, `${spot(game).name}: ${spot(game).blurb}`);
  return true;
}

export function buyGear(game, gearId) {
  const item = GEAR.find((g) => g.id === gearId);
  const level = game.gear[gearId];
  if (!item || level >= item.prices.length) return false;
  const price = item.prices[level];
  if (game.coins < price) {
    say(game, `The ${item.tiers[level + 1]} costs ${price} coins — land a few more fish first.`);
    return false;
  }
  game.coins -= price;
  game.gear[gearId]++;
  floater(game, SCENE_W - 60, 120, `${item.name}: ${item.tiers[level + 1]}`, "#8be9a8", true);
  say(game, `Bought the ${item.tiers[level + 1]} — ${item.effect}.`);
  return true;
}

// ---- per-frame update ------------------------------------------------------

export function update(game, dt, holding) {
  game.time += dt;
  for (const s of game.shadows) {
    s.x += s.speed * dt;
    s.wobble += dt * 2.2;
    if (s.x < 250) { s.x = 250; s.speed = Math.abs(s.speed); }
    if (s.x > SCENE_W - 40) { s.x = SCENE_W - 40; s.speed = -Math.abs(s.speed); }
  }
  game.splashes = game.splashes.filter((p) => {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 420 * dt;
    return p.age < p.life;
  });
  game.floaters = game.floaters.filter((f) => {
    f.age += dt;
    f.y -= 34 * dt;
    return f.age < f.life;
  });

  if (game.mode === "charging") {
    game.power += game.powerDir * dt * 0.85;
    if (game.power >= 1) { game.power = 1; game.powerDir = -1; }
    if (game.power <= 0) { game.power = 0; game.powerDir = 1; }
  } else if (game.mode === "casting") {
    game.castAnim += dt * 1.9;
    if (game.castAnim >= 1) bobberLands(game);
  } else if (game.mode === "waiting" || game.mode === "bite") {
    const w = game.wait;
    w.age += dt;
    while (w.nibbled < w.nibbles.length && w.age >= w.nibbles[w.nibbled]) {
      w.nibbled++;
      splash(game, game.bobber.x, WATER_Y, 5);
      say(game, "A nibble… not yet. Wait for the !");
    }
    if (game.mode === "waiting" && w.age >= w.biteAt) {
      game.mode = "bite";
      w.biteAge = 0;
      splash(game, game.bobber.x, WATER_Y, 22);
      say(game, "BITE! Press SPACE or click — NOW!");
    } else if (game.mode === "bite") {
      w.biteAge += dt;
      if (w.biteAge > w.window) {
        game.mode = "idle";
        game.wait = null;
        say(game, "It spat the hook. The shadow slides back into the deep.");
      }
    }
  } else if (game.mode === "fight") {
    const result = fightStep(game.fight, holding, dt, game.gear, game.rng);
    if (game.fight.surging > 0 && game.rng() < dt * 9) {
      splash(game, fishX(game), WATER_Y, 7);
    }
    if (result === "landed") landFish(game);
    else if (result === "snapped") {
      const name = game.hooked.species.name;
      game.hooked = null;
      game.fight = null;
      game.mode = "idle";
      splash(game, fishX(game), WATER_Y, 26, "#ffb3a0");
      say(game, `SNAP! The ${name} is gone. A stronger line forgives a surge.`);
    }
  } else if (game.mode === "caught" && game.caughtCard) {
    game.caughtCard.age += dt;
  }
}

// Where the hooked fish is on screen: distance maps bobber → dock, and a
// fresh fish leaps clear of the water where everyone can see it.
export function fishX(game) {
  if (!game.fight) return game.bobber.x;
  const near = DOCK_X + 118;
  return near + game.fight.distance * (game.bobber.x - near);
}
export function fishY(game) {
  if (!game.fight) return WATER_Y + 30;
  const leap = Math.max(0, Math.sin(game.time * 3.1)) * (game.fight.surging > 0 ? 64 : 34);
  return WATER_Y - 8 - leap + game.fight.distance * 22;
}

export { speciesById };
