// render-hud.js — everything the player reads: the day log and tackle shop
// panel (always on screen, so the day's worth is never hidden), the tension
// and power meters, the catch card, and the end-of-day summary.

import { GEAR, RARITY, SPOTS, speciesById } from "./species.js";
import { questProgress } from "./fishing.js";
import { SCENE_W, WATER_Y, phase, spot } from "./state.js";
import { drawFish } from "./render-scene.js";

const PX = SCENE_W; // panel left edge
const PW = 1280 - SCENE_W;
const INK = "#f3e7cf";
const DIM = "#c9b896";
const GOLD = "#ffd166";

function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill || "rgba(24,18,38,0.92)";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,178,92,0.4)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function text(ctx, str, x, y, font, color, align) {
  ctx.font = font;
  ctx.fillStyle = color || INK;
  ctx.textAlign = align || "left";
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

function button(game, ctx, x, y, w, h, label, action, arg, opts) {
  const o = opts || {};
  const hover = game.hover && game.hover.x >= x && game.hover.x <= x + w
    && game.hover.y >= y && game.hover.y <= y + h;
  ctx.fillStyle = o.active ? "#e4572e" : hover && !o.disabled ? "#4a3a63" : "#352a4d";
  if (o.disabled) ctx.fillStyle = "#2a2238";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 9);
  ctx.fill();
  ctx.strokeStyle = o.active ? "#ffb35c" : "rgba(255,178,92,0.45)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, o.font || "700 15px Georgia, serif",
    o.disabled ? "#8d7f68" : "#fff3dd", "center");
  if (!o.disabled) game.buttons.push({ x, y, w, h, action, arg });
}

export function drawHud(ctx, game) {
  game.buttons = [];
  drawPanel(ctx, game);
  drawSceneOverlays(ctx, game);
  if (game.mode === "caught" && game.caughtCard) drawCatchCard(ctx, game);
  if (game.mode === "summary" && game.summary) drawSummary(ctx, game);
}

function drawPanel(ctx, game) {
  ctx.fillStyle = "#1d1530";
  ctx.fillRect(PX, 0, PW, 720);
  ctx.fillStyle = "rgba(255,178,92,0.55)";
  ctx.fillRect(PX, 0, 3, 720);
  const x = PX + 18;
  const w = PW - 36;

  // title + coin purse
  text(ctx, "EMBERCREEK", x, 32, "900 31px Georgia, serif", GOLD);
  text(ctx, "18 species · 3 spots · 4 phases", x + 2, 58, "italic 13.5px Georgia, serif", DIM);
  panel(ctx, PX + PW - 138, 14, 120, 40, "#2c1f45");
  text(ctx, `◉ ${game.coins}`, PX + PW - 78, 35, "900 21px Georgia, serif", GOLD, "center");
  text(ctx, "coins", PX + PW - 78, 68, "12px Georgia, serif", DIM, "center");

  // day / phase / counted catch — the scoreboard strip
  panel(ctx, x, 82, w, 62);
  text(ctx, `DAY ${game.day}`, x + 14, 103, "900 19px Georgia, serif", INK);
  text(ctx, `${phase(game).label} · ${phase(game).clock}`, x + 14, 128, "14px Georgia, serif", DIM);
  text(ctx, `${game.log.length}`, x + w - 118, 106, "900 34px Georgia, serif", "#8be9a8", "center");
  text(ctx, "fish landed", x + w - 118, 132, "12px Georgia, serif", DIM, "center");
  text(ctx, `${game.dayEarned}c`, x + w - 38, 106, "900 21px Georgia, serif", GOLD, "center");
  text(ctx, "day's worth", x + w - 38, 132, "12px Georgia, serif", DIM, "center");

  // daily quest
  const q = game.quest;
  const progress = Math.min(q.goal, questProgress(q, game.log));
  const shown = q.id === "heavy" ? progress.toFixed(2) : Math.floor(progress);
  panel(ctx, x, 152, w, 46, game.questDone ? "rgba(28,64,40,0.95)" : "rgba(24,18,38,0.92)");
  text(ctx, game.questDone ? "✓ QUEST DONE" : "★ DAILY QUEST", x + 14, 168, "900 13px Georgia, serif",
    game.questDone ? "#8be9a8" : GOLD);
  text(ctx, `${q.text(q)}  —  ${shown}/${q.goal}  (+${q.reward}c)`, x + 14, 188, "14.5px Georgia, serif", INK);

  drawLog(ctx, game, x, w);
  drawShop(ctx, game, x, w);

  // spot switcher
  const sy = 612;
  SPOTS.forEach((s, i) => {
    button(game, ctx, x + i * ((w - 16) / 3 + 8), sy, (w - 16) / 3, 40,
      `${s.key} ${s.name}`, "spot", i, { active: i === game.spotIndex, font: "700 13.5px Georgia, serif" });
  });
  text(ctx, "SPACE hold/release: cast · press on ! : hook · hold/release: reel", PX + PW / 2, 672,
    "13px Georgia, serif", DIM, "center");
  text(ctx, "1/2/3 spots · M sound · Enter: next", PX + PW / 2, 692, "13px Georgia, serif", DIM, "center");
}

function drawLog(ctx, game, x, w) {
  const y0 = 210;
  text(ctx, "DAY LOG", x + 2, y0 + 8, "900 16px Georgia, serif", GOLD);
  text(ctx, game.log.length ? `${game.log.length} counted · ${game.dayEarned}c earned` : "nothing landed yet",
    x + w, y0 + 8, "13px Georgia, serif", DIM, "right");
  panel(ctx, x, y0 + 20, w, 158);
  const rows = game.log.slice(-6).reverse();
  if (!rows.length) {
    text(ctx, "Your catches land here, counted and priced.", x + w / 2, y0 + 78,
      "italic 14.5px Georgia, serif", DIM, "center");
    text(ctx, "Cast into the shallows, open water, or the deep drop.", x + w / 2, y0 + 104,
      "italic 13.5px Georgia, serif", DIM, "center");
    return;
  }
  rows.forEach((c, i) => {
    const ry = y0 + 20 + i * 26 + 13;
    const sp = speciesById(c.speciesId);
    ctx.fillStyle = sp.body;
    ctx.beginPath();
    ctx.arc(x + 16, ry, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = RARITY[c.rarity].color;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, `#${game.log.length - i} ${c.name}${c.trophy ? " ♛" : ""}${c.isNew ? " NEW" : ""}`,
      x + 30, ry, "700 14.5px Georgia, serif", c.isNew ? "#8be9a8" : INK);
    text(ctx, `${c.kg.toFixed(2)} kg`, x + w - 78, ry, "14px Georgia, serif", DIM, "right");
    text(ctx, `+${c.value}c`, x + w - 12, ry, "900 15px Georgia, serif", GOLD, "right");
  });
}

function drawShop(ctx, game, x, w) {
  const y0 = 396;
  text(ctx, "TACKLE SHOP", x + 2, y0 + 8, "900 16px Georgia, serif", GOLD);
  text(ctx, "spend the catch, change the cast", x + w, y0 + 8, "italic 13px Georgia, serif", DIM, "right");
  GEAR.forEach((item, i) => {
    const ry = y0 + 22 + i * 48;
    const level = game.gear[item.id];
    const maxed = level >= item.prices.length;
    panel(ctx, x, ry, w, 44, "rgba(32,24,52,0.95)");
    text(ctx, item.icon, x + 20, ry + 22, "19px Georgia, serif", GOLD, "center");
    text(ctx, `${item.name}: ${item.tiers[level]}`, x + 38, ry + 15, "700 14.5px Georgia, serif", INK);
    text(ctx, item.effect, x + 38, ry + 33, "12.5px Georgia, serif", DIM);
    // level pips
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = p < level ? "#8be9a8" : "#453a5e";
      ctx.beginPath();
      ctx.arc(x + w - 118 + p * 16, ry + 22, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (maxed) {
      text(ctx, "MAX", x + w - 38, ry + 22, "900 14px Georgia, serif", "#8be9a8", "center");
    } else {
      const price = item.prices[level];
      button(game, ctx, x + w - 76, ry + 7, 66, 30, `${price}c`, "buy", item.id,
        { disabled: game.coins < price, font: "900 15px Georgia, serif" });
    }
  });
}

function drawSceneOverlays(ctx, game) {
  // spot + phase chip, top-left of the scene
  panel(ctx, 16, 14, 300, 54, "rgba(18,14,34,0.78)");
  text(ctx, spot(game).name, 32, 33, "900 20px Georgia, serif", "#fff3dd");
  text(ctx, `${phase(game).label} — ${spot(game).blurb}`, 32, 56, "italic 13px Georgia, serif", "#e8d9b8");

  if (game.mode === "idle" || game.mode === "charging") drawZones(ctx, game);
  if (game.mode === "charging") drawPower(ctx, game);
  if (game.mode === "fight") drawTension(ctx, game);

  // message bar along the bottom of the scene
  panel(ctx, 16, 660, SCENE_W - 32, 46, "rgba(14,11,28,0.86)");
  text(ctx, game.message, SCENE_W / 2, 684, "700 17.5px Georgia, serif", "#fff3dd", "center");
}

function drawZones(ctx, game) {
  const zones = [
    { x: 430, label: "SHALLOWS" },
    { x: 610, label: "OPEN WATER" },
    { x: 782, label: "DEEP DROP" },
  ];
  ctx.font = "900 12.5px Georgia, serif";
  zones.forEach((z, i) => {
    const hot = game.mode === "charging" && zoneOf(game) === i;
    ctx.strokeStyle = hot ? "#ffd166" : "rgba(230,242,255,0.5)";
    ctx.lineWidth = hot ? 3 : 1.8;
    ctx.beginPath();
    ctx.ellipse(z.x, WATER_Y + 12, 74, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
    text(ctx, z.label, z.x, WATER_Y + 40, "900 12.5px Georgia, serif",
      hot ? "#ffd166" : "rgba(230,242,255,0.85)", "center");
  });
}

function zoneOf(game) {
  const farAt = 0.72 - game.gear.rod * 0.05;
  const midAt = 0.38 - game.gear.rod * 0.02;
  return game.power >= farAt ? 2 : game.power >= midAt ? 1 : 0;
}

function drawPower(ctx, game) {
  const x = 336, y = 210, h = 210, w = 30;
  panel(ctx, x - 12, y - 40, w + 24, h + 74, "rgba(14,11,28,0.85)");
  text(ctx, "POWER", x + w / 2, y - 20, "900 13px Georgia, serif", GOLD, "center");
  const grad = ctx.createLinearGradient(0, y + h, 0, y);
  grad.addColorStop(0, "#7fd08c");
  grad.addColorStop(0.55, "#ffd166");
  grad.addColorStop(1, "#ff6b5e");
  ctx.fillStyle = "#241b3a";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y + h * (1 - game.power), w, h * game.power);
  ctx.strokeStyle = "rgba(255,227,179,0.8)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  // zone thresholds
  ctx.fillStyle = "#fff3dd";
  for (const t of [0.38 - game.gear.rod * 0.02, 0.72 - game.gear.rod * 0.05]) {
    ctx.fillRect(x - 5, y + h * (1 - t) - 1, w + 10, 2.4);
  }
  text(ctx, `${Math.round(game.power * 100)}%`, x + w / 2, y + h + 20, "900 16px Georgia, serif", INK, "center");
}

function drawTension(ctx, game) {
  const f = game.fight;
  const x = 150, y = 596, w = SCENE_W - 300, h = 26;
  panel(ctx, x - 16, y - 44, w + 32, 92, "rgba(14,11,28,0.88)");
  const label = f.telegraph > 0 ? "IT SHAKES — EASE OFF!"
    : f.surging > 0 ? "IT SURGES! RELEASE THE LINE!"
    : f.tension > 0.78 ? "LINE SCREAMING — RELEASE!"
    : "HOLD to reel · release to let tension fall";
  text(ctx, label, SCENE_W / 2, y - 24, "900 19px Georgia, serif",
    f.surging > 0 || f.telegraph > 0 ? "#ff8a7a" : "#fff3dd", "center");
  // track with green / amber / red bands
  ctx.fillStyle = "#3f9e5f";
  ctx.fillRect(x, y, w * 0.55, h);
  ctx.fillStyle = "#e9b44c";
  ctx.fillRect(x + w * 0.55, y, w * 0.25, h);
  ctx.fillStyle = "#d64541";
  ctx.fillRect(x + w * 0.8, y, w * 0.2, h);
  ctx.fillStyle = "rgba(10,8,20,0.55)";
  ctx.fillRect(x + w * f.tension, y, w * (1 - f.tension), h);
  ctx.strokeStyle = "#ffe3b3";
  ctx.lineWidth = 2.2;
  ctx.strokeRect(x, y, w, h);
  // needle
  const nx = x + w * f.tension;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(nx, y - 7);
  ctx.lineTo(nx - 7, y - 17);
  ctx.lineTo(nx + 7, y - 17);
  ctx.closePath();
  ctx.fill();
  text(ctx, "TENSION", x, y + h + 16, "900 12.5px Georgia, serif", DIM);
  const dist = Math.max(0, Math.round(f.distance * 100));
  text(ctx, `fish ${dist}% out · stamina ${f.stamina > 0 ? "fighting" : "spent"}`,
    x + w, y + h + 16, "700 13.5px Georgia, serif", INK, "right");
}

function drawCatchCard(ctx, game) {
  const c = game.caughtCard;
  const pop = Math.min(1, c.age * 3.2);
  const scale = 0.82 + 0.18 * pop;
  const w = 470, h = 300;
  const x = SCENE_W / 2 - (w * scale) / 2;
  const y = 120;
  ctx.save();
  ctx.translate(SCENE_W / 2, y + h / 2);
  ctx.scale(scale, scale);
  ctx.translate(-SCENE_W / 2, -(y + h / 2));
  panel(ctx, SCENE_W / 2 - w / 2, y, w, h, "rgba(22,16,40,0.96)");
  const rarity = RARITY[c.rarity];
  text(ctx, c.isNew ? "★ NEW SPECIES LANDED ★" : "LANDED!", SCENE_W / 2, y + 34,
    "900 19px Georgia, serif", c.isNew ? "#8be9a8" : GOLD, "center");
  const cardLen = c.species.shape === "flat" ? 148 : c.species.shape === "round" ? 188
    : Math.min(225, 175 + c.kg * 12);
  drawFish(ctx, c.species, SCENE_W / 2, y + 120, cardLen, -0.06, false);
  text(ctx, c.name, SCENE_W / 2, y + 196, "900 32px Georgia, serif", "#fff3dd", "center");
  text(ctx, `${rarity.stars} ${rarity.label}${c.trophy ? " · ♛ TROPHY" : ""} · ${c.spot} · ${c.phase}`,
    SCENE_W / 2, y + 226, "700 15px Georgia, serif", rarity.color, "center");
  text(ctx, `${c.kg.toFixed(2)} kg   →   +${c.value} coins   ·   catch #${game.log.length} counted`,
    SCENE_W / 2, y + 256, "900 19px Georgia, serif", GOLD, "center");
  text(ctx, "Click or press Enter to cast again", SCENE_W / 2, y + 282,
    "italic 13.5px Georgia, serif", DIM, "center");
  ctx.restore();
  void x;
}

function drawSummary(ctx, game) {
  const s = game.summary;
  ctx.fillStyle = "rgba(8,6,18,0.55)";
  ctx.fillRect(0, 0, SCENE_W, 720);
  const w = 520, h = 380, x = SCENE_W / 2 - w / 2, y = 130;
  panel(ctx, x, y, w, h, "rgba(22,16,40,0.97)");
  text(ctx, `DAY ${s.day} AT EMBERCREEK`, SCENE_W / 2, y + 44, "900 30px Georgia, serif", GOLD, "center");
  text(ctx, "the log is closed — here is what the day was worth", SCENE_W / 2, y + 74,
    "italic 15px Georgia, serif", DIM, "center");
  const rows = [
    ["Fish landed & counted", `${s.count}`],
    ["Species in the log", `${s.species} of 18`],
    ["Coins earned", `${s.earned}c`],
    ["Daily quest", s.questDone ? "done ✓" : "missed"],
    ["Best catch", s.best ? `${s.best.name} · ${s.best.kg.toFixed(2)} kg · ${s.best.value}c` : "—"],
  ];
  rows.forEach((row, i) => {
    const ry = y + 116 + i * 36;
    text(ctx, row[0], x + 44, ry, "16px Georgia, serif", DIM);
    text(ctx, row[1], x + w - 44, ry, "900 19px Georgia, serif", INK, "right");
  });
  if (s.best) drawFish(ctx, speciesById(s.best.speciesId), SCENE_W / 2, y + 322, 145, -0.05, false);
  button(game, ctx, SCENE_W / 2 - 130, y + h - 8, 260, 0, "", "nextday", null, { disabled: true });
  text(ctx, "Click or press Enter — dawn, day " + (s.day + 1), SCENE_W / 2, y + h + 26,
    "700 16px Georgia, serif", "#8be9a8", "center");
}
