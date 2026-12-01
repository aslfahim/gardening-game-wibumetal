// BLOOM BAZAAR — game state and rules. No drawing, no DOM here.
// A day is a market day: plant, water, harvest, fill customer orders, then End Day.
// Crops grow when watered (+1 growth per watering) and again overnight if the soil
// is still moist, so water and soil carry between days. Orders pay a bonus over the
// plain sell price; a season is 7 days and the year is 4 seasons.

import { CROPS, CROP_ORDER, SEASONS, START_COINS, START_WATER, START_CAN, BIG_CAN, BIG_CAN_COST, EXTRA_BED_COST, MAX_BEDS, START_BEDS, ORDER_BONUS } from './config.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newGame(seed) {
  const rnd = mulberry32(seed || 20261201);
  const beds = [];
  for (let i = 0; i < START_BEDS; i++) beds.push({ crop: null, growth: 0, moist: false, weed: false });
  const g = {
    seed: seed || 20261201,
    rnd,
    screen: 'title', // title | play | paused | dayend | seasonend | yearend
    coins: START_COINS,
    water: START_WATER,
    canMax: START_CAN,
    day: 1,            // absolute day 1..28
    seasonIdx: 0,
    dayInSeason: 1,
    beds,
    seeds: { lettuce: 4, carrot: 3, sunflower: 2, tomato: 3, pumpkin: 2 },
    harvest: { lettuce: 0, carrot: 0, sunflower: 0, tomato: 0, pumpkin: 0 },
    orders: [],
    upgrades: { bigcan: false, extbed: 0 },
    tool: 'water',     // seed | water | harvest
    selSeed: 'tomato',
    dayTotals: { planted: 0, watered: 0, harvested: 0, earned: 0, orders: 0, sold: 0 },
    yearTotals: { harvested: 0, earned: 0, orders: 0, sold: 0 },
    seasonTotals: { harvested: 0, earned: 0, orders: 0 },
    msg: 'Welcome to Bloom Bazaar! Pick a seed, plant it, water it.',
    msgT: 0,
    orderSeq: 0,
    lastDaySummary: null,
    lastSeasonSummary: null,
  };
  for (let i = 0; i < 3; i++) g.orders.push(makeOrder(g));
  return g;
}

export function seasonOf(g) { return SEASONS[g.seasonIdx]; }

export function stageOf(bed) {
  if (!bed.crop) return -1;
  const need = CROPS[bed.crop].need;
  if (bed.growth >= need) return 3;
  if (bed.growth <= 0) return 0;
  return Math.min(2, Math.floor((bed.growth / need) * 3));
}

export function isMature(bed) {
  return bed.crop && bed.growth >= CROPS[bed.crop].need;
}

function makeOrder(g) {
  const rnd = g.rnd;
  const crop = CROP_ORDER[Math.floor(rnd() * CROP_ORDER.length)];
  const qty = 2 + Math.floor(rnd() * 3); // 2..4
  const bonus = ORDER_BONUS[Math.floor(rnd() * ORDER_BONUS.length)];
  const daysLeft = 2 + Math.floor(rnd() * 3); // 2..4
  g.orderSeq += 1;
  return { id: g.orderSeq, crop, qty, bonus, daysLeft, reward: qty * CROPS[crop].sell + bonus };
}

export function setMsg(g, text) { g.msg = text; g.msgT = 120; }

function spend(g, n) { if (g.coins < n) return false; g.coins -= n; return true; }

export function buySeed(g, crop) {
  const price = CROPS[crop].seed;
  if (!spend(g, price)) { setMsg(g, 'Not enough coins for ' + CROPS[crop].name + ' seeds.'); return 'error'; }
  g.seeds[crop] += 1;
  setMsg(g, 'Bought 1 ' + CROPS[crop].name + ' seed for ' + price + ' coins.');
  return 'buy';
}

export function plant(g, bedIdx) {
  const bed = g.beds[bedIdx];
  if (!bed || bed.crop) return 'error';
  if (bed.weed) { setMsg(g, 'Clear the weed first!'); return 'error'; }
  const crop = g.selSeed;
  if (g.seeds[crop] <= 0) { setMsg(g, 'No ' + CROPS[crop].name + ' seeds left — buy more in the seed box.'); return 'error'; }
  g.seeds[crop] -= 1;
  bed.crop = crop; bed.growth = 0; bed.moist = false;
  g.dayTotals.planted += 1;
  setMsg(g, 'Planted ' + CROPS[crop].name + '. Water it to grow!');
  return 'plant';
}

export function waterBed(g, bedIdx) {
  const bed = g.beds[bedIdx];
  if (!bed || !bed.crop) { setMsg(g, 'Nothing to water here — plant a seed first.'); return 'error'; }
  if (isMature(bed)) { setMsg(g, CROPS[bed.crop].name + ' is ready — harvest it!'); return 'error'; }
  if (g.water <= 0) { setMsg(g, 'Can is empty! Click the well to refill.'); return 'error'; }
  g.water -= 1;
  bed.moist = true;
  bed.growth += 1;
  g.dayTotals.watered += 1;
  if (isMature(bed)) setMsg(g, CROPS[bed.crop].name + ' is ripe and ready to harvest!');
  else setMsg(g, 'Watered ' + CROPS[bed.crop].name + ' (' + bed.growth + '/' + CROPS[bed.crop].need + ').');
  return 'water';
}

export function harvestBed(g, bedIdx) {
  const bed = g.beds[bedIdx];
  if (!bed) return 'error';
  if (bed.weed) { bed.weed = false; setMsg(g, 'Weed pulled. Bed is clear to plant.'); return 'weed'; }
  if (!bed.crop) { setMsg(g, 'Nothing to harvest here.'); return 'error'; }
  if (!isMature(bed)) { setMsg(g, CROPS[bed.crop].name + ' is not ripe yet (' + bed.growth + '/' + CROPS[bed.crop].need + ').'); return 'error'; }
  g.harvest[bed.crop] += 1;
  g.dayTotals.harvested += 1;
  g.yearTotals.harvested += 1;
  g.seasonTotals.harvested += 1;
  const name = CROPS[bed.crop].name;
  bed.crop = null; bed.growth = 0; bed.moist = false;
  setMsg(g, 'Harvested 1 ' + name + '! Sell it or fill an order.');
  return 'harvest';
}

export function sellAll(g) {
  let n = 0, coins = 0;
  for (const c of CROP_ORDER) { n += g.harvest[c]; coins += g.harvest[c] * CROPS[c].sell; g.harvest[c] = 0; }
  if (n === 0) { setMsg(g, 'Harvest basket is empty — nothing to sell.'); return 'error'; }
  g.coins += coins;
  g.dayTotals.earned += coins;
  g.dayTotals.sold += n;
  g.yearTotals.earned += coins;
  g.yearTotals.sold += n;
  setMsg(g, 'Sold ' + n + ' crops at the stall for ' + coins + ' coins!');
  return 'coin';
}

export function fillOrder(g, orderId) {
  const o = g.orders.find((x) => x.id === orderId);
  if (!o) return 'error';
  if (g.harvest[o.crop] < o.qty) { setMsg(g, 'Need ' + o.qty + ' ' + CROPS[o.crop].name + ' in the basket — you have ' + g.harvest[o.crop] + '.'); return 'error'; }
  g.harvest[o.crop] -= o.qty;
  g.coins += o.reward;
  g.dayTotals.earned += o.reward;
  g.dayTotals.orders += 1;
  g.yearTotals.earned += o.reward;
  g.yearTotals.orders += 1;
  g.seasonTotals.orders += 1;
  g.seasonTotals.earned += o.reward;
  g.orders = g.orders.filter((x) => x.id !== orderId);
  g.orders.push(makeOrder(g));
  setMsg(g, 'Order filled! +' + o.reward + ' coins (includes ' + o.bonus + ' bonus).');
  return 'coin';
}

export function buyUpgrade(g, id) {
  if (id === 'bigcan') {
    if (g.upgrades.bigcan) { setMsg(g, 'Big can already owned.'); return 'error'; }
    if (!spend(g, BIG_CAN_COST)) { setMsg(g, 'Big can costs ' + BIG_CAN_COST + ' coins.'); return 'error'; }
    g.upgrades.bigcan = true; g.canMax = BIG_CAN; g.water = BIG_CAN;
    setMsg(g, 'Big watering can! Now holds ' + BIG_CAN + ' water.');
    return 'buy';
  }
  if (id === 'extbed') {
    if (g.beds.length >= MAX_BEDS) { setMsg(g, 'Stall is full — no more beds fit.'); return 'error'; }
    if (!spend(g, EXTRA_BED_COST)) { setMsg(g, 'An extra bed costs ' + EXTRA_BED_COST + ' coins.'); return 'error'; }
    g.upgrades.extbed += 1;
    g.beds.push({ crop: null, growth: 0, moist: false, weed: false });
    setMsg(g, 'New bed dug! The stall grows.');
    return 'buy';
  }
  return 'error';
}

export function refill(g) {
  if (g.water >= g.canMax) { setMsg(g, 'Can is already full.'); return 'error'; }
  g.water = g.canMax;
  setMsg(g, 'Can refilled at the well.');
  return 'water';
}

export function endDay(g) {
  // Overnight growth: moist soil feeds the crop once more.
  for (const bed of g.beds) {
    if (bed.crop && bed.moist && !isMature(bed)) bed.growth += 1;
    if (bed.crop) bed.moist = false;
    if (!bed.crop && !bed.weed && g.rnd() < 0.14) bed.weed = true;
  }
  // Orders age; expired ones are replaced.
  const next = [];
  for (const o of g.orders) {
    o.daysLeft -= 1;
    if (o.daysLeft <= 0) next.push(makeOrder(g));
    else next.push(o);
  }
  g.orders = next;
  g.water = g.canMax; // fresh can each morning
  g.lastDaySummary = { ...g.dayTotals, day: g.day, season: seasonOf(g).name };
  g.dayTotals = { planted: 0, watered: 0, harvested: 0, earned: 0, orders: 0, sold: 0 };
  g.day += 1;
  g.dayInSeason += 1;
  if (g.dayInSeason > seasonOf(g).days) {
    g.lastSeasonSummary = { ...g.seasonTotals, season: seasonOf(g).name };
    g.seasonTotals = { harvested: 0, earned: 0, orders: 0 };
    g.seasonIdx += 1;
    g.dayInSeason = 1;
    if (g.seasonIdx >= SEASONS.length) { g.screen = 'yearend'; return 'season'; }
    g.screen = 'seasonend';
    return 'season';
  }
  g.screen = 'dayend';
  return 'day';
}

export function nextDay(g) { g.screen = 'play'; }
