// render-scene.js — paints the creek: sky by phase, the three spots, water
// with cruising shadows, the dock, the angler, rod, line and the fish on it.
// Everything is vector shapes drawn fresh each frame; no image assets.

import { DOCK_X, SCENE_W, WATER_Y, fishX, fishY, phase, spot } from "./state.js";

const H = 720;

const SKIES = {
  dawn:  { top: "#7d6ba8", mid: "#e8907c", low: "#ffd9a0", sun: "#fff0c0", sunY: 368, water1: "#3e6b8e", water2: "#1d3550", hill: "#5b4a72", hill2: "#41335a" },
  day:   { top: "#4fa3d9", mid: "#8fd0ee", low: "#dff4f7", sun: "#fff7cc", sunY: 108, water1: "#2e7fa8", water2: "#14425f", hill: "#5e8f6e", hill2: "#3f6b52" },
  dusk:  { top: "#35255e", mid: "#a34a6e", low: "#ff9e5e", sun: "#ffb35c", sunY: 356, water1: "#33507e", water2: "#16263f", hill: "#46315e", hill2: "#2e2044" },
  night: { top: "#0a1030", mid: "#1b2a52", low: "#2c4470", sun: "#f4f1de", sunY: 116, water1: "#1d3355", water2: "#0a1626", hill: "#1a2440", hill2: "#111a30" },
};

function sky(ctx, game) {
  const p = SKIES[phase(game).id];
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, p.top);
  g.addColorStop(0.62, p.mid);
  g.addColorStop(1, p.low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, WATER_Y);

  // stars at night, fireflies at dusk
  if (phase(game).id === "night" || phase(game).id === "dusk") {
    ctx.fillStyle = phase(game).id === "night" ? "rgba(255,255,240,0.9)" : "rgba(255,220,150,0.75)";
    for (let i = 0; i < 70; i++) {
      const x = (i * 137.5) % SCENE_W;
      const y = (i * 89.3) % 300;
      const tw = 0.5 + 0.5 * Math.sin(game.time * 2 + i * 1.7);
      ctx.globalAlpha = 0.25 + 0.75 * tw;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  // sun / moon with a halo
  const sunX = spot(game).id === "deep" ? 640 : 700;
  const halo = ctx.createRadialGradient(sunX, p.sunY, 8, sunX, p.sunY, 150);
  halo.addColorStop(0, "rgba(255,214,150,0.55)");
  halo.addColorStop(1, "rgba(255,214,150,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 160, p.sunY - 160, 320, 320);
  ctx.fillStyle = p.sun;
  ctx.beginPath();
  ctx.arc(sunX, p.sunY, phase(game).id === "night" ? 30 : 40, 0, Math.PI * 2);
  ctx.fill();
  if (phase(game).id === "night") {
    ctx.fillStyle = p.top;
    ctx.beginPath();
    ctx.arc(sunX + 13, p.sunY - 6, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  // two hill ridges
  ridge(ctx, p.hill, 330, 46, 0.9);
  ridge(ctx, p.hill2, 392, 34, 2.1);
  // pine silhouettes on the near ridge
  ctx.fillStyle = p.hill2;
  for (let i = 0; i < 16; i++) {
    const x = 30 + i * 56 + ((i * 37) % 23);
    const base = 418 - Math.sin(x * 0.011 + 2.1) * 20;
    pine(ctx, x, base, 30 + ((i * 53) % 26));
  }
  return p;
}

function ridge(ctx, color, baseY, amp, seed) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= SCENE_W; x += 16) {
    ctx.lineTo(x, baseY - Math.abs(Math.sin(x * 0.006 + seed)) * amp - Math.sin(x * 0.021 + seed) * 9);
  }
  ctx.lineTo(SCENE_W, WATER_Y);
  ctx.closePath();
  ctx.fill();
}

function pine(ctx, x, base, h) {
  ctx.beginPath();
  ctx.moveTo(x, base - h);
  ctx.lineTo(x - h * 0.24, base - h * 0.35);
  ctx.lineTo(x - h * 0.09, base - h * 0.35);
  ctx.lineTo(x - h * 0.3, base);
  ctx.lineTo(x + h * 0.3, base);
  ctx.lineTo(x + h * 0.09, base - h * 0.35);
  ctx.lineTo(x + h * 0.24, base - h * 0.35);
  ctx.closePath();
  ctx.fill();
}

function water(ctx, game, p) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, p.water1);
  g.addColorStop(1, p.water2);
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_Y, SCENE_W, H - WATER_Y);

  // sun glitter path
  const sunX = spot(game).id === "deep" ? 640 : 700;
  ctx.fillStyle = "rgba(255,205,140,0.5)";
  for (let i = 0; i < 42; i++) {
    const y = WATER_Y + 8 + i * 6.2;
    const spread = 14 + i * 2.6;
    const x = sunX + Math.sin(game.time * 1.6 + i * 2.4) * spread * 0.55;
    const w = 16 + ((i * 29) % 34);
    ctx.globalAlpha = Math.max(0.05, 0.5 - i * 0.011);
    ctx.fillRect(x - w / 2, y, w, 2.4);
  }
  ctx.globalAlpha = 1;

  // drifting surface ripples
  ctx.strokeStyle = "rgba(220,240,255,0.35)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173 + game.time * (9 + (i % 5) * 3)) % (SCENE_W + 80)) - 40;
    const y = WATER_Y + 14 + ((i * 61) % 220);
    const w = 18 + ((i * 41) % 30);
    ctx.beginPath();
    ctx.ellipse(x, y, w, 3.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // kelp and rocks along the creek bed, so the deep water has a floor
  ctx.strokeStyle = "rgba(24,74,58,0.75)";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  for (let i = 0; i < 15; i++) {
    const x = 286 + i * 42 + ((i * 53) % 19);
    const h = 52 + ((i * 67) % 74);
    const sway = Math.sin(game.time * 0.9 + i * 1.6) * 11;
    ctx.beginPath();
    ctx.moveTo(x, H + 4);
    ctx.quadraticCurveTo(x + sway * 0.4, H - h * 0.55, x + sway, H - h);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(16,30,48,0.85)";
  for (let i = 0; i < 8; i++) {
    const x = 320 + i * 76 + ((i * 41) % 27);
    ctx.beginPath();
    ctx.ellipse(x, H - 6, 34 + (i % 3) * 13, 15 + (i % 2) * 6, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  // bright surface line
  ctx.fillStyle = "rgba(255,240,210,0.85)";
  ctx.fillRect(0, WATER_Y - 1.5, SCENE_W, 3);
}

function shadows(ctx, game) {
  for (const s of game.shadows) {
    const dir = s.speed >= 0 ? 1 : -1;
    const y = s.y + Math.sin(s.wobble) * 5;
    ctx.save();
    ctx.translate(s.x, y);
    ctx.scale(dir, 1);
    ctx.fillStyle = "rgba(6,18,32,0.5)";
    fishSilhouette(ctx, s.len, s.len * 0.34);
    ctx.restore();
    // ripple ring where the shadow cruises near the surface
    if (s.y < WATER_Y + 90) {
      ctx.strokeStyle = "rgba(210,235,255,0.4)";
      ctx.lineWidth = 1.4;
      const r = 12 + 6 * Math.sin(game.time * 2.4 + s.wobble);
      ctx.beginPath();
      ctx.ellipse(s.x, WATER_Y + 6, r + 14, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function fishSilhouette(ctx, len, hgt) {
  ctx.beginPath();
  ctx.moveTo(-len / 2, 0);
  ctx.quadraticCurveTo(-len * 0.1, -hgt, len * 0.34, -hgt * 0.42);
  ctx.quadraticCurveTo(len / 2, 0, len * 0.34, hgt * 0.42);
  ctx.quadraticCurveTo(-len * 0.1, hgt, -len / 2, 0);
  ctx.moveTo(-len / 2, 0);
  ctx.lineTo(-len * 0.72, -hgt * 0.72);
  ctx.lineTo(-len * 0.66, 0);
  ctx.lineTo(-len * 0.72, hgt * 0.72);
  ctx.closePath();
  ctx.fill();
}

// The one fish painter, used for the hooked fish, the catch card and the
// summary. Shape changes the body plan; pattern paints the markings.
export function drawFish(ctx, species, x, y, len, angle, flip) {
  const hgt = len * (species.shape === "round" ? 0.62 : species.shape === "flat" ? 0.78
    : species.shape === "eel" ? 0.2 : species.shape === "long" ? 0.34 : 0.44);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  ctx.scale(flip ? -1 : 1, 1);

  if (species.glow) {
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, len * 0.85);
    glow.addColorStop(0, "rgba(255,190,90,0.5)");
    glow.addColorStop(1, "rgba(255,190,90,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-len, -len * 0.7, len * 2, len * 1.4);
  }

  // tail
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.68, -hgt * 0.78);
  ctx.quadraticCurveTo(-len * 0.56, 0, -len * 0.68, hgt * 0.78);
  ctx.closePath();
  ctx.fill();
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -hgt * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -hgt * 0.95, len * 0.24, -hgt * 0.4);
  ctx.quadraticCurveTo(0, -hgt * 0.3, -len * 0.18, -hgt * 0.42);
  ctx.fill();

  // body
  const bodyGrad = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  bodyGrad.addColorStop(0, species.body);
  bodyGrad.addColorStop(0.72, species.body);
  bodyGrad.addColorStop(1, species.belly);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  if (species.shape === "eel") {
    ctx.moveTo(-len / 2, Math.sin(len) * 2);
    ctx.bezierCurveTo(-len * 0.2, -hgt, len * 0.22, hgt * 0.7, len / 2, 0);
    ctx.bezierCurveTo(len * 0.22, hgt * 1.15, -len * 0.2, hgt * 0.4, -len / 2, hgt * 0.4);
  } else {
    ctx.moveTo(-len * 0.46, 0);
    ctx.bezierCurveTo(-len * 0.2, -hgt * 0.62, len * 0.24, -hgt * 0.58, len * 0.5, -hgt * 0.08);
    ctx.quadraticCurveTo(len * 0.54, 0, len * 0.5, hgt * 0.1);
    ctx.bezierCurveTo(len * 0.24, hgt * 0.6, -len * 0.2, hgt * 0.62, -len * 0.46, 0);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(10,20,35,0.35)";
  ctx.lineWidth = Math.max(1, len * 0.012);
  ctx.stroke();

  // markings, clipped to the body
  ctx.save();
  ctx.clip();
  if (species.pattern === "bands") {
    ctx.fillStyle = "rgba(12,24,40,0.4)";
    for (let i = 0; i < 4; i++) ctx.fillRect(-len * 0.3 + i * len * 0.19, -hgt / 2, len * 0.085, hgt);
  } else if (species.pattern === "stripe") {
    ctx.fillStyle = species.fin;
    ctx.globalAlpha = 0.75;
    ctx.fillRect(-len / 2, -hgt * 0.1, len, hgt * 0.2);
    ctx.globalAlpha = 1;
  } else if (species.pattern === "spots") {
    ctx.fillStyle = species.glow ? "#ffd166" : "rgba(12,24,40,0.42)";
    for (let i = 0; i < 9; i++) {
      const sx = -len * 0.34 + ((i * 47) % 70) / 100 * len;
      const sy = -hgt * 0.3 + ((i * 31) % 55) / 100 * hgt;
      ctx.beginPath();
      ctx.arc(sx, sy, len * 0.035, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === "patches") {
    ctx.fillStyle = species.fin;
    ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.ellipse(-len * 0.12, -hgt * 0.18, len * 0.17, hgt * 0.3, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(len * 0.24, hgt * 0.16, len * 0.13, hgt * 0.26, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // pectoral fin, gill, eye, mouth
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.ellipse(len * 0.12, hgt * 0.24, len * 0.13, hgt * 0.2, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(10,20,35,0.45)";
  ctx.lineWidth = Math.max(1.2, len * 0.016);
  ctx.beginPath();
  ctx.arc(len * 0.26, 0, hgt * 0.34, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = "#10203a";
  ctx.beginPath();
  ctx.arc(len * 0.37, -hgt * 0.14, Math.max(2, len * 0.038), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(len * 0.385, -hgt * 0.17, Math.max(0.8, len * 0.014), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(10,20,35,0.6)";
  ctx.beginPath();
  ctx.arc(len * 0.47, hgt * 0.06, len * 0.045, 0.4, 2.2);
  ctx.stroke();
  ctx.restore();
}

function spotDressing(ctx, game) {
  const id = spot(game).id;
  if (id === "reeds") {
    // lily pads
    for (let i = 0; i < 9; i++) {
      const x = 400 + ((i * 149) % 430);
      const y = WATER_Y + 34 + ((i * 83) % 190);
      ctx.fillStyle = i % 2 ? "#3e7d4e" : "#4c945e";
      ctx.beginPath();
      ctx.ellipse(x, y, 30 + (i % 3) * 9, 9 + (i % 3) * 2.5, 0, 0.35, Math.PI * 2 - 0.35);
      ctx.lineTo(x, y);
      ctx.fill();
      if (i % 3 === 0) {
        ctx.fillStyle = "#f4a7c3";
        ctx.beginPath();
        ctx.arc(x + 8, y - 6, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    reedClump(ctx, game, 846, WATER_Y + 30, 9);
    reedClump(ctx, game, 330, WATER_Y + 16, 6);
  } else if (id === "deep") {
    // cliff on the right, channel buoys
    ctx.fillStyle = "#33436b";
    ctx.beginPath();
    ctx.moveTo(SCENE_W, WATER_Y + 6);
    ctx.lineTo(SCENE_W - 92, WATER_Y - 128);
    ctx.lineTo(SCENE_W - 150, WATER_Y - 196);
    ctx.lineTo(SCENE_W, WATER_Y - 238);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#42558a";
    ctx.beginPath();
    ctx.moveTo(SCENE_W, WATER_Y + 6);
    ctx.lineTo(SCENE_W - 92, WATER_Y - 128);
    ctx.lineTo(SCENE_W - 60, WATER_Y - 60);
    ctx.lineTo(SCENE_W, WATER_Y - 40);
    ctx.closePath();
    ctx.fill();
    for (const bx of [520, 700]) {
      const bob = Math.sin(game.time * 1.8 + bx) * 3;
      ctx.fillStyle = "#c75146";
      ctx.beginPath();
      ctx.moveTo(bx - 13, WATER_Y + 8 + bob);
      ctx.lineTo(bx, WATER_Y - 22 + bob);
      ctx.lineTo(bx + 13, WATER_Y + 8 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffe9b8";
      ctx.beginPath();
      ctx.arc(bx, WATER_Y - 26 + bob, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // lantern posts along the dock water
    for (const lx of [452, 668]) {
      ctx.strokeStyle = "#3a2a1e";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(lx, WATER_Y + 26);
      ctx.lineTo(lx, WATER_Y - 96);
      ctx.stroke();
      lantern(ctx, game, lx, WATER_Y - 112);
    }
    reedClump(ctx, game, 842, WATER_Y + 22, 6);
  }
}

function reedClump(ctx, game, x, y, count) {
  ctx.strokeStyle = "#2f6b45";
  ctx.lineWidth = 3.4;
  for (let i = 0; i < count; i++) {
    const rx = x + (i - count / 2) * 9;
    const sway = Math.sin(game.time * 1.3 + i * 1.9) * 6;
    const h = 74 + ((i * 37) % 52);
    ctx.beginPath();
    ctx.moveTo(rx, y);
    ctx.quadraticCurveTo(rx + sway * 0.4, y - h * 0.6, rx + sway, y - h);
    ctx.stroke();
    if (i % 3 === 0) {
      ctx.fillStyle = "#7c4a2d";
      ctx.beginPath();
      ctx.ellipse(rx + sway, y - h - 8, 4.5, 13, sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function lantern(ctx, game, x, y) {
  const flicker = 0.85 + 0.15 * Math.sin(game.time * 9 + x);
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 64 * flicker);
  glow.addColorStop(0, "rgba(255,190,90,0.75)");
  glow.addColorStop(1, "rgba(255,190,90,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - 70, y - 70, 140, 140);
  ctx.fillStyle = "#2b1d12";
  ctx.fillRect(x - 11, y - 16, 22, 32);
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(x - 7, y - 11, 14, 22);
  ctx.fillStyle = "#2b1d12";
  ctx.beginPath();
  ctx.moveTo(x - 15, y - 16);
  ctx.lineTo(x, y - 27);
  ctx.lineTo(x + 15, y - 16);
  ctx.closePath();
  ctx.fill();
}

function dockAndAngler(ctx, game) {
  const deckY = WATER_Y - 58;
  // posts into the water
  ctx.fillStyle = "#4a3220";
  for (const px of [36, 128, 224, 292]) ctx.fillRect(px, deckY, 15, WATER_Y - deckY + 66);
  // deck planks
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? "#7a5230" : "#8a5f38";
    ctx.fillRect(8 + i * 36, deckY - 12, 34, 14);
  }
  ctx.fillStyle = "#5d3d22";
  ctx.fillRect(4, deckY + 2, 326, 8);
  // crate + bucket of bait
  ctx.fillStyle = "#96683c";
  ctx.fillRect(52, deckY - 52, 44, 40);
  ctx.strokeStyle = "#6e4a28";
  ctx.lineWidth = 3;
  ctx.strokeRect(52, deckY - 52, 44, 40);
  ctx.beginPath();
  ctx.moveTo(52, deckY - 52); ctx.lineTo(96, deckY - 12);
  ctx.moveTo(96, deckY - 52); ctx.lineTo(52, deckY - 12);
  ctx.stroke();
  ctx.fillStyle = "#546e7a";
  ctx.beginPath();
  ctx.moveTo(112, deckY - 12);
  ctx.lineTo(118, deckY - 44);
  ctx.lineTo(148, deckY - 44);
  ctx.lineTo(154, deckY - 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#a8dadc";
  ctx.beginPath();
  ctx.ellipse(133, deckY - 44, 15, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  lantern(ctx, game, 44, deckY - 96);
  ctx.strokeStyle = "#3a2a1e";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(44, deckY - 12);
  ctx.lineTo(44, deckY - 78);
  ctx.stroke();

  // angler: boots, coat, hat, arms to the rod grip
  const ax = DOCK_X;
  const ay = deckY - 12;
  const lean = game.mode === "fight" ? -0.06 - game.fight.tension * 0.1
    : game.mode === "charging" ? -0.12 - game.power * 0.18 : 0.03;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(lean);
  ctx.fillStyle = "#33415c"; // legs
  ctx.fillRect(-13, -52, 11, 46);
  ctx.fillRect(3, -52, 11, 46);
  ctx.fillStyle = "#22304a"; // boots
  ctx.fillRect(-16, -9, 17, 9);
  ctx.fillRect(2, -9, 17, 9);
  ctx.fillStyle = "#c75146"; // coat
  ctx.beginPath();
  ctx.moveTo(-19, -50);
  ctx.quadraticCurveTo(-23, -104, -8, -118);
  ctx.lineTo(15, -118);
  ctx.quadraticCurveTo(24, -100, 19, -50);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#a83e35";
  ctx.fillRect(-19, -66, 38, 8);
  ctx.fillStyle = "#f0c297"; // head
  ctx.beginPath();
  ctx.arc(3, -134, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5d3d22"; // beard
  ctx.beginPath();
  ctx.arc(8, -126, 11, 0.15, Math.PI - 0.4);
  ctx.fill();
  ctx.fillStyle = "#e9c46a"; // hat
  ctx.beginPath();
  ctx.ellipse(2, -146, 27, 7, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -152, 16, 10, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#c75146"; // arms reaching to grip
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(10, -106);
  ctx.lineTo(38, -88);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(6, -98);
  ctx.lineTo(26, -76);
  ctx.stroke();
  ctx.fillStyle = "#f0c297";
  ctx.beginPath(); ctx.arc(39, -88, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(27, -76, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  return { gripX: ax + 39, gripY: ay - 88, deckY };
}

// Rod + line. The rod bends with tension; the line sags when slack and
// pulls drum-tight (and red) when the fish is about to snap it.
function rodAndLine(ctx, game, grip) {
  const fighting = game.mode === "fight";
  const tension = fighting ? game.fight.tension : 0;
  const chargePull = game.mode === "charging" ? game.power * 46 : 0;
  const tipX = grip.gripX + 168 - tension * 44 - chargePull;
  const tipY = grip.gripY - 118 + tension * 58 + chargePull * 0.7;

  ctx.strokeStyle = "#6e4a28";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(grip.gripX - 26, grip.gripY + 20);
  ctx.quadraticCurveTo(grip.gripX + 84, grip.gripY - 74 + tension * 26, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = "#8a5f38";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(grip.gripX + 40, grip.gripY - 34);
  ctx.quadraticCurveTo(grip.gripX + 110, grip.gripY - 84 + tension * 34, tipX, tipY);
  ctx.stroke();
  // reel
  ctx.fillStyle = "#c9a227";
  ctx.beginPath();
  ctx.arc(grip.gripX + 16, grip.gripY - 2, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#7c5f10";
  ctx.beginPath();
  ctx.arc(grip.gripX + 16, grip.gripY - 2, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // where the line ends
  let endX = null, endY = null;
  if (game.mode === "casting") {
    const t = Math.min(1, game.castAnim);
    endX = tipX + (game.bobber.x - tipX) * t;
    endY = tipY + (WATER_Y - tipY) * t - Math.sin(t * Math.PI) * 130;
  } else if (game.mode === "waiting" || game.mode === "bite") {
    endX = game.bobber.x;
    endY = WATER_Y + (game.mode === "bite" ? 7 : Math.sin(game.time * 2.6) * 3);
  } else if (fighting) {
    endX = fishX(game) + 26;
    endY = fishY(game) - 4;
  } else if (game.mode === "caught") {
    endX = DOCK_X + 130;
    endY = WATER_Y - 70;
  }
  if (endX === null) {
    // idle: lure dangling from the tip
    endX = tipX + Math.sin(game.time * 1.7) * 7;
    endY = tipY + 66;
  }
  const sag = fighting ? 6 + (1 - tension) * 26 : 34;
  ctx.strokeStyle = tension > 0.78 ? "#ff6b5e" : "rgba(245,248,255,0.92)";
  ctx.lineWidth = tension > 0.78 ? 2.6 : 1.8;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.quadraticCurveTo((tipX + endX) / 2, Math.max(tipY, endY) + sag, endX, endY);
  ctx.stroke();
  return { tipX, tipY, endX, endY };
}

function bobberAndFish(ctx, game, line) {
  if (game.mode === "waiting" || game.mode === "bite" || game.mode === "casting") {
    const x = line.endX;
    const y = line.endY;
    // the approaching fish, readable as a shadow under the bobber: its size
    // is the tell — a long shadow means hold your nerve and your line
    if (game.wait && game.mode !== "casting") {
      const kg = game.wait.kg;
      const approach = game.mode === "bite" ? 1 : Math.min(1, game.wait.age / game.wait.biteAt);
      const sx = x + (1 - approach) * 150;
      ctx.save();
      ctx.translate(sx, WATER_Y + 42 + Math.sin(game.time * 3) * 4);
      ctx.scale(-1, 1);
      ctx.fillStyle = game.mode === "bite" ? "rgba(4,12,24,0.78)" : "rgba(6,18,32,0.55)";
      fishSilhouette(ctx, 74 + kg * 17, 26 + kg * 6);
      ctx.restore();
    }
    // ripples around the bobber
    ctx.strokeStyle = "rgba(225,242,255,0.65)";
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 2; i++) {
      const r = 12 + ((game.time * 26 + i * 15) % 30);
      ctx.globalAlpha = Math.max(0, 0.7 - r / 60);
      ctx.beginPath();
      ctx.ellipse(x, WATER_Y + 5, r, r * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#e4572e";
    ctx.beginPath();
    ctx.arc(x, y, 8, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f6f1e7";
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = "rgba(10,20,35,0.5)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.stroke();
    if (game.mode === "bite") {
      const pulse = 1 + Math.sin(game.time * 18) * 0.14;
      ctx.save();
      ctx.translate(x + 30, y - 64);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = "#7c4a00";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#5b3400";
      ctx.font = "900 34px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("!", 0, 2);
      ctx.restore();
    }
  }
  if (game.mode === "fight" && game.hooked) {
    const { species, kg } = game.hooked;
    const len = 92 + kg * 13;
    const angle = 0.3 + Math.sin(game.time * 5.2) * 0.17;
    drawFish(ctx, species, fishX(game), fishY(game), len, angle, true);
    // spray where it thrashes
    ctx.fillStyle = "rgba(230,246,255,0.85)";
    for (let i = 0; i < 8; i++) {
      const sx = fishX(game) + Math.sin(game.time * 7 + i * 2.3) * 44;
      const sy = WATER_Y - Math.abs(Math.sin(game.time * 5 + i)) * 26;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function particles(ctx, game) {
  for (const p of game.splashes) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = "center";
  for (const f of game.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / f.life);
    ctx.font = f.big ? "900 30px Georgia, serif" : "700 19px Georgia, serif";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(10,16,30,0.75)";
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

export function drawScene(ctx, game) {
  const p = sky(ctx, game);
  water(ctx, game, p);
  shadows(ctx, game);
  spotDressing(ctx, game);
  const grip = dockAndAngler(ctx, game);
  const line = rodAndLine(ctx, game, grip);
  bobberAndFish(ctx, game, line);
  particles(ctx, game);
}
