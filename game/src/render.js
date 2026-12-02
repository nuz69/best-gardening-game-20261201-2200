// Drawing: every pixel of Sari's Kebun, drawn in code — no image files.
// One clear job: turn the garden state into a readable 1280x720 scene.
import { BEDS, CANVAS, CROPS, CROP_BY_KEY, SEASONS, STORY, TOOLS, WEATHER } from "./config.js";
import { harvestValue, seasonDay, seasonOf, sellPriceFor, stageOf } from "./garden.js";

export const SCREEN_TITLE = "title";
export const SCREEN_PLAY = "play";
export const SCREEN_NIGHT = "night";
export const SCREEN_FESTIVAL = "festival";

const TOP_H = 64;
const LEFT_W = 228;
const RIGHT_X = 1052;
const GARDEN = { x: 240, y: 84, plotW: 190, plotH: 84, gapX: 8, gapY: 8 };
const STRIP = { x: 240, y: 636, h: 76 };

export function plotRect(index) {
  const col = index % BEDS.cols;
  const row = Math.floor(index / BEDS.cols);
  return {
    x: GARDEN.x + col * (GARDEN.plotW + GARDEN.gapX),
    y: GARDEN.y + row * (GARDEN.plotH + GARDEN.gapY),
    w: GARDEN.plotW,
    h: GARDEN.plotH,
  };
}

function rect(x, y, w, h) {
  return { x, y, w, h };
}

export const ZONES = {
  well: rect(240, STRIP.y, 150, STRIP.h),
  stall: rect(410, STRIP.y, 300, STRIP.h),
  sleep: rect(1064, 560, 204, 52),
  sell: rect(1064, 500, 204, 52),
  mute: rect(1228, 8, 40, 40),
  start: rect(440, 560, 400, 64),
  again: rect(490, 560, 300, 60),
  nightContinue: rect(490, 540, 300, 56),
};

export function toolRect(i) {
  return rect(12, 76 + i * 44, 204, 38);
}

export function seedRowRect(i) {
  return rect(12, 268 + i * 36, 204, 32);
}

export function seedBuyRect(i) {
  return rect(176, 268 + i * 36 + 4, 40, 24);
}

// What lives under the mouse: a plot, a button, a seed row, or nothing.
export function zoneAt(x, y, state, screen) {
  if (screen === SCREEN_TITLE) {
    if (inside(x, y, ZONES.start)) return { kind: "start" };
    return null;
  }
  if (screen === SCREEN_NIGHT) {
    if (inside(x, y, ZONES.nightContinue)) return { kind: "continue" };
    return null;
  }
  if (screen === SCREEN_FESTIVAL) {
    if (inside(x, y, ZONES.again)) return { kind: "again" };
    return null;
  }
  if (inside(x, y, ZONES.mute)) return { kind: "mute" };
  if (inside(x, y, ZONES.well)) return { kind: "well" };
  if (inside(x, y, ZONES.stall)) return { kind: "stall" };
  if (inside(x, y, ZONES.sleep)) return { kind: "sleep" };
  if (inside(x, y, ZONES.sell)) return { kind: "sell" };
  for (let i = 0; i < TOOLS.length; i += 1) {
    if (inside(x, y, toolRect(i))) return { kind: "tool", tool: TOOLS[i].key };
  }
  for (let i = 0; i < CROPS.length; i += 1) {
    if (inside(x, y, seedBuyRect(i))) return { kind: "seed-buy", crop: CROPS[i].key };
    if (inside(x, y, seedRowRect(i))) return { kind: "seed-select", crop: CROPS[i].key };
  }
  for (let i = 0; i < state.beds.length; i += 1) {
    if (inside(x, y, plotRect(i))) return { kind: "plot", index: i };
  }
  return null;
}

function inside(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill = "#fff8e7") {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = "#d9c49a";
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function text(ctx, s, x, y, size, color, align = "left", weight = "normal", font = "Verdana, sans-serif") {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}

function drawCan(ctx, x, y, s, waterLevel) {
  // A green watering can, drawn in code: body, spout, handle, water drops.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "#2e7d4f";
  rr(ctx, -16, -10, 30, 22, 6);
  ctx.fill();
  ctx.fillStyle = "#256b43";
  ctx.beginPath();
  ctx.moveTo(12, -6);
  ctx.lineTo(30, -16);
  ctx.lineTo(32, -10);
  ctx.lineTo(14, 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1d5c39";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-2, 1, 13, Math.PI * 0.9, Math.PI * 2.1);
  ctx.stroke();
  if (waterLevel > 0) {
    ctx.fillStyle = "#4db2ff";
    const w = 22 * waterLevel;
    rr(ctx, -12, 4, w, 5, 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawCrop(ctx, crop, stage, cx, baseY, s) {
  // A plant at one of four stages, recognisable at a glance: seed mound,
  // two leaves, a bush with buds, a full plant carrying its fruit.
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(s, s);
  if (stage === 0) {
    ctx.fillStyle = "#5a3d22";
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#7ec850";
    ctx.beginPath();
    ctx.ellipse(-3, -4, 3, 5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(3, -4, 3, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  const height = stage === 1 ? 14 : stage === 2 ? 24 : 34;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -height);
  ctx.stroke();
  const leaves = stage === 1 ? 2 : stage === 2 ? 4 : 6;
  ctx.fillStyle = crop.leaf;
  for (let i = 0; i < leaves; i += 1) {
    const a = -Math.PI / 2 + (i - (leaves - 1) / 2) * 0.55;
    const lx = Math.cos(a) * 13;
    const ly = -height * (0.45 + 0.28 * (i % 2)) + Math.sin(a) * 6;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 8, 4, a, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= 2) {
    ctx.fillStyle = crop.fruit;
    if (crop.fruitShape === "pumpkin") {
      ctx.beginPath();
      ctx.ellipse(0, -10, stage === 3 ? 13 : 8, stage === 3 ? 11 : 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#d95f0e";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -21);
      ctx.lineTo(0, 1);
      ctx.stroke();
    } else if (crop.fruitShape === "flower") {
      ctx.beginPath();
      ctx.arc(0, -height - 6, stage === 3 ? 11 : 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#7a4a12";
      ctx.beginPath();
      ctx.arc(0, -height - 6, stage === 3 ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.fruitShape === "ear") {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(4, -height - 2, 5, stage === 3 ? 12 : 8, 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.fruitShape === "root") {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.moveTo(-6, -2);
      ctx.lineTo(6, -2);
      ctx.lineTo(0, 12);
      ctx.closePath();
      ctx.fill();
    } else {
      const spots = stage === 3 ? [[-7, -14], [6, -20], [0, -26]] : [[0, -18]];
      for (const [fx, fy] of spots) {
        ctx.beginPath();
        ctx.arc(fx, fy, stage === 3 ? 5 : 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawSeasonCalendar(ctx, state) {
  const x0 = 246;
  const y0 = 12;
  const cw = 25;
  const chh = 40;
  text(ctx, "SEASON", x0 - 58, y0 + 12, 11, "#5a4632", "left", "bold");
  for (let d = 1; d <= STORY.totalDays; d += 1) {
    const season = seasonOf(d);
    const x = x0 + (d - 1) * (cw + 1);
    const current = d === state.day;
    const past = d < state.day;
    ctx.fillStyle = current ? "#3a2c18" : season.color;
    ctx.globalAlpha = past ? 0.45 : 1;
    rr(ctx, x, y0, cw, chh, 5);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = current ? "#ffd21f" : "rgba(0,0,0,0.15)";
    ctx.lineWidth = current ? 2.5 : 1;
    ctx.stroke();
    text(ctx, String(d), x + cw / 2, y0 + 14, 11, current ? "#ffd21f" : "#fff", "center", "bold");
    if (d === 1 || d === 8 || d === 15 || d === 22) {
      text(ctx, season.name.slice(0, 3).toUpperCase(), x + 2, y0 + 32, 8, current ? "#ffd21f" : "#fff", "left", "bold");
    }
  }
  const season = seasonOf(state.day);
  text(ctx, `${season.name} · Day ${seasonDay(state)} of ${STORY.daysPerSeason}`, x0, y0 + 52, 11, "#5a4632", "left", "bold");
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = "#fff3d6";
  ctx.fillRect(0, 0, CANVAS.width, TOP_H);
  ctx.fillStyle = "#e8d5a8";
  ctx.fillRect(0, TOP_H - 3, CANVAS.width, 3);
  text(ctx, "SARI'S KEBUN", 16, 22, 22, "#3a5a22", "left", "bold", "Georgia, serif");
  text(ctx, "Grow the garden that feeds the Winter Festival", 16, 46, 11, "#7a6a45", "left");
  drawSeasonCalendar(ctx, state);
  const weather = WEATHER[state.weather];
  text(ctx, `${weather.icon} ${weather.name}`, 1000, 20, 15, "#5a4632", "left", "bold");
  text(ctx, `🪙 ${state.coins} / ${STORY.goalCoins}`, 1000, 46, 14, "#8a6d1f", "left", "bold");
  ctx.fillStyle = state.coins >= STORY.goalCoins ? "#2e7d4f" : "#c98f4e";
  rr(ctx, 1150, 38, 60, 10, 5);
  ctx.fill();
  ctx.fillStyle = "#ffd21f";
  rr(ctx, 1150, 38, 60 * Math.min(1, state.coins / STORY.goalCoins), 10, 5);
  ctx.fill();
}

function drawSeedPouch(ctx, state) {
  panel(ctx, 8, 252, 212, 240);
  text(ctx, "🌱 SEED POUCH", 20, 270, 13, "#3a5a22", "left", "bold");
  text(ctx, "click a seed, then a bed", 20, 288, 10, "#8a7a55", "left");
  for (let i = 0; i < CROPS.length; i += 1) {
    const crop = CROPS[i];
    const r = seedRowRect(i);
    const selected = state.selectedCrop === crop.key;
    ctx.fillStyle = selected ? "#dcefc2" : "#fff";
    rr(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = "#2e7d4f";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    drawCrop(ctx, crop, 2, r.x + 16, r.y + 26, 0.55);
    text(ctx, crop.name, r.x + 32, r.y + 12, 12, "#3a2c18", "left", "bold");
    text(ctx, `×${state.seeds[crop.key]}`, r.x + 32, r.y + 25, 11, "#7a6a45", "left");
    ctx.fillStyle = state.coins >= crop.seedCost ? "#2e7d4f" : "#b0a080";
    rr(ctx, r.x + 164, r.y + 4, 40, 24, 5);
    ctx.fill();
    text(ctx, `+${crop.seedCost}🪙`, r.x + 184, r.y + 16, 10, "#fff", "center", "bold");
  }
}

function drawTools(ctx, state) {
  panel(ctx, 8, 68, 212, 176);
  text(ctx, "🧰 TOOLS  (keys 1–4)", 20, 86, 12, "#3a5a22", "left", "bold");
  for (let i = 0; i < TOOLS.length; i += 1) {
    const tool = TOOLS[i];
    const r = toolRect(i);
    const selected = state.tool === tool.key;
    ctx.fillStyle = selected ? "#2e7d4f" : "#f4ecd4";
    rr(ctx, r.x, r.y, r.w, r.h, 7);
    ctx.fill();
    text(ctx, `[${tool.hotkey}] ${tool.name}`, r.x + 12, r.y + 19, 13, selected ? "#fff" : "#3a2c18", "left", "bold");
  }
  panel(ctx, 8, 500, 212, 84);
  text(ctx, "💧 WATERING CAN", 20, 518, 12, "#3a5a22", "left", "bold");
  drawCan(ctx, 40, 552, 1.1, state.canWater / 12);
  text(ctx, `${state.canWater} / 12 pours`, 70, 544, 13, "#3a2c18", "left", "bold");
  text(ctx, "Refill at the well →", 70, 564, 11, "#7a6a45", "left");
  const tip = state.log[state.log.length - 1] || "";
  text(ctx, "📖 " + tip, 20, 612, 11, "#6a5a3a", "left");
}

function drawHarvestPanel(ctx, state) {
  panel(ctx, 1056, 68, 216, 424);
  text(ctx, "🧺 HARVEST BASKET", 1068, 86, 13, "#3a5a22", "left", "bold");
  const season = seasonOf(state.day).key;
  let y = 108;
  let any = false;
  for (const crop of CROPS) {
    const n = state.harvest[crop.key];
    if (n <= 0) continue;
    any = true;
    drawCrop(ctx, crop, 3, 1084, y + 14, 0.5);
    text(ctx, `${crop.name} ×${n}`, 1100, y + 8, 12, "#3a2c18", "left", "bold");
    text(ctx, `${sellPriceFor(crop, season)}🪙 each`, 1100, y + 24, 11, "#7a6a45", "left");
    y += 34;
  }
  if (!any) {
    text(ctx, "Empty yet — pick a ripe", 1068, 112, 12, "#8a7a55", "left");
    text(ctx, "crop with the basket.", 1068, 130, 12, "#8a7a55", "left");
  }
  const value = harvestValue(state);
  text(ctx, `Basket value: ${value} 🪙`, 1068, 470, 13, "#8a6d1f", "left", "bold");
  ctx.fillStyle = value > 0 ? "#2e7d4f" : "#b0a080";
  rr(ctx, ZONES.sell.x, ZONES.sell.y, ZONES.sell.w, ZONES.sell.h, 9);
  ctx.fill();
  text(ctx, "SELL ALL  (S)", ZONES.sell.x + 102, ZONES.sell.y + 26, 15, "#fff", "center", "bold");
  ctx.fillStyle = "#e07830";
  rr(ctx, ZONES.sleep.x, ZONES.sleep.y, ZONES.sleep.w, ZONES.sleep.h, 9);
  ctx.fill();
  text(ctx, "🌙 SLEEP — NEXT DAY (N)", ZONES.sleep.x + 102, ZONES.sleep.y + 26, 14, "#fff", "center", "bold");
  text(ctx, "M mute · S sell · N sleep", 1068, 636, 11, "#8a7a55", "left");
  text(ctx, "Click the crow to scare it!", 1068, 656, 11, "#8a7a55", "left");
  text(ctx, "Click the well to refill.", 1068, 676, 11, "#8a7a55", "left");
}

function drawBeds(ctx, state, mouse) {
  const season = seasonOf(state.day);
  for (let i = 0; i < state.beds.length; i += 1) {
    const plot = state.beds[i];
    const r = plotRect(i);
    // Soil: darker when moist, cracked when dry.
    ctx.fillStyle = plot.moisture > 0 ? "#6b4a2a" : "#8a6a42";
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.fillStyle = plot.moisture > 0 ? "#7d5a35" : "#9c7a4e";
    for (let k = 0; k < 4; k += 1) {
      ctx.beginPath();
      ctx.ellipse(r.x + 24 + k * 48, r.y + r.h - 10, 16, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (plot.moisture === 0 && plot.crop) {
      ctx.strokeStyle = "rgba(60,40,18,0.6)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(r.x + 30, r.y + 14);
      ctx.lineTo(r.x + 44, r.y + 26);
      ctx.moveTo(r.x + 120, r.y + 10);
      ctx.lineTo(r.x + 132, r.y + 24);
      ctx.stroke();
    }
    if (plot.weed) {
      ctx.fillStyle = "#5a7d2a";
      for (const [wx, wy] of [[-14, -8], [0, -14], [14, -8]]) {
        ctx.beginPath();
        ctx.ellipse(r.x + r.w / 2 + wx, r.y + r.h - 18 + wy, 7, 11, (wx / 14) * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      text(ctx, "WEED!", r.x + r.w / 2, r.y + 16, 11, "#e8f5d0", "center", "bold");
    } else if (plot.crop) {
      const crop = CROP_BY_KEY[plot.crop];
      const stage = stageOf(plot);
      drawCrop(ctx, crop, stage, r.x + r.w / 2, r.y + r.h - 14, 1.15);
      if (stage === 3) {
        ctx.fillStyle = "#ffd21f";
        rr(ctx, r.x + r.w - 52, r.y + 6, 46, 18, 9);
        ctx.fill();
        text(ctx, "RIPE!", r.x + r.w - 29, r.y + 15, 11, "#3a2c18", "center", "bold");
      }
      if (plot.moisture > 0) {
        ctx.fillStyle = "#4db2ff";
        ctx.beginPath();
        ctx.arc(r.x + 14, r.y + r.h - 12, 4, 0, Math.PI * 2);
        ctx.fill();
        if (plot.moisture === 2) {
          ctx.beginPath();
          ctx.arc(r.x + 26, r.y + r.h - 12, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      text(ctx, "empty", r.x + r.w / 2, r.y + r.h / 2, 12, "rgba(255,244,220,0.55)", "center");
    }
    // Hover highlight + the watering can in hand, pouring.
    const zone = mouse ? zoneAt(mouse.x, mouse.y, state, SCREEN_PLAY) : null;
    if (zone && zone.kind === "plot" && zone.index === i) {
      ctx.strokeStyle = state.tool === "can" ? "#4db2ff" : "#ffd21f";
      ctx.lineWidth = 3;
      rr(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 8);
      ctx.stroke();
      if (state.tool === "can" && state.canWater > 0) {
        drawCan(ctx, r.x + r.w - 26, r.y + 22, 0.9, state.canWater / 12);
      }
    }
    // Fresh pour: the can in hand over the plot, droplets falling on it.
    if (state.poured && state.poured.plot === i) {
      const t = state.poured.t;
      drawCan(ctx, r.x + r.w - 26, r.y + 22, 0.9, state.canWater / 12);
      ctx.fillStyle = "rgba(77,178,255,0.9)";
      for (let d = 0; d < 5; d += 1) {
        const dx = r.x + 40 + d * 26;
        const dy = r.y + 12 + t * 46 + (d % 2) * 8;
        ctx.beginPath();
        ctx.arc(dx, dy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (state.picked && state.picked.plot === i) {
      const t = state.picked.t;
      ctx.fillStyle = `rgba(255,210,31,${1 - t})`;
      ctx.font = "bold 20px Verdana, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("+1 🧺", r.x + r.w / 2, r.y + 30 - t * 24);
    }
    // The crow, sitting on a ripe crop.
    if (state.crow && state.crow.plot === i) {
      ctx.fillStyle = "#22242a";
      ctx.beginPath();
      ctx.ellipse(r.x + r.w / 2, r.y + 26, 16, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2 + 12, r.y + 12, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffd21f";
      ctx.beginPath();
      ctx.moveTo(r.x + r.w / 2 + 19, r.y + 10);
      ctx.lineTo(r.x + r.w / 2 + 28, r.y + 14);
      ctx.lineTo(r.x + r.w / 2 + 19, r.y + 17);
      ctx.closePath();
      ctx.fill();
      text(ctx, "CAW!", r.x + r.w / 2, r.y + 48, 12, "#fff", "center", "bold");
    }
  }
}

function drawStrip(ctx, state) {
  // The well, Bibi Rumi's market stall, Sari with her can, and Kiko.
  const y = STRIP.y;
  panel(ctx, ZONES.well.x, y, ZONES.well.w, ZONES.well.h, "#dfeefc");
  text(ctx, "⛲ OLD WELL", ZONES.well.x + 75, y + 16, 12, "#2c4a6b", "center", "bold");
  ctx.fillStyle = "#7a5a38";
  rr(ctx, ZONES.well.x + 55, y + 28, 40, 34, 6);
  ctx.fill();
  ctx.fillStyle = "#4db2ff";
  rr(ctx, ZONES.well.x + 59, y + 32, 32, 26, 5);
  ctx.fill();
  text(ctx, "click to refill", ZONES.well.x + 75, y + 68, 10, "#5a7a8a", "center");

  panel(ctx, ZONES.stall.x, y, ZONES.stall.w, ZONES.stall.h, "#ffe9c9");
  text(ctx, "🏪 BIBI RUMI'S STALL — click to sell", ZONES.stall.x + 150, y + 16, 12, "#7a4a12", "center", "bold");
  ctx.fillStyle = "#e07830";
  rr(ctx, ZONES.stall.x + 16, y + 28, 90, 10, 5);
  ctx.fill();
  ctx.fillStyle = "#8a5a2a";
  ctx.fillRect(ZONES.stall.x + 20, y + 38, 4, 26);
  ctx.fillRect(ZONES.stall.x + 98, y + 38, 4, 26);
  drawCrop(ctx, CROP_BY_KEY.pumpkin, 3, ZONES.stall.x + 150, y + 62, 0.9);
  drawCrop(ctx, CROP_BY_KEY.tomato, 3, ZONES.stall.x + 190, y + 62, 0.9);
  drawCrop(ctx, CROP_BY_KEY.sunflower, 3, ZONES.stall.x + 230, y + 62, 0.9);
  text(ctx, `"Fresh as morning, sayang!"`, ZONES.stall.x + 150, y + 30, 11, "#7a4a12", "center");

  // Sari, standing at the beds with her watering can in hand.
  const sx = 760;
  const sy = y + 62;
  ctx.fillStyle = "#3a5a22";
  ctx.beginPath();
  ctx.arc(sx, sy - 34, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e07830";
  ctx.beginPath();
  ctx.arc(sx, sy - 34, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "#2e7d4f";
  rr(ctx, sx - 10, sy - 24, 20, 30, 8);
  ctx.fill();
  ctx.fillStyle = "#3a2c18";
  ctx.fillRect(sx - 8, sy + 6, 7, 14);
  ctx.fillRect(sx + 1, sy + 6, 7, 14);
  drawCan(ctx, sx + 24, sy - 12, 0.85, state.canWater / 12);
  text(ctx, "Sari", sx, y + 72, 11, "#3a2c18", "center", "bold");

  // Kiko the orange cat, watching the beds.
  const kx = 880;
  const ky = y + 58;
  ctx.fillStyle = "#ff9f1c";
  ctx.beginPath();
  ctx.ellipse(kx, ky, 22, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(kx + 20, ky - 8, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(kx + 14, ky - 16);
  ctx.lineTo(kx + 17, ky - 24);
  ctx.lineTo(kx + 21, ky - 16);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(kx + 24, ky - 16);
  ctx.lineTo(kx + 27, ky - 24);
  ctx.lineTo(kx + 30, ky - 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#ff9f1c";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(kx - 20, ky - 2);
  ctx.quadraticCurveTo(kx - 34, ky - 14, kx - 30, ky - 26);
  ctx.stroke();
  text(ctx, "Kiko 🐱", kx, y + 72, 11, "#3a2c18", "center", "bold");
}

function drawBackdrop(ctx, state) {
  const season = seasonOf(state.day);
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, TOP_H, CANVAS.width, CANVAS.height - TOP_H);
  if (state.weather === "rain") {
    ctx.strokeStyle = "rgba(90,140,200,0.5)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i += 1) {
      const x = (i * 97) % CANVAS.width;
      const y = TOP_H + ((i * 53) % 640);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 14);
      ctx.stroke();
    }
  }
  if (state.weather === "sunny" || state.weather === "heat") {
    ctx.fillStyle = "#ffd21f";
    ctx.beginPath();
    ctx.arc(1200, 120, 30, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = season.ground;
  ctx.fillRect(228, TOP_H, 824, CANVAS.height - TOP_H);
}

function drawTitle(ctx, state) {
  drawBackdrop(ctx, state);
  drawBeds(ctx, state, null);
  ctx.fillStyle = "rgba(30,40,20,0.55)";
  ctx.fillRect(0, TOP_H, CANVAS.width, CANVAS.height - TOP_H);
  panel(ctx, 340, 110, 600, 400, "rgba(255,248,231,0.97)");
  text(ctx, STORY.title, 640, 160, 52, "#3a5a22", "center", "bold", "Georgia, serif");
  text(ctx, STORY.subtitle, 640, 200, 17, "#7a6a45", "center", "italic", "Georgia, serif");
  STORY.intro.forEach((line, i) => text(ctx, line, 640, 240 + i * 24, 14, "#3a2c18", "center"));
  text(ctx, `Goal: ${STORY.goalCoins} coins in ${STORY.totalDays} days · 6 crops · 4 seasons`, 640, 360, 13, "#8a6d1f", "center", "bold");
  text(ctx, "Mouse: plant · water · pull weeds · harvest · sell   Keys: 1–4 tools · S sell · N sleep · M mute", 640, 392, 12, "#7a6a45", "center");
  ctx.fillStyle = "#2e7d4f";
  rr(ctx, ZONES.start.x, ZONES.start.y, ZONES.start.w, ZONES.start.h, 12);
  ctx.fill();
  text(ctx, "🌱 START PLANTING", 640, ZONES.start.y + 32, 22, "#fff", "center", "bold");
  text(ctx, "A complete gardening game — beds, crops at every stage, a watering can in hand,", 640, 480, 12, "#e8dfc8", "center");
  text(ctx, "a seed and harvest inventory, and the season's calendar on screen.", 640, 500, 12, "#e8dfc8", "center");
}

function drawNight(ctx, state) {
  drawBackdrop(ctx, state);
  drawBeds(ctx, state, null);
  ctx.fillStyle = "rgba(20,26,40,0.6)";
  ctx.fillRect(0, TOP_H, CANVAS.width, CANVAS.height - TOP_H);
  panel(ctx, 340, 130, 600, 380, "rgba(255,248,231,0.98)");
  text(ctx, "🌙 " + state.night.title, 640, 170, 24, "#3a2c18", "center", "bold", "Georgia, serif");
  state.night.notes.forEach((n, i) => text(ctx, "• " + n, 380, 220 + i * 30, 14, "#3a2c18", "left"));
  text(ctx, `Coins: ${state.coins} / ${STORY.goalCoins} · Day ${Math.min(state.day, STORY.totalDays)} of ${STORY.totalDays}`, 640, 470, 13, "#8a6d1f", "center", "bold");
  ctx.fillStyle = "#2e7d4f";
  rr(ctx, ZONES.nightContinue.x, ZONES.nightContinue.y, ZONES.nightContinue.w, ZONES.nightContinue.h, 10);
  ctx.fill();
  text(ctx, "CONTINUE →", 640, ZONES.nightContinue.y + 28, 18, "#fff", "center", "bold");
}

function drawFestival(ctx, state) {
  ctx.fillStyle = "#1d2b4a";
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  for (let i = 0; i < 60; i += 1) {
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.arc((i * 211) % 1280, (i * 137) % 720, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = i % 2 ? "#ffd21f" : "#ff6b4a";
    rr(ctx, 90 + i * 130, 90, 46, 60, 12);
    ctx.fill();
    ctx.fillStyle = "#fff3c9";
    ctx.beginPath();
    ctx.arc(113 + i * 130, 120, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  panel(ctx, 340, 190, 600, 380, "rgba(255,248,231,0.98)");
  text(ctx, state.won ? "🏆 THE WINTER FESTIVAL!" : "❄ THE WINTER FESTIVAL", 640, 240, 30, "#3a5a22", "center", "bold", "Georgia, serif");
  text(ctx, state.won
    ? "Sari did it — the stall is full and the whole town is eating her pumpkins."
    : "The snow came, and the garden sleeps until spring. Next year, Sari — next year.",
  640, 290, 15, "#3a2c18", "center");
  text(ctx, `Final coins: ${state.coins} / ${STORY.goalCoins}`, 640, 340, 20, "#8a6d1f", "center", "bold");
  const total = CROPS.reduce((n, c) => n + state.harvest[c.key], 0);
  text(ctx, `Baskets still full: ${total} · Beds planted: ${state.beds.filter((p) => p.crop).length} / ${state.beds.length}`, 640, 380, 14, "#3a2c18", "center");
  text(ctx, "Thank you for playing Sari's Kebun — grown from seed, in code, by an agent.", 640, 420, 13, "#7a6a45", "center", "italic");
  ctx.fillStyle = "#2e7d4f";
  rr(ctx, ZONES.again.x, ZONES.again.y, ZONES.again.w, ZONES.again.h, 12);
  ctx.fill();
  text(ctx, "↻ PLAY AGAIN", 640, ZONES.again.y + 30, 20, "#fff", "center", "bold");
}

export function drawScene(ctx, state, screen, mouse) {
  if (screen === SCREEN_TITLE) {
    drawTitle(ctx, state);
    return;
  }
  if (screen === SCREEN_NIGHT) {
    drawTopBar(ctx, state);
    drawNight(ctx, state);
    return;
  }
  if (screen === SCREEN_FESTIVAL) {
    drawFestival(ctx, state);
    return;
  }
  drawBackdrop(ctx, state);
  drawTopBar(ctx, state);
  drawTools(ctx, state);
  drawSeedPouch(ctx, state);
  drawBeds(ctx, state, mouse);
  drawStrip(ctx, state);
  drawHarvestPanel(ctx, state);
  const zone = mouse ? zoneAt(mouse.x, mouse.y, state, SCREEN_PLAY) : null;
  if (zone && zone.kind === "plot") {
    const plot = state.beds[zone.index];
    const hint = plot.crop
      ? stageOf(plot) === 3
        ? "Ripe! Click with the basket to pick it."
        : `${CROP_BY_KEY[plot.crop].name} · stage ${stageOf(plot) + 1}/4 · moisture ${plot.moisture}/2`
      : plot.weed
        ? "A weed! Switch to the trowel (3) to pull it."
        : "Empty bed — pick a seed (1), then click to plant.";
    text(ctx, hint, 640, 706, 12, "#3a2c18", "center", "bold");
  }
}
