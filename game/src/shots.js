// The screenshot scenes behind ?shot=start|day|harvest|win. Each one plays the
// real rules forward from a fresh garden for a fixed number of days, steered
// by a simple autopilot (plant the plan, water everything to moist, pick
// what is ripe, sell when the basket is worth it), so the frame is what a
// short game really looks like and the same seed always gives the same frame.
import { CROPS, STORY } from "./config.js";
import {
  buySeed, harvestPlot, harvestValue, plant, pullWeed, refillCan, scareCrow,
  sellAll, sleep, stageOf, water,
} from "./garden.js";
import { SCREEN_FESTIVAL, SCREEN_PLAY, SCREEN_TITLE } from "./render.js";

const PROFIT_PER_DAY = {
  carrot: 2.0, tomato: 2.0, strawberry: 3.0, corn: 2.75, sunflower: 2.25, pumpkin: 3.2,
};

function waterAll(state) {
  for (let i = 0; i < state.beds.length; i += 1) {
    const plot = state.beds[i];
    if (!plot.crop) continue;
    while (plot.moisture < 2) {
      if (state.canWater <= 0) refillCan(state);
      if (!water(state, i)) break;
    }
  }
}

function harvestRipe(state, keepMode) {
  // keepMode "one" keeps the first ripe crop in the beds (the day scene),
  // "all" keeps every ripe crop (the harvest scene stages them, then picks
  // half into the basket), anything else picks everything.
  let kept = false;
  for (let i = 0; i < state.beds.length; i += 1) {
    const plot = state.beds[i];
    if (!plot.crop || stageOf(plot) !== 3) continue;
    if (keepMode === "all") continue;
    if (keepMode === "one" && !kept) {
      kept = true;
      continue;
    }
    harvestPlot(state, i);
  }
}

function harvestHalfRipe(state) {
  // Pick most ripe crops into the basket but leave the first four ripe in
  // the beds — the harvest scene wants both a full basket and ripe crops.
  let seen = 0;
  for (let i = 0; i < state.beds.length; i += 1) {
    const plot = state.beds[i];
    if (!plot.crop || stageOf(plot) !== 3) continue;
    seen += 1;
    if (seen > 4) harvestPlot(state, i);
  }
}

function plantPlan(state, crops) {
  // Plant the named crops into the first empty plots, buying seed as needed.
  let at = 0;
  for (const key of crops) {
    while (at < state.beds.length && (state.beds[at].crop || state.beds[at].weed)) at += 1;
    if (at >= state.beds.length) return;
    if (state.seeds[key] <= 0) buySeed(state, key);
    if (state.seeds[key] <= 0) continue;
    state.selectedCrop = key;
    plant(state, at);
    at += 1;
  }
}

function bestCropFor(day) {
  // The season's loved crop pays best; pumpkins rule the late game.
  if (day >= 17) return "pumpkin";
  if (day >= 10) return "corn";
  return "strawberry";
}

function autoDay(state, plan, keepMode) {
  // Weeds block growth and block planting, so pull them first; a crow left
  // sitting is chased off by Kiko before the day's work starts.
  if (state.crow) scareCrow(state);
  for (let i = 0; i < state.beds.length; i += 1) {
    if (state.beds[i].weed) pullWeed(state, i);
  }
  waterAll(state);
  harvestRipe(state, keepMode);
  if (plan) plantPlan(state, plan);
  // Sell every day: the basket is priced at today's season, so holding
  // summer crops into autumn would lose the 50% season bonus.
  if (harvestValue(state) > 0) sellAll(state);
  sleep(state);
}

const DAY_PLAN = {
  1: ["carrot", "carrot", "carrot", "carrot", "tomato", "tomato", "tomato", "tomato"],
  3: ["strawberry", "strawberry", "strawberry", "strawberry"],
  5: ["corn", "corn", "corn", "corn"],
  7: ["sunflower", "sunflower", "sunflower", "sunflower"],
  8: ["carrot", "carrot", "tomato", "tomato"],
  10: ["corn", "corn", "corn", "corn", "tomato", "tomato"],
  12: ["strawberry", "strawberry", "strawberry", "strawberry"],
  14: ["sunflower", "sunflower", "sunflower", "sunflower"],
  17: ["pumpkin", "pumpkin", "pumpkin", "pumpkin", "pumpkin", "pumpkin"],
  19: ["pumpkin", "pumpkin", "pumpkin", "pumpkin"],
  21: ["carrot", "carrot", "carrot", "carrot"],
};

function playTo(state, targetDay, keepModeOnLast) {
  while (state.day < targetDay && !state.over) {
    // Days with no explicit plan fill every empty bed with the best crop
    // for the day — two plantings a day left most of the 24 beds bare.
    const plan = DAY_PLAN[state.day] || Array.from(
      { length: state.beds.length },
      () => bestCropFor(state.day),
    );
    autoDay(state, plan, state.day === targetDay - 1 ? keepModeOnLast : null);
  }
}

/**
 * Set `state` to the named scene and return the screen to draw over it.
 * start: the title over a two-day-old garden. day: Summer day 9, beds at
 * every stage, the can mid-pour. harvest: Autumn day 22, ripe pumpkins and
 * a full basket at Bibi Rumi's stall. win: the Winter Festival, won.
 */
export function stageShot(name, state) {
  if (name === "day") {
    playTo(state, 9, "one");
    // Fresh seeds this morning (stage 0) and a pour in progress (the can).
    plantPlan(state, ["carrot", "carrot"]);
    waterAll(state);
    state.tool = "can";
    state.selectedCrop = "carrot";
    const pourPlot = state.beds.findIndex((p) => p.crop && stageOf(p) >= 1);
    if (pourPlot >= 0 && state.canWater > 0) water(state, pourPlot);
    return { screen: SCREEN_PLAY, state };
  }
  if (name === "harvest") {
    playTo(state, 22, "all");
    harvestHalfRipe(state);
    waterAll(state);
    state.tool = "basket";
    state.selectedCrop = "pumpkin";
    return { screen: SCREEN_PLAY, state };
  }
  if (name === "win") {
    playTo(state, STORY.totalDays + 1, null);
    return { screen: SCREEN_FESTIVAL, state };
  }
  playTo(state, 3, null);
  state.tool = "can";
  return { screen: SCREEN_TITLE, state };
}

export { PROFIT_PER_DAY };
