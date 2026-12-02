// Sari's Kebun — the game loop: screens, clicks, keys, and the day.
// One clear job: wire input to the garden rules and draw the result.
import { CANVAS, CROPS, CROP_BY_KEY, STORY, TOOLS } from "./config.js";
import {
  buySeed, createGarden, dismissNight, harvestPlot, harvestValue, plant,
  pullWeed, refillCan, scareCrow, sellAll, sleep, stageOf, tickAnimations, water,
} from "./garden.js";
import { createInput } from "./input.js";
import {
  SCREEN_FESTIVAL, SCREEN_NIGHT, SCREEN_PLAY, SCREEN_TITLE, drawScene, zoneAt,
} from "./render.js";
import { stageShot } from "./shots.js";
import { sfx, toggleMute } from "./sound.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get("seed") || "7");
const shotName = params.get("shot") || "";

let state = createGarden(seed);
let screen = SCREEN_TITLE;
let last = performance.now();

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function useToolOnPlot(index) {
  const plot = state.beds[index];
  if (state.tool === "seeds") {
    if (plant(state, index)) sfx.plant();
    else sfx.error();
    return;
  }
  if (state.tool === "can") {
    if (water(state, index)) sfx.water();
    else sfx.error();
    return;
  }
  if (state.tool === "trowel") {
    if (pullWeed(state, index)) sfx.weed();
    else sfx.error();
    return;
  }
  if (state.tool === "basket") {
    if (harvestPlot(state, index)) sfx.harvest();
    else sfx.error();
  }
}

function doSell() {
  const value = sellAll(state);
  if (value > 0) {
    sfx.coin();
    announce(`Sold the basket for ${value} coins.`);
    if (state.coins >= STORY.goalCoins) announce(`Goal reached: ${state.coins} coins!`);
  } else {
    sfx.error();
  }
}

function doSleep() {
  if (sleep(state)) {
    sfx.sleep();
    screen = state.over ? SCREEN_FESTIVAL : SCREEN_NIGHT;
    if (state.over && state.won) sfx.win();
    announce(state.over ? "The Winter Festival has arrived." : `Night ${state.day - 1} falls over the kebun.`);
  }
}

function handleClick(x, y) {
  const zone = zoneAt(x, y, state, screen);
  if (!zone) return;
  if (screen === SCREEN_TITLE) {
    if (zone.kind === "start") {
      screen = SCREEN_PLAY;
      announce("Day 1 — plant your first seeds.");
    }
    return;
  }
  if (screen === SCREEN_NIGHT) {
    if (zone.kind === "continue") {
      dismissNight(state);
      screen = SCREEN_PLAY;
    }
    return;
  }
  if (screen === SCREEN_FESTIVAL) {
    if (zone.kind === "again") {
      state = createGarden(seed);
      screen = SCREEN_TITLE;
    }
    return;
  }
  switch (zone.kind) {
    case "mute":
      toggleMute();
      break;
    case "well":
      if (refillCan(state)) sfx.water();
      else sfx.error();
      break;
    case "stall":
      doSell();
      break;
    case "sleep":
      doSleep();
      break;
    case "sell":
      doSell();
      break;
    case "tool":
      state.tool = zone.tool;
      break;
    case "seed-select":
      state.selectedCrop = zone.crop;
      state.tool = "seeds";
      break;
    case "seed-buy": {
      const crop = CROP_BY_KEY[zone.crop];
      if (buySeed(state, zone.crop)) {
        sfx.buy();
        state.selectedCrop = zone.crop;
        announce(`Bought one ${crop.name} seed.`);
      } else {
        sfx.error();
      }
      break;
    }
    case "plot":
      if (state.crow && state.crow.plot === zone.index) {
        if (scareCrow(state)) sfx.crow();
        return;
      }
      useToolOnPlot(zone.index);
      break;
    default:
      break;
  }
}

function handleKey(key) {
  if (screen === SCREEN_TITLE && (key === "enter" || key === " ")) {
    screen = SCREEN_PLAY;
    return;
  }
  if (screen === SCREEN_NIGHT && (key === "enter" || key === " ")) {
    dismissNight(state);
    screen = SCREEN_PLAY;
    return;
  }
  if (screen === SCREEN_FESTIVAL && (key === "enter" || key === " ")) {
    state = createGarden(seed);
    screen = SCREEN_TITLE;
    return;
  }
  if (screen !== SCREEN_PLAY) return;
  const tool = TOOLS.find((t) => t.hotkey === key);
  if (tool) {
    state.tool = tool.key;
    return;
  }
  if (key === "s") doSell();
  else if (key === "n") doSleep();
  else if (key === "m") toggleMute();
  else if (key === "r") {
    if (refillCan(state)) sfx.water();
  }
}

const input = createInput(canvas);

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  tickAnimations(state, dt);
  while (input.clicks.length > 0) {
    const click = input.clicks.shift();
    handleClick(click.x, click.y);
  }
  while (input.keys.length > 0) handleKey(input.keys.shift());
  canvas.width = CANVAS.width;
  canvas.height = CANVAS.height;
  const mouse = input.mouse.inside ? input.mouse : null;
  drawScene(ctx, state, screen, mouse);
  requestAnimationFrame(frame);
}

function boot() {
  if (shotName) {
    const staged = stageShot(shotName, state);
    screen = staged.screen;
    state = staged.state;
  }
  announce("Sari's Kebun loaded. Press Start to plant.");
  window.__shotReady = true;
  requestAnimationFrame(frame);
}

boot();
