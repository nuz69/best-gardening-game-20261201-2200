// The garden itself: beds, crops, water, soil, weeds, crows, the market
// and the season calendar. One clear job: the rules, and nothing drawn here.
import {
  BEDS, CAN_MAX, CROPS, CROP_BY_KEY, CROW_CHANCE, HEAT_CHANCE, RAIN_CHANCE,
  SEASONS, START_COINS, START_SEEDS, STORY, WEATHER, WEED_CHANCE,
} from "./config.js";
import { chance, makeRng, pick } from "./random.js";

export const PLOT_COUNT = BEDS.rows * BEDS.cols;

export function seasonOf(day) {
  return SEASONS[Math.min(3, Math.floor((day - 1) / STORY.daysPerSeason))];
}

export function growDaysFor(crop, seasonKey) {
  return crop.loves === seasonKey ? crop.growDays - 1 : crop.growDays;
}

export function sellPriceFor(crop, seasonKey) {
  return crop.loves === seasonKey ? Math.round(crop.sellPrice * 1.5) : crop.sellPrice;
}

// Stage 0 seed, 1 sprout, 2 growing, 3 ripe. A weeded or empty plot is -1.
export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = CROP_BY_KEY[plot.crop];
  const need = growDaysFor(crop, plot.seasonPlanted);
  if (plot.age >= need) return 3;
  if (plot.age >= Math.ceil(need * 0.66)) return 2;
  if (plot.age >= 1) return 1;
  return 0;
}

export function createGarden(seed) {
  const rng = makeRng(seed);
  const seeds = {};
  const harvest = {};
  for (const crop of CROPS) {
    seeds[crop.key] = START_SEEDS;
    harvest[crop.key] = 0;
  }
  const beds = [];
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    beds.push({ crop: null, age: 0, moisture: 0, weed: false, seasonPlanted: "spring" });
  }
  return {
    seed,
    rng,
    day: 1,
    coins: START_COINS,
    seeds,
    harvest,
    beds,
    canWater: CAN_MAX,
    tool: "can",
    selectedCrop: "tomato",
    weather: "sunny",
    weatherTomorrow: "sunny",
    crow: null, // { plot } while a crow sits on a ripe crop
    kiko: { x: 0.72, y: 0.86, mood: "watching" },
    log: ["Day 1 — Spring. Sari opens the old gate. The beds are bare, the soil is waiting."],
    night: null, // summary shown after sleeping
    over: false,
    won: false,
    poured: null, // { plot, t } — a fresh pour, for the watering animation
    picked: null, // { plot, t } — a fresh harvest, for the pop animation
  };
}

export function seasonDay(state) {
  return ((state.day - 1) % STORY.daysPerSeason) + 1;
}

export function harvestValue(state) {
  const season = seasonOf(state.day).key;
  let total = 0;
  for (const crop of CROPS) total += state.harvest[crop.key] * sellPriceFor(crop, season);
  return total;
}

export function plant(state, index) {
  const plot = state.beds[index];
  if (!plot || plot.crop || plot.weed) return false;
  const crop = CROP_BY_KEY[state.selectedCrop];
  if (state.seeds[crop.key] <= 0) return false;
  state.seeds[crop.key] -= 1;
  plot.crop = crop.key;
  plot.age = 0;
  plot.seasonPlanted = seasonOf(state.day).key;
  state.log.push(`Planted ${crop.name} in bed ${index + 1}.`);
  return true;
}

export function water(state, index) {
  const plot = state.beds[index];
  if (!plot || !plot.crop || state.canWater <= 0) return false;
  if (plot.moisture >= 2) return false;
  plot.moisture += 1;
  state.canWater -= 1;
  state.poured = { plot: index, t: 0 };
  return true;
}

export function pullWeed(state, index) {
  const plot = state.beds[index];
  if (!plot || !plot.weed) return false;
  plot.weed = false;
  state.log.push(`Pulled a weed from bed ${index + 1}.`);
  return true;
}

export function harvestPlot(state, index) {
  const plot = state.beds[index];
  if (!plot || !plot.crop || stageOf(plot) !== 3) return false;
  const crop = CROP_BY_KEY[plot.crop];
  state.harvest[crop.key] += 1;
  state.picked = { plot: index, t: 0 };
  plot.crop = null;
  plot.age = 0;
  plot.moisture = 0;
  state.log.push(`Picked a ripe ${crop.name}. Into the basket it goes.`);
  return true;
}

export function buySeed(state, cropKey) {
  const crop = CROP_BY_KEY[cropKey];
  if (state.coins < crop.seedCost) return false;
  state.coins -= crop.seedCost;
  state.seeds[cropKey] += 1;
  return true;
}

export function sellAll(state) {
  const value = harvestValue(state);
  if (value <= 0) return 0;
  const season = seasonOf(state.day).key;
  for (const crop of CROPS) state.harvest[crop.key] = 0;
  state.coins += value;
  state.log.push(`Bibi Rumi bought the whole basket for ${value} coins. "Fresh as morning!"`);
  return value;
}

export function refillCan(state) {
  if (state.canWater >= CAN_MAX) return false;
  state.canWater = CAN_MAX;
  state.log.push("Drew a full can from the old stone well.");
  return true;
}

export function scareCrow(state) {
  if (!state.crow) return false;
  state.crow = null;
  state.kiko.mood = "proud";
  state.log.push("Kiko pounced — the crow is gone, the crop is safe.");
  return true;
}

function rollWeather(state) {
  const r = state.rng();
  if (r < RAIN_CHANCE) return "rain";
  if (r < RAIN_CHANCE + HEAT_CHANCE) return "heat";
  if (r < 0.55) return "sunny";
  return "cloudy";
}

function overnight(state) {
  const season = seasonOf(state.day);
  const notes = [];
  // Rain waters every planted bed; heat dries one extra level.
  const weather = state.weatherTomorrow;
  const dryStep = weather === "heat" ? 2 : 1;
  let grew = 0;
  let wilted = 0;
  for (const plot of state.beds) {
    if (!plot.crop) continue;
    if (weather === "rain") plot.moisture = Math.min(2, plot.moisture + 1);
    if (plot.weed) {
      wilted += 1;
      continue;
    }
    if (plot.moisture > 0) {
      plot.age += 1;
      grew += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - dryStep);
  }
  if (weather === "rain") notes.push("Rain fell all night — every bed drank for free.");
  if (weather === "heat") notes.push("A heatwave dried the soil twice as fast.");
  if (grew > 0) notes.push(`${grew} crop${grew > 1 ? "s" : ""} grew overnight.`);
  if (wilted > 0) notes.push(`${wilted} crop${wilted > 1 ? "s" : ""} could not grow — weeds in the way.`);
  // New weeds.
  let weeds = 0;
  for (const plot of state.beds) {
    if (!plot.weed && chance(state.rng, WEED_CHANCE)) {
      plot.weed = true;
      weeds += 1;
    }
  }
  if (weeds > 0) notes.push(`${weeds} weed${weeds > 1 ? "s" : ""} sprouted in the dark.`);
  // A crow may land on a ripe crop; Kiko sometimes gets there first.
  state.crow = null;
  const ripe = state.beds.map((p, i) => (p.crop && stageOf(p) === 3 ? i : -1)).filter((i) => i >= 0);
  if (ripe.length > 0 && chance(state.rng, CROW_CHANCE)) {
    const target = pick(state.rng, ripe);
    if (chance(state.rng, 0.5)) {
      notes.push("A crow circled the ripe beds — Kiko chased it off before it landed.");
      state.kiko.mood = "proud";
    } else {
      state.crow = { plot: target };
      notes.push(`A crow has landed on bed ${target + 1}! Click it — or let Kiko pounce.`);
    }
  }
  return notes;
}

export function sleep(state) {
  if (state.over) return false;
  const notes = overnight(state);
  state.day += 1;
  state.weather = state.weatherTomorrow;
  state.weatherTomorrow = rollWeather(state);
  state.poured = null;
  state.picked = null;
  if (state.day > STORY.totalDays) {
    state.over = true;
    state.won = state.coins >= STORY.goalCoins;
    state.night = {
      title: state.won ? "The Winter Festival!" : "The Winter Festival...",
      notes: [
        ...(state.won
          ? [`${state.coins} coins — the stall is full, the lanterns are lit, and Bibi Rumi is already bragging about Sari's pumpkins.`]
          : [`${state.coins} coins of ${STORY.goalCoins} — the festival came anyway, and the garden will be ready next year.`]),
      ],
    };
    return true;
  }
  const season = seasonOf(state.day);
  const seasonNote = seasonDay(state) === 1 ? ` ${season.name} begins.` : "";
  state.night = {
    title: `Night ${state.day - 1} — ${season.name}, day ${seasonDay(state)}`,
    notes: [...notes, `Tomorrow: ${WEATHER[state.weatherTomorrow].name.toLowerCase()}.${seasonNote}`],
  };
  state.log.push(`Day ${state.day} — ${season.name}. ${WEATHER[state.weather].name}.`);
  return true;
}

export function dismissNight(state) {
  state.night = null;
}

export function tickAnimations(state, dt) {
  if (state.poured) {
    state.poured.t += dt;
    if (state.poured.t > 0.9) state.poured = null;
  }
  if (state.picked) {
    state.picked.t += dt;
    if (state.picked.t > 0.8) state.picked = null;
  }
}
