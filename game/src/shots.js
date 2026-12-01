// BLOOM BAZAAR — screenshot staging. ?shot=start|play|end (and ?seed=N) puts the
// game into a fixed, photogenic state so the cover shows the full game at its best:
// beds at every growth stage, the watering can in hand, both inventories and the
// season calendar, or the day-end totals board.

import { newGame } from './state.js';

function stageBeds(g) {
  // Bed 0: fresh seedling · bed 1: sprouting · bed 2: growing · bed 3: ripe tomato
  // bed 4: ripe pumpkin · bed 5: mid carrot. Every growth stage on screen at once.
  const plan = [
    ['lettuce', 0], ['carrot', 1], ['sunflower', 2], ['tomato', 3], ['pumpkin', 4], ['carrot', 2],
  ];
  plan.forEach(([crop, growth], i) => {
    const bed = g.beds[i];
    if (!bed) return;
    bed.crop = crop;
    bed.growth = growth;
    bed.moist = growth < 3;
  });
}

export function stageGame(params) {
  const shot = params.get('shot') || 'play';
  const seed = Number(params.get('seed') || 7);
  const g = newGame(seed);
  if (shot === 'start') {
    g.screen = 'title';
    return g;
  }
  if (shot === 'end') {
    stageBeds(g);
    g.screen = 'play';
    // play one full day so the totals board has real numbers to show
    g.beds[3].growth = 3; g.beds[4].growth = 3;
    g.harvest = { lettuce: 2, carrot: 3, sunflower: 1, tomato: 4, pumpkin: 1 };
    g.coins = 87;
    g.water = 4;
    g.day = 4; g.dayInSeason = 4; // day 3 is done; the button starts day 4
    g.dayTotals = { planted: 3, watered: 6, harvested: 5, earned: 64, orders: 2, sold: 4 };
    g.lastDaySummary = { ...g.dayTotals, day: 3, season: 'Spring' };
    g.screen = 'dayend';
    return g;
  }
  // play (default): a busy mid-morning at the stall
  stageBeds(g);
  g.screen = 'play';
  g.tool = 'water';
  g.coins = 47;
  g.water = 4;
  g.day = 3; g.dayInSeason = 3;
  if (seed === 21) { // a later, richer day for the third shot: harvest tool in hand
    g.tool = 'harvest';
    g.coins = 123;
    g.day = 5; g.dayInSeason = 5;
    g.water = 6;
  }
  g.seeds = { lettuce: 3, carrot: 2, sunflower: 4, tomato: 2, pumpkin: 1 };
  g.harvest = { lettuce: 2, carrot: 1, sunflower: 0, tomato: 2, pumpkin: 0 };
  g.orders[0].daysLeft = 1; // one urgent order for drama
  return g;
}
