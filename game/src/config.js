// BLOOM BAZAAR — market-stall garden.
// Crop catalogue, seasons, orders and stall upgrades. Pure data, no DOM.

export const CROPS = {
  lettuce:   { name: 'Lettuce',   leaf: '#69b34c', fruit: '#a9d96b', need: 1, sell: 5,  seed: 2, blurb: 'Quick leaf, ready in a day' },
  carrot:    { name: 'Carrot',    leaf: '#4e9a51', fruit: '#ff8c2e', need: 2, sell: 8,  seed: 3, blurb: 'Sweet roots, two waterings' },
  sunflower: { name: 'Sunflower', leaf: '#5da24a', fruit: '#ffd23e', need: 2, sell: 10, seed: 4, blurb: 'Tall gold, market favourite' },
  tomato:    { name: 'Tomato',    leaf: '#3f8f3a', fruit: '#ff4d3d', need: 3, sell: 12, seed: 5, blurb: 'Three waterings, big payout' },
  pumpkin:   { name: 'Pumpkin',   leaf: '#4c7a3d', fruit: '#ff7f1a', need: 4, sell: 20, seed: 8, blurb: 'Slow giant, worth the wait' },
};
export const CROP_ORDER = ['lettuce', 'carrot', 'sunflower', 'tomato', 'pumpkin'];

export const SEASONS = [
  { name: 'Spring', sky: '#bfe8c9', accent: '#e87a90', days: 7 },
  { name: 'Summer', sky: '#ffe9a8', accent: '#e8a13c', days: 7 },
  { name: 'Autumn', sky: '#f6cf9e', accent: '#c96a2e', days: 7 },
  { name: 'Winter', sky: '#cfe4f2', accent: '#5b8fc9', days: 7 },
];

export const START_COINS = 30;
export const START_WATER = 6;
export const START_CAN = 6;
export const BIG_CAN = 10;
export const BIG_CAN_COST = 25;
export const EXTRA_BED_COST = 40;
export const MAX_BEDS = 8;
export const START_BEDS = 6;

export const UPGRADES = [
  { id: 'bigcan', name: 'Big Watering Can', cost: BIG_CAN_COST, desc: 'Can holds 10 water instead of 6' },
  { id: 'extbed', name: 'Extra Bed', cost: EXTRA_BED_COST, desc: 'Adds a 7th, then 8th garden bed' },
];

export const ORDER_BONUS = [6, 8, 10, 12];
