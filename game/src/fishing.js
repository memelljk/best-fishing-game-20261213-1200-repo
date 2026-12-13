// fishing.js — the pure rules of Embercreek: casting zones, which fish
// bites, how the tension fight runs, and what a catch is worth. No DOM in
// here, so the whole loop can be play-tested headlessly in Node.

import { RARITY, speciesAt } from "./species.js";

// A tiny seedable RNG (mulberry32) so ?seed= screenshots are reproducible.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Cast power 0..1 lands in one of three depth zones. A better rod stretches
// the far zone; the zone is what the player is really choosing.
export function castZone(power, rodLevel) {
  const farAt = 0.72 - rodLevel * 0.05;
  const midAt = 0.38 - rodLevel * 0.02;
  if (power >= farAt) return 2;
  if (power >= midAt) return 1;
  return 0;
}
export const ZONE_NAMES = ["the shallows", "open water", "the deep drop"];

// Weight of one species in the bite table: rarity is the base, matching the
// cast zone and the favoured phase multiply it, bait lifts rare fish.
export function biteWeight(species, zone, phaseId, baitLevel) {
  let w = RARITY[species.rarity].weight;
  if (species.depth === zone) w *= 2.6;
  else if (Math.abs(species.depth - zone) === 1) w *= 0.55;
  else w *= 0.16;
  if (species.favours === phaseId) w *= 2.1;
  if (species.rarity >= 2) w *= 1 + baitLevel * 0.55;
  return w;
}

export function rollSpecies(rng, spotId, zone, phaseId, baitLevel) {
  const pool = speciesAt(spotId);
  let total = 0;
  const weights = pool.map((s) => {
    const w = biteWeight(s, zone, phaseId, baitLevel);
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

// Weight skews small: most fish are ordinary, a few are trophies. A trophy
// (top 8% of the range) is worth a bonus and gets called out in the log.
export function rollWeightKg(rng, species) {
  const t = Math.pow(rng(), 1.6);
  const kg = species.minKg + t * (species.maxKg - species.minKg);
  return Math.round(kg * 100) / 100;
}
export function isTrophy(species, kg) {
  return kg >= species.minKg + 0.86 * (species.maxKg - species.minKg);
}
export function catchValue(species, kg) {
  // Square-root weight: a heavy fish is worth more, never absurdly more,
  // so one legendary cannot buy the whole tackle shop.
  const base = species.coinsPerKg * Math.sqrt(kg);
  const rarityBonus = 1 + species.rarity * 0.25;
  const trophyBonus = isTrophy(species, kg) ? 1.4 : 1;
  return Math.max(3, Math.round(base * rarityBonus * trophyBonus));
}

// Seconds until the real bite (after 0-2 nibbles). Better bait, the right
// phase and deeper water all hurry it along; nothing waits forever.
export function biteDelay(rng, phaseId, species, baitLevel) {
  let base = 2.2 + rng() * 3.4;
  if (species.favours === phaseId) base *= 0.72;
  base *= 1 - baitLevel * 0.11;
  return Math.max(0.9, base);
}
// The hook-set window, in seconds. Heavy fish strike fast and leave fast.
export function hookWindow(species, kg, baitLevel) {
  return Math.max(0.42, 0.95 - kg * 0.035 - species.rarity * 0.06 + baitLevel * 0.05);
}

// ---- The fight ------------------------------------------------------------
// state: { distance 0..1 (1 = at the bobber, 0 = landed), tension 0..1,
//          stamina, surge timer }. Holding reels in but loads the line;
// a surging fish multiplies the load. Tension past 1 snaps the line.
export function newFight(species, kg) {
  return {
    distance: 1,
    tension: 0.18,
    stamina: 0.65 + kg * 0.16 + species.rarity * 0.22,
    surgeIn: 1.6,
    surging: 0,
    telegraph: 0,
  };
}

// Returns "landed" | "snapped" | "fighting". dt in seconds.
export function fightStep(fight, holding, dt, gear, rng) {
  const reelPower = 0.16 + gear.rod * 0.035 + gear.reel * 0.02;
  const lineForgiveness = 1 + gear.line * 0.22;

  fight.surgeIn -= dt;
  if (fight.surgeIn <= 0 && fight.surging <= 0 && fight.telegraph <= 0) {
    fight.telegraph = 0.55; // the fish shakes: stop reeling NOW
  }
  if (fight.telegraph > 0) {
    fight.telegraph -= dt;
    if (fight.telegraph <= 0) fight.surging = 0.8 + rng() * 0.7;
  }
  if (fight.surging > 0) {
    fight.surging -= dt;
    if (fight.surging <= 0) fight.surgeIn = 1.4 + rng() * 1.8;
  }

  const tired = fight.stamina <= 0 ? 1.7 : 1;
  if (holding) {
    fight.distance -= reelPower * tired * dt;
    fight.stamina -= dt * (0.16 + gear.reel * 0.045);
    const surgeLoad = fight.surging > 0 ? 2.6 : 1;
    fight.tension += (0.34 * surgeLoad * dt) / lineForgiveness;
  } else {
    fight.tension -= 0.55 * dt;
    // A fresh fish takes line back; a tired one barely moves.
    fight.distance += (fight.stamina > 0 ? 0.045 : 0.012) * dt;
    if (fight.surging > 0) fight.distance += 0.05 * dt;
  }
  fight.tension = Math.max(0, fight.tension);
  fight.distance = Math.min(1.05, fight.distance);

  if (fight.tension >= 1) return "snapped";
  if (fight.distance <= 0) return "landed";
  return "fighting";
}

// Quest progress is derived from the day's log, never stored separately.
export function questProgress(quest, log) {
  if (!quest) return 0;
  if (quest.id === "earn") return log.reduce((sum, c) => sum + c.value, 0);
  if (quest.id === "count") return log.length;
  if (quest.id === "rare") return log.filter((c) => c.rarity >= 2).length;
  if (quest.id === "heavy") return log.reduce((m, c) => Math.max(m, c.kg), 0);
  if (quest.id === "variety") return new Set(log.map((c) => c.speciesId)).size;
  return 0;
}
