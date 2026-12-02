// Sari's Kebun — tuning, crops, seasons and story text.
// One clear job: every number the garden rules use lives here, nowhere else.

export const CANVAS = { width: 1280, height: 720 };

export const STORY = {
  title: "SARI'S KEBUN",
  subtitle: "Grow the garden that feeds the Winter Festival",
  intro: [
    "Sari has inherited her grandmother's wilted kebun on the edge of town.",
    "The Winter Festival opens in 28 days, and Bibi Rumi's market stall",
    "will buy every basket she can fill. Kiko the cat keeps the crows away.",
    "Plant, water, harvest — and earn 500 coins before the snow falls.",
  ],
  goalCoins: 500,
  totalDays: 28,
  daysPerSeason: 7,
};

export const SEASONS = [
  { key: "spring", name: "Spring", color: "#7ec850", sky: "#bfe8ff", ground: "#8fce6e" },
  { key: "summer", name: "Summer", color: "#f2b705", sky: "#ffe9a8", ground: "#a8c95a" },
  { key: "autumn", name: "Autumn", color: "#e07830", sky: "#ffd9a0", ground: "#c98f4e" },
  { key: "winter", name: "Winter", color: "#7fb3e0", sky: "#dfeefc", ground: "#e8eef2" },
];

// Every crop: what it costs, how long it takes, what it sells for, and the
// season it loves. A crop in its loved season grows one day faster and
// sells for half again as much — the real choice is what to plant now
// against what the season rewards.
export const CROPS = [
  {
    key: "carrot", name: "Carrot", seedCost: 2, sellPrice: 6, growDays: 2,
    loves: "spring", leaf: "#3f9e3f", fruit: "#ff8c2e", fruitShape: "root",
    blurb: "Fast and cheap. The safe first planting.",
  },
  {
    key: "tomato", name: "Tomato", seedCost: 4, sellPrice: 10, growDays: 3,
    loves: "summer", leaf: "#2f8f2f", fruit: "#e23b2e", fruitShape: "round",
    blurb: "A steady earner all summer long.",
  },
  {
    key: "strawberry", name: "Strawberry", seedCost: 5, sellPrice: 14, growDays: 3,
    loves: "spring", leaf: "#3a7d2c", fruit: "#ff4d6d", fruitShape: "berry",
    blurb: "Sweet, quick, and loved in spring.",
  },
  {
    key: "corn", name: "Corn", seedCost: 4, sellPrice: 15, growDays: 4,
    loves: "summer", leaf: "#4c8a2f", fruit: "#ffd21f", fruitShape: "ear",
    blurb: "Tall stalks, tall baskets.",
  },
  {
    key: "sunflower", name: "Sunflower", seedCost: 3, sellPrice: 12, growDays: 4,
    loves: "summer", leaf: "#3f7d33", fruit: "#ffb400", fruitShape: "flower",
    blurb: "Turns its face to the sun — and to profit.",
  },
  {
    key: "pumpkin", name: "Pumpkin", seedCost: 6, sellPrice: 22, growDays: 5,
    loves: "autumn", leaf: "#2e7d32", fruit: "#ff7f1f", fruitShape: "pumpkin",
    blurb: "Slow, heavy, and the festival's favourite.",
  },
];

export const CROP_BY_KEY = Object.fromEntries(CROPS.map((c) => [c.key, c]));

export const BEDS = { rows: 6, cols: 4 };
export const CAN_MAX = 12;
export const START_COINS = 30;
export const START_SEEDS = 3;
export const WEED_CHANCE = 0.09;
export const CROW_CHANCE = 0.10;
export const RAIN_CHANCE = 0.18;
export const HEAT_CHANCE = 0.12;

export const WEATHER = {
  sunny: { name: "Sunny", icon: "☀", dry: 0 },
  rain: { name: "Rain", icon: "🌧", dry: -1 },
  heat: { name: "Heatwave", icon: "🔥", dry: 1 },
  cloudy: { name: "Cloudy", icon: "☁", dry: 0 },
};

export const TOOLS = [
  { key: "seeds", name: "Seeds", hotkey: "1", hint: "Click a bed to plant" },
  { key: "can", name: "Watering Can", hotkey: "2", hint: "Click a bed to water" },
  { key: "trowel", name: "Trowel", hotkey: "3", hint: "Click a weed to pull it" },
  { key: "basket", name: "Harvest Basket", hotkey: "4", hint: "Click a ripe crop to pick it" },
];

export const TIPS = [
  "Pumpkins sell for half again as much in Autumn — plant them late Summer.",
  "Watered soil stays moist into the next day. Water twice, skip a day.",
  "Rain waters every bed for free. Heatwaves dry them twice as fast.",
  "Weeds stop a crop growing. Pull them with the trowel.",
  "Kiko chases crows — but a crow left alone eats a ripe crop.",
  "Carrots are the fastest coin: two days from seed to basket.",
];
