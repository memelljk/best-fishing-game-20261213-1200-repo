// species.js — Embercreek's fish, spots, gear and daily quests (pure data).
// Every species lives at one spot, favours one phase of the day, and has its
// own silhouette, colours and pattern so a catch reads at thumbnail size.

export const PHASES = [
  { id: "dawn", label: "Dawn", clock: "06:00" },
  { id: "day", label: "Midday", clock: "11:00" },
  { id: "dusk", label: "Dusk", clock: "17:30" },
  { id: "night", label: "Night", clock: "21:00" },
];

export const SPOTS = [
  {
    id: "dock", name: "Lantern Dock", key: "1",
    blurb: "Warm boards, lamplight, honest fish.",
    depthNote: "Shallows to the lantern posts",
  },
  {
    id: "reeds", name: "Reed Lake", key: "2",
    blurb: "Lily pads hide round, heavy bodies.",
    depthNote: "Cast past the pads for the big ones",
  },
  {
    id: "deep", name: "Deep Channel", key: "3",
    blurb: "Cold black water. Something long lives here.",
    depthNote: "Far casts reach the channel drop",
  },
];

// rarity: 0 common, 1 uncommon, 2 rare, 3 legendary.
// shape drives the silhouette in render-scene.js; pattern its markings.
export const SPECIES = [
  // Lantern Dock
  { id: "ember-minnow", name: "Ember Minnow", spot: "dock", rarity: 0, shape: "slim", pattern: "stripe",
    body: "#f2a65a", belly: "#ffe3b3", fin: "#d96f32", minKg: 0.1, maxKg: 0.5, coinsPerKg: 60, favours: "dawn", depth: 0 },
  { id: "dock-perch", name: "Dock Perch", spot: "dock", rarity: 0, shape: "round", pattern: "bands",
    body: "#7fb069", belly: "#e9f5c8", fin: "#4c7a45", minKg: 0.3, maxKg: 1.4, coinsPerKg: 55, favours: "day", depth: 0 },
  { id: "cinderfin", name: "Cinderfin", spot: "dock", rarity: 1, shape: "slim", pattern: "spots",
    body: "#c75146", belly: "#f4c99b", fin: "#7e2a24", minKg: 0.4, maxKg: 1.8, coinsPerKg: 95, favours: "dusk", depth: 1 },
  { id: "lantern-koi", name: "Lantern Koi", spot: "dock", rarity: 2, shape: "round", pattern: "patches",
    body: "#f6f1e7", belly: "#ffffff", fin: "#e4572e", minKg: 0.8, maxKg: 3.2, coinsPerKg: 105, favours: "dusk", depth: 1 },
  { id: "mothfish", name: "Moon Mothfish", spot: "dock", rarity: 2, shape: "flat", pattern: "spots",
    body: "#b8a9d9", belly: "#efe9ff", fin: "#6d5ba8", minKg: 0.5, maxKg: 2.0, coinsPerKg: 115, favours: "night", depth: 2 },
  { id: "grandfather", name: "Old Grandfather", spot: "dock", rarity: 3, shape: "round", pattern: "bands",
    body: "#5d6e8c", belly: "#cfd8e6", fin: "#33415c", minKg: 3.0, maxKg: 7.5, coinsPerKg: 145, favours: "night", depth: 2 },
  // Reed Lake
  { id: "sunfin-dace", name: "Sunfin Dace", spot: "reeds", rarity: 0, shape: "slim", pattern: "stripe",
    body: "#f7d154", belly: "#fff3c4", fin: "#e09f3e", minKg: 0.1, maxKg: 0.6, coinsPerKg: 58, favours: "day", depth: 0 },
  { id: "velvet-carp", name: "Velveteen Carp", spot: "reeds", rarity: 0, shape: "round", pattern: "plain",
    body: "#a9714b", belly: "#e8c39e", fin: "#7c4a2d", minKg: 0.6, maxKg: 2.6, coinsPerKg: 52, favours: "dawn", depth: 0 },
  { id: "bramble-pike", name: "Bramble Pike", spot: "reeds", rarity: 1, shape: "long", pattern: "spots",
    body: "#4f772d", belly: "#d9ed92", fin: "#31572c", minKg: 0.8, maxKg: 3.4, coinsPerKg: 90, favours: "day", depth: 1 },
  { id: "lily-queen", name: "Lily Queen", spot: "reeds", rarity: 2, shape: "flat", pattern: "patches",
    body: "#ef8fb5", belly: "#ffe5ef", fin: "#c94f7c", minKg: 0.7, maxKg: 2.8, coinsPerKg: 110, favours: "dawn", depth: 1 },
  { id: "silt-cat", name: "Silt Catfish", spot: "reeds", rarity: 1, shape: "long", pattern: "plain",
    body: "#6c5849", belly: "#cbb9a6", fin: "#46392f", minKg: 1.0, maxKg: 4.5, coinsPerKg: 78, favours: "night", depth: 2 },
  { id: "reed-crown", name: "Reed Crown Sturgeon", spot: "reeds", rarity: 3, shape: "long", pattern: "bands",
    body: "#8a9a5b", belly: "#e6e8c9", fin: "#556b2f", minKg: 4.0, maxKg: 9.0, coinsPerKg: 140, favours: "dusk", depth: 2 },
  // Deep Channel
  { id: "glass-eel", name: "Glass Eel", spot: "deep", rarity: 0, shape: "eel", pattern: "stripe",
    body: "#a8dadc", belly: "#eafcff", fin: "#457b9d", minKg: 0.2, maxKg: 0.9, coinsPerKg: 85, favours: "night", depth: 0 },
  { id: "channel-hake", name: "Channel Hake", spot: "deep", rarity: 0, shape: "long", pattern: "plain",
    body: "#90a4ae", belly: "#eceff1", fin: "#546e7a", minKg: 0.5, maxKg: 2.2, coinsPerKg: 70, favours: "day", depth: 0 },
  { id: "violet-lancer", name: "Violet Lancer", spot: "deep", rarity: 1, shape: "long", pattern: "stripe",
    body: "#7b5ea7", belly: "#dccdf5", fin: "#4a3577", minKg: 0.6, maxKg: 2.4, coinsPerKg: 120, favours: "dusk", depth: 1 },
  { id: "abyss-lantern", name: "Abyss Lanternfish", spot: "deep", rarity: 2, shape: "round", pattern: "spots",
    body: "#22304a", belly: "#5b7aa5", fin: "#101a2c", minKg: 0.4, maxKg: 1.6, coinsPerKg: 120, favours: "night", depth: 1, glow: true },
  { id: "storm-ray", name: "Storm Ray", spot: "deep", rarity: 2, shape: "flat", pattern: "spots",
    body: "#3d5a80", belly: "#bcd4ea", fin: "#22364f", minKg: 1.5, maxKg: 5.0, coinsPerKg: 100, favours: "day", depth: 2 },
  { id: "ember-leviathan", name: "Ember Leviathan", spot: "deep", rarity: 3, shape: "long", pattern: "bands",
    body: "#9d3b2e", belly: "#f0b27a", fin: "#5f1f16", minKg: 5.0, maxKg: 12.0, coinsPerKg: 165, favours: "night", depth: 2, glow: true },
];

export const RARITY = [
  { label: "Common", color: "#b8c4ce", stars: "★", weight: 100 },
  { label: "Uncommon", color: "#7fd08c", stars: "★★", weight: 42 },
  { label: "Rare", color: "#6fc3ff", stars: "★★★", weight: 15 },
  { label: "Legendary", color: "#ffc857", stars: "★★★★", weight: 4 },
];

// Tackle shop: three upgrade ladders plus bait. Levels are 0-based; the
// price list is what the NEXT level costs (length = max level).
export const GEAR = [
  { id: "rod", name: "Rod", icon: "🎣", prices: [90, 220, 480],
    tiers: ["Bamboo Pole", "Cedar Rod", "Carbon Wand", "Emberglass Rod"],
    effect: "farther casts, faster reel" },
  { id: "line", name: "Line", icon: "🧵", prices: [70, 180, 420],
    tiers: ["Twine", "Braided Line", "Steel Leader", "Moonthread"],
    effect: "tension bar forgives more" },
  { id: "reel", name: "Reel", icon: "⚙", prices: [80, 200, 450],
    tiers: ["Hand Spool", "Brass Reel", "Twin-Drag Reel", "Clockwork Reel"],
    effect: "fish tire sooner" },
  { id: "bait", name: "Bait", icon: "🪱", prices: [60, 160, 380],
    tiers: ["Garden Worms", "River Shrimp", "Glow Lure", "Ember Moth"],
    effect: "rarer fish, quicker bites" },
];

export const QUESTS = [
  { id: "earn", text: (q) => `Earn ${q.goal} coins today`, goal: 600, reward: 120 },
  { id: "count", text: (q) => `Land ${q.goal} fish today`, goal: 6, reward: 70 },
  { id: "rare", text: (q) => `Land ${q.goal} rare-or-better fish`, goal: 2, reward: 120 },
  { id: "heavy", text: (q) => `Land a fish over ${q.goal} kg`, goal: 3, reward: 100 },
  { id: "variety", text: (q) => `Catch ${q.goal} different species`, goal: 4, reward: 90 },
];

export function speciesAt(spotId) {
  return SPECIES.filter((s) => s.spot === spotId);
}
export function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}
