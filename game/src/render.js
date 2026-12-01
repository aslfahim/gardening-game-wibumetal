// BLOOM BAZAAR — all canvas drawing. Original art, drawn with canvas paths only.
// Layout is computed once here (layout()) and shared with input handling so clicks
// always land where the picture says they land.

import { CROPS, CROP_ORDER, SEASONS, MAX_BEDS } from './config.js';
import { seasonOf, stageOf, isMature } from './state.js';

export const W = 1280, H = 800;

// ---------- geometry ----------
export function layout(g) {
  const beds = [];
  const cols = 3, bw = 205, bh = 158, gx = 284, gy = 132, gapX = 16, gapY = 14;
  for (let i = 0; i < g.beds.length; i++) {
    const c = i % cols, r = Math.floor(i / cols);
    beds.push({ x: gx + c * (bw + gapX), y: gy + r * (bh + gapY), w: bw, h: bh });
  }
  const seedRows = CROP_ORDER.map((c, i) => ({ crop: c, x: 14, y: 252 + i * 40, w: 238, h: 36 }));
  const harvestRows = CROP_ORDER.map((c, i) => ({ crop: c, x: 14, y: 472 + i * 34, w: 238, h: 30 }));
  const toolBtns = [
    { id: 'seed', label: 'Seeds', x: 14, y: 128, w: 76, h: 44 },
    { id: 'water', label: 'Water', x: 94, y: 128, w: 76, h: 44 },
    { id: 'harvest', label: 'Harvest', x: 174, y: 128, w: 78, h: 44 },
  ];
  return {
    beds,
    seedRows,
    harvestRows,
    toolBtns,
    sellBtn: { x: 14, y: 652, w: 238, h: 44 },
    orderCards: g.orders.map((o, i) => ({ order: o, x: 960, y: 128 + i * 100, w: 306, h: 92 })),
    upgradeBtns: [
      { id: 'bigcan', x: 960, y: 448, w: 306, h: 48 },
      { id: 'extbed', x: 960, y: 504, w: 306, h: 48 },
    ],
    wellBtn: { x: 960, y: 566, w: 306, h: 44 },
    endDayBtn: { x: 960, y: 624, w: 306, h: 56 },
    nextBtn: { x: 520, y: 600, w: 240, h: 52 },
    restartBtn: { x: 520, y: 600, w: 240, h: 52 },
    titleStart: { x: 440, y: 560, w: 400, h: 64 },
    calCells: [0, 1, 2, 3, 4, 5, 6].map((i) => ({ day: i + 1, x: 284 + i * 96, y: 78, w: 88, h: 34 })),
  };
}

// ---------- small drawing helpers ----------
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align, weight) {
  ctx.fillStyle = color || '#3a2a1a';
  ctx.font = (weight || 'bold') + ' ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function leaf(ctx, x, y, len, ang, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Crop sprite at growth stage 0..3, centred at (x, y), size s (~plant height).
export function drawCrop(ctx, cropId, stage, x, y, s) {
  const c = CROPS[cropId];
  const ground = y + s * 0.42;
  ctx.strokeStyle = '#4c7a3d';
  ctx.lineWidth = Math.max(2, s * 0.05);
  if (stage === 0) {
    leaf(ctx, x - s * 0.08, ground, s * 0.28, -0.5, c.leaf);
    leaf(ctx, x + s * 0.08, ground, s * 0.28, 0.5, c.leaf);
    return;
  }
  // stem
  ctx.beginPath();
  ctx.moveTo(x, ground);
  ctx.quadraticCurveTo(x + s * 0.05, ground - s * 0.3, x, ground - s * (0.35 + stage * 0.12));
  ctx.stroke();
  const top = ground - s * (0.35 + stage * 0.12);
  const n = 2 + stage;
  for (let i = 0; i < n; i++) {
    const ang = -Math.PI / 2 + (i - (n - 1) / 2) * 0.7;
    leaf(ctx, x, top + s * 0.1, s * (0.3 + stage * 0.12), ang, c.leaf);
  }
  if (stage === 2) {
    ctx.fillStyle = '#fff7d6';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(x + (i - 1) * s * 0.22, top - s * 0.05, s * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage === 3) {
    const spots = [[-0.24, 0.05], [0.2, -0.02], [0.02, 0.14], [-0.05, -0.14]];
    for (const [dx, dy] of spots) {
      ctx.fillStyle = c.fruit;
      ctx.beginPath();
      ctx.arc(x + dx * s, top + dy * s + s * 0.12, s * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(x + dx * s - s * 0.04, top + dy * s + s * 0.08, s * 0.04, 0, Math.PI * 2);
      ctx.fill();
    }
    if (cropId === 'sunflower') {
      ctx.fillStyle = '#ffd23e';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * s * 0.2, top - s * 0.1 + Math.sin(a) * s * 0.2, s * 0.09, s * 0.05, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#7a4a21';
      ctx.beginPath(); ctx.arc(x, top - s * 0.1, s * 0.14, 0, Math.PI * 2); ctx.fill();
    }
    // ripe sparkle
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + s * 0.3, top - s * 0.28, 3, 3);
    ctx.fillRect(x - s * 0.34, top - s * 0.1, 3, 3);
  }
}

function drawCan(ctx, x, y, s, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt || 0);
  ctx.fillStyle = '#3f8fbf';
  ctx.beginPath(); // body
  ctx.moveTo(-s * 0.5, -s * 0.1);
  ctx.lineTo(s * 0.4, -s * 0.1);
  ctx.lineTo(s * 0.3, s * 0.45);
  ctx.lineTo(-s * 0.4, s * 0.45);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2f6f96';
  ctx.fillRect(-s * 0.5, -s * 0.22, s * 0.9, s * 0.14); // rim
  ctx.strokeStyle = '#2f6f96'; ctx.lineWidth = s * 0.08;
  ctx.beginPath(); ctx.moveTo(s * 0.4, s * 0.05); ctx.lineTo(s * 0.85, -s * 0.25); ctx.stroke(); // spout
  ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.05); ctx.quadraticCurveTo(-s * 0.85, -s * 0.1, -s * 0.75, s * 0.3); ctx.stroke(); // handle
  ctx.fillStyle = '#9fd4ef';
  ctx.beginPath(); ctx.arc(s * 0.85, -s * 0.25, s * 0.07, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawCoin(ctx, x, y, r) {
  ctx.fillStyle = '#f2c230';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r - 2, 0, Math.PI * 2); ctx.stroke();
  text(ctx, '¢', x, y + 1, Math.round(r * 1.1), '#8a6408', 'center');
}

// ---------- main draw ----------
export function draw(g, ctx, mouse, now) {
  const L = layout(g);
  const season = seasonOf(g);
  // background
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(0, 116, W, H - 116);

  drawHud(g, ctx, season);
  drawCalendar(g, ctx, L, season);
  drawLeftPanel(g, ctx, L);
  drawGarden(g, ctx, L, now);
  drawRightPanel(g, ctx, L);
  drawMessageBar(g, ctx);

  if (g.screen === 'title') drawTitle(g, ctx, L);
  else if (g.screen === 'paused') drawPause(ctx);
  else if (g.screen === 'dayend') drawDayEnd(g, ctx, L, false);
  else if (g.screen === 'seasonend') drawDayEnd(g, ctx, L, true);
  else if (g.screen === 'yearend') drawYearEnd(g, ctx, L);

  // watering can follows the mouse while playing
  if (g.screen === 'play' && g.tool === 'water' && mouse.inside) {
    drawCan(ctx, mouse.x, mouse.y - 14, 34, -0.15);
    text(ctx, 'Watering can in hand', mouse.x + 26, mouse.y - 34, 13, '#2f6f96', 'left');
  }
  if (g.msgT > 0) g.msgT -= 1;
}

function drawHud(g, ctx, season) {
  // market awning stripes
  const stripeW = 64;
  for (let x = 0; x < W; x += stripeW) {
    ctx.fillStyle = (x / stripeW) % 2 === 0 ? '#d94545' : '#fdf3da';
    ctx.fillRect(x, 0, stripeW, 64);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, 60, W, 4);
  // cream panel behind the HUD text so it reads over the red awning stripes
  ctx.fillStyle = 'rgba(253,243,218,0.94)';
  rr(ctx, 8, 6, 1264, 52, 10); ctx.fill();
  text(ctx, 'BLOOM BAZAAR', 18, 26, 30, '#5b1f1f', 'left', '900');
  text(ctx, 'grow to order · sell at the stall', 18, 50, 13, '#7a3a3a', 'left');
  // coins
  drawCoin(ctx, 560, 32, 16);
  text(ctx, String(g.coins), 582, 33, 26, '#5b1f1f', 'left', '900');
  text(ctx, 'coins', 582, 52, 11, '#7a3a3a', 'left');
  // water gauge
  text(ctx, 'WATER', 680, 20, 12, '#5b1f1f', 'left', '900');
  ctx.fillStyle = '#fff';
  rr(ctx, 680, 28, 150, 18, 9); ctx.fill();
  ctx.fillStyle = '#3f8fbf';
  const wf = g.water / g.canMax;
  if (wf > 0) { rr(ctx, 680, 28, 150 * wf, 18, 9); ctx.fill(); }
  ctx.strokeStyle = '#5b1f1f'; ctx.lineWidth = 2;
  rr(ctx, 680, 28, 150, 18, 9); ctx.stroke();
  text(ctx, g.water + ' / ' + g.canMax, 838, 37, 15, '#5b1f1f', 'left');
  drawCan(ctx, 902, 40, 26, -0.1);
  // day + season
  text(ctx, 'Day ' + g.day + ' of 28', 980, 26, 22, '#5b1f1f', 'left', '900');
  text(ctx, season.name + ' · Day ' + g.dayInSeason + ' of 7', 980, 50, 13, '#7a3a3a', 'left');
}

function drawCalendar(g, ctx, L, season) {
  text(ctx, season.name.toUpperCase() + ' CALENDAR', 284, 70, 12, '#8a6d3b', 'left', '900');
  for (const cell of L.calCells) {
    const isToday = cell.day === g.dayInSeason;
    const isPast = cell.day < g.dayInSeason;
    ctx.fillStyle = isToday ? season.accent : '#fffdf4';
    rr(ctx, cell.x, cell.y, cell.w, cell.h, 8); ctx.fill();
    ctx.strokeStyle = isToday ? '#5b1f1f' : '#d8c49a';
    ctx.lineWidth = isToday ? 3 : 1.5;
    rr(ctx, cell.x, cell.y, cell.w, cell.h, 8); ctx.stroke();
    text(ctx, 'Day ' + cell.day, cell.x + cell.w / 2, cell.y + cell.h / 2, 14, isToday ? '#fff' : (isPast ? '#b09a6a' : '#3a2a1a'), 'center');
    if (isPast) { ctx.strokeStyle = '#8a9a5b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cell.x + cell.w - 20, cell.y + 8); ctx.lineTo(cell.x + cell.w - 12, cell.y + 16); ctx.lineTo(cell.x + cell.w - 26, cell.y + 26); ctx.stroke(); }
  }
  text(ctx, 'Season ' + (g.seasonIdx + 1) + ' / 4', 968, 96, 13, '#8a6d3b', 'left');
}

function drawLeftPanel(g, ctx, L) {
  // tools
  text(ctx, 'TOOLS  (1/2/3)', 14, 122, 12, '#8a6d3b', 'left', '900');
  for (const b of L.toolBtns) {
    const active = g.tool === b.id;
    ctx.fillStyle = active ? '#d94545' : '#fffdf4';
    rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
    ctx.strokeStyle = active ? '#5b1f1f' : '#d8c49a'; ctx.lineWidth = active ? 3 : 1.5;
    rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.stroke();
    if (b.id === 'water') drawCan(ctx, b.x + 15, b.y + 26, 16, 0);
    else if (b.id === 'seed') { ctx.fillStyle = '#69b34c'; ctx.beginPath(); ctx.arc(b.x + 16, b.y + 24, 7, 0, Math.PI * 2); ctx.fill(); }
    else { ctx.fillStyle = '#e8a13c'; ctx.beginPath(); ctx.arc(b.x + 16, b.y + 24, 7, 0, Math.PI * 2); ctx.fill(); }
    text(ctx, b.label, b.x + 34, b.y + 24, 13, active ? '#fff' : '#3a2a1a', 'left');
  }
  // seeds
  text(ctx, 'SEED INVENTORY — click to pick', 14, 196, 12, '#8a6d3b', 'left', '900');
  for (const row of L.seedRows) {
    const c = CROPS[row.crop];
    const sel = g.tool === 'seed' && g.selSeed === row.crop;
    ctx.fillStyle = sel ? '#ffe9a8' : '#fffdf4';
    rr(ctx, row.x, row.y, row.w, row.h, 8); ctx.fill();
    ctx.strokeStyle = sel ? '#d94545' : '#e0d0a8'; ctx.lineWidth = sel ? 2.5 : 1;
    rr(ctx, row.x, row.y, row.w, row.h, 8); ctx.stroke();
    drawCrop(ctx, row.crop, 3, row.x + 22, row.y + 12, 22);
    text(ctx, c.name + '  ×' + g.seeds[row.crop], row.x + 44, row.y + 19, 14, '#3a2a1a', 'left');
    text(ctx, 'buy ' + c.seed + '¢', row.x + row.w - 52, row.y + 19, 12, '#2f6f96', 'left');
    ctx.fillStyle = '#2f6f96';
    ctx.beginPath(); ctx.arc(row.x + row.w - 16, row.y + 18, 11, 0, Math.PI * 2); ctx.fill();
    text(ctx, '+', row.x + row.w - 16, row.y + 19, 16, '#fff', 'center');
  }
  text(ctx, 'Needs ' + CROPS[g.selSeed].need + ' watering' + (CROPS[g.selSeed].need > 1 ? 's' : '') + ' · sells ' + CROPS[g.selSeed].sell + '¢', 14, 232, 12, '#8a6d3b', 'left');
  // harvest
  text(ctx, 'HARVEST BASKET', 14, 456, 12, '#8a6d3b', 'left', '900');
  for (const row of L.harvestRows) {
    const c = CROPS[row.crop];
    ctx.fillStyle = '#fffdf4';
    rr(ctx, row.x, row.y, row.w, row.h, 7); ctx.fill();
    ctx.strokeStyle = '#e0d0a8'; ctx.lineWidth = 1;
    rr(ctx, row.x, row.y, row.w, row.h, 7); ctx.stroke();
    drawCrop(ctx, row.crop, 3, row.x + 20, row.y + 10, 18);
    text(ctx, c.name + '  ×' + g.harvest[row.crop], row.x + 40, row.y + 16, 13, '#3a2a1a', 'left');
    text(ctx, c.sell + '¢ each', row.x + row.w - 70, row.y + 16, 12, '#8a6d3b', 'left');
  }
  const b = L.sellBtn;
  const total = CROP_ORDER.reduce((n, c) => n + g.harvest[c], 0);
  ctx.fillStyle = total > 0 ? '#4e9a51' : '#b9ac8f';
  rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
  text(ctx, total > 0 ? 'SELL ALL HARVEST  (' + total + ')' : 'SELL ALL HARVEST', b.x + b.w / 2, b.y + 23, 16, '#fff', 'center');
  text(ctx, 'Space = End Day   ·   P = Pause   ·   R = Restart', 14, 730, 12, '#8a6d3b', 'left');
}

function drawGarden(g, ctx, L, now) {
  text(ctx, 'YOUR STALL GARDEN — ' + (g.tool === 'seed' ? 'planting ' + CROPS[g.selSeed].name : g.tool === 'water' ? 'watering can in hand' : 'harvest hands ready'), 284, 124, 13, '#5b4a2a', 'left', '900');
  for (let i = 0; i < g.beds.length; i++) {
    const bed = g.beds[i];
    const r = L.beds[i];
    // soil
    ctx.fillStyle = bed.moist ? '#6b4a2f' : '#8a6238';
    rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.fill();
    ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 2;
    rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    for (let f = 1; f < 4; f++) {
      ctx.beginPath(); ctx.moveTo(r.x + 12, r.y + (r.h / 4) * f); ctx.lineTo(r.x + r.w - 12, r.y + (r.h / 4) * f); ctx.stroke();
    }
    if (bed.weed) {
      ctx.fillStyle = '#2e5d23';
      for (let k = 0; k < 5; k++) {
        const wx = r.x + 40 + k * 32;
        ctx.beginPath(); ctx.moveTo(wx, r.y + r.h - 30); ctx.lineTo(wx + 8, r.y + r.h - 78); ctx.lineTo(wx + 16, r.y + r.h - 30); ctx.closePath(); ctx.fill();
      }
      text(ctx, 'WEED! click with Harvest to pull', r.x + r.w / 2, r.y + 22, 13, '#ffe9a8', 'center');
      continue;
    }
    if (!bed.crop) {
      text(ctx, 'empty bed', r.x + r.w / 2, r.y + r.h / 2 - 8, 14, 'rgba(255,255,255,0.65)', 'center');
      text(ctx, g.tool === 'seed' ? 'click to plant ' + CROPS[g.selSeed].name : 'pick Seeds to plant', r.x + r.w / 2, r.y + r.h / 2 + 14, 12, 'rgba(255,255,255,0.5)', 'center');
      continue;
    }
    const st = stageOf(bed);
    drawCrop(ctx, bed.crop, st, r.x + r.w / 2, r.y + r.h / 2 + 6, 84);
    text(ctx, CROPS[bed.crop].name, r.x + r.w / 2, r.y + 20, 14, '#fff', 'center');
    // growth pips
    const need = CROPS[bed.crop].need;
    for (let p = 0; p < need; p++) {
      ctx.fillStyle = p < bed.growth ? '#ffd23e' : 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.arc(r.x + r.w / 2 - ((need - 1) * 11) + p * 22, r.y + r.h - 16, 6, 0, Math.PI * 2); ctx.fill();
    }
    if (isMature(bed)) {
      const pulse = 0.6 + 0.4 * Math.sin(now / 300);
      ctx.fillStyle = 'rgba(255,210,62,' + pulse.toFixed(2) + ')';
      rr(ctx, r.x + r.w / 2 - 75, r.y + r.h - 46, 150, 24, 12); ctx.fill();
      text(ctx, 'READY — harvest!', r.x + r.w / 2, r.y + r.h - 34, 12, '#5b3a1e', 'center');
    } else if (bed.moist) {
      text(ctx, 'moist soil', r.x + r.w - 10, r.y + 20, 11, '#9fd4ef', 'right');
    }
  }
}

function drawRightPanel(g, ctx, L) {
  text(ctx, 'CUSTOMER ORDERS — fill for bonus coins', 960, 122, 12, '#8a6d3b', 'left', '900');
  for (const card of L.orderCards) {
    const o = card.order;
    const can = g.harvest[o.crop] >= o.qty;
    ctx.fillStyle = can ? '#e8f5d8' : '#fffdf4';
    rr(ctx, card.x, card.y, card.w, card.h, 10); ctx.fill();
    ctx.strokeStyle = can ? '#4e9a51' : '#e0d0a8'; ctx.lineWidth = can ? 2.5 : 1.5;
    rr(ctx, card.x, card.y, card.w, card.h, 10); ctx.stroke();
    drawCrop(ctx, o.crop, 3, card.x + 34, card.y + 34, 44);
    text(ctx, o.qty + ' × ' + CROPS[o.crop].name, card.x + 64, card.y + 26, 16, '#3a2a1a', 'left');
    text(ctx, '+' + o.reward + '¢  (incl. ' + o.bonus + '¢ bonus)', card.x + 64, card.y + 48, 13, '#4e7a3a', 'left');
    const urg = o.daysLeft <= 1;
    text(ctx, o.daysLeft + ' day' + (o.daysLeft > 1 ? 's' : '') + ' left', card.x + 64, card.y + 70, 13, urg ? '#d94545' : '#8a6d3b', 'left');
    text(ctx, can ? 'CLICK TO FILL ✓' : 'need ' + (o.qty - g.harvest[o.crop]) + ' more', card.x + card.w - 14, card.y + 26, 12, can ? '#4e9a51' : '#b09a6a', 'right', '900');
  }
  text(ctx, 'STALL UPGRADES', 960, 442, 12, '#8a6d3b', 'left', '900');
  const ups = [
    { id: 'bigcan', name: 'Big Watering Can', cost: 25, owned: g.upgrades.bigcan, desc: 'holds 10 water' },
    { id: 'extbed', name: 'Extra Bed', cost: 40, owned: g.beds.length >= MAX_BEDS, desc: g.beds.length + ' / ' + MAX_BEDS + ' beds' },
  ];
  L.upgradeBtns.forEach((b, i) => {
    const u = ups[i];
    const afford = g.coins >= u.cost && !u.owned;
    ctx.fillStyle = u.owned ? '#d8e8d0' : (afford ? '#fffdf4' : '#efe8d2');
    rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.strokeStyle = '#d8c49a'; ctx.lineWidth = 1.5;
    rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.stroke();
    text(ctx, u.name + ' — ' + (u.owned ? 'OWNED' : u.cost + '¢'), b.x + 14, b.y + 18, 14, '#3a2a1a', 'left');
    text(ctx, u.desc + (u.owned ? '' : (afford ? ' · click to buy' : ' · need ' + (u.cost - g.coins) + '¢ more')), b.x + 14, b.y + 36, 12, '#8a6d3b', 'left');
  });
  const w = L.wellBtn;
  ctx.fillStyle = '#3f8fbf';
  rr(ctx, w.x, w.y, w.w, w.h, 10); ctx.fill();
  text(ctx, '⛲  WELL — refill can  (F)', w.x + w.w / 2, w.y + 23, 15, '#fff', 'center');
  const e = L.endDayBtn;
  ctx.fillStyle = '#d94545';
  rr(ctx, e.x, e.y, e.w, e.h, 12); ctx.fill();
  ctx.strokeStyle = '#5b1f1f'; ctx.lineWidth = 2;
  rr(ctx, e.x, e.y, e.w, e.h, 12); ctx.stroke();
  text(ctx, 'END DAY  →', e.x + e.w / 2, e.y + 22, 20, '#fff', 'center', '900');
  text(ctx, 'crops grow overnight in moist soil', e.x + e.w / 2, e.y + 44, 12, '#ffe9e9', 'center');
}

function drawMessageBar(g, ctx) {
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(0, 748, W, 52);
  text(ctx, '📣 ' + g.msg, 16, 774, 15, '#fdf3da', 'left');
  text(ctx, 'Keys: 1–5 seeds · W water · H harvest · F well · Space end day · P pause · M mute', 16, 792, 11, '#c9b48a', 'left');
}

function drawTitle(g, ctx, L) {
  ctx.fillStyle = 'rgba(40,26,12,0.82)';
  ctx.fillRect(0, 0, W, H);
  // awning
  for (let x = 0; x < W; x += 64) {
    ctx.fillStyle = (x / 64) % 2 === 0 ? '#d94545' : '#fdf3da';
    ctx.fillRect(x, 0, 64, 46);
  }
  text(ctx, 'BLOOM BAZAAR', W / 2, 170, 72, '#ffd23e', 'center', '900');
  text(ctx, 'a market-stall garden game', W / 2, 225, 24, '#fdf3da', 'center');
  text(ctx, 'Plant seeds · water them ripe · harvest to the basket', W / 2, 300, 19, '#e8d9b0', 'center');
  text(ctx, 'Fill customer orders before their deadline for bonus coins', W / 2, 330, 19, '#e8d9b0', 'center');
  text(ctx, 'Spend coins on a bigger can and extra beds — finish the year rich!', W / 2, 360, 19, '#e8d9b0', 'center');
  // decorative crop row
  const demo = ['lettuce', 'carrot', 'sunflower', 'tomato', 'pumpkin'];
  demo.forEach((c, i) => drawCrop(ctx, c, 3, 380 + i * 130, 430, 64));
  text(ctx, 'Mouse to plant, water & harvest  ·  Keys 1–5 / W / H / F / Space / P', W / 2, 520, 16, '#c9b48a', 'center');
  const b = L.titleStart;
  ctx.fillStyle = '#4e9a51';
  rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.stroke();
  text(ctx, '▶  OPEN THE STALL', b.x + b.w / 2, b.y + 33, 24, '#fff', 'center', '900');
  text(ctx, 'click or press Enter', W / 2, 660, 14, '#c9b48a', 'center');
}

function drawPause(ctx) {
  ctx.fillStyle = 'rgba(40,26,12,0.6)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, 'PAUSED', W / 2, 360, 56, '#fdf3da', 'center', '900');
  text(ctx, 'P to resume · R to restart the year', W / 2, 420, 18, '#e8d9b0', 'center');
}

function totalsTable(ctx, rows, y0) {
  let y = y0;
  for (const [label, value] of rows) {
    text(ctx, label, 460, y, 19, '#3a2a1a', 'left');
    text(ctx, String(value), 820, y, 19, '#3a2a1a', 'right', '900');
    y += 34;
  }
  return y;
}

function drawDayEnd(g, ctx, L, isSeason) {
  ctx.fillStyle = 'rgba(40,26,12,0.6)';
  ctx.fillRect(0, 0, W, H);
  const s = isSeason ? g.lastSeasonSummary : g.lastDaySummary;
  ctx.fillStyle = '#fdf3da';
  rr(ctx, 360, 110, 560, 520, 18); ctx.fill();
  ctx.strokeStyle = '#d94545'; ctx.lineWidth = 4;
  rr(ctx, 360, 110, 560, 520, 18); ctx.stroke();
  if (isSeason) {
    text(ctx, s.season.toUpperCase() + ' SEASON OVER', 640, 160, 30, '#5b1f1f', 'center', '900');
    text(ctx, 'Season totals', 640, 196, 16, '#8a6d3b', 'center');
    totalsTable(ctx, [
      ['Crops harvested', s.harvested],
      ['Orders filled', s.orders],
      ['Coins earned', s.earned + '¢'],
      ['Stall coins now', g.coins + '¢'],
      ['Next season', SEASONS[g.seasonIdx].name],
    ], 240);
  } else {
    text(ctx, 'DAY ' + s.day + ' DONE — ' + s.season, 640, 160, 30, '#5b1f1f', 'center', '900');
    text(ctx, 'Day totals', 640, 196, 16, '#8a6d3b', 'center');
    totalsTable(ctx, [
      ['Seeds planted', s.planted],
      ['Beds watered', s.watered],
      ['Crops harvested', s.harvested],
      ['Crops sold', s.sold],
      ['Orders filled', s.orders],
      ['Coins earned', s.earned + '¢'],
      ['Stall coins now', g.coins + '¢'],
    ], 240);
  }
  text(ctx, 'Moist soil grew your crops overnight. New orders are in!', 640, 520, 15, '#8a6d3b', 'center');
  const b = L.nextBtn;
  ctx.fillStyle = '#4e9a51';
  rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
  text(ctx, isSeason ? 'START ' + SEASONS[g.seasonIdx].name.toUpperCase() + '  →' : 'START DAY ' + g.day + '  →', b.x + b.w / 2, b.y + 27, 20, '#fff', 'center', '900');
}

function drawYearEnd(g, ctx, L) {
  ctx.fillStyle = 'rgba(40,26,12,0.75)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fdf3da';
  rr(ctx, 360, 110, 560, 520, 18); ctx.fill();
  ctx.strokeStyle = '#d94545'; ctx.lineWidth = 4;
  rr(ctx, 360, 110, 560, 520, 18); ctx.stroke();
  text(ctx, 'YEAR COMPLETE!', 640, 160, 34, '#5b1f1f', 'center', '900');
  text(ctx, 'Four seasons at Bloom Bazaar', 640, 196, 16, '#8a6d3b', 'center');
  totalsTable(ctx, [
    ['Crops harvested', g.yearTotals.harvested],
    ['Crops sold', g.yearTotals.sold],
    ['Orders filled', g.yearTotals.orders],
    ['Coins earned all year', g.yearTotals.earned + '¢'],
    ['Final stall coins', g.coins + '¢'],
  ], 240);
  const rank = g.coins >= 300 ? 'MASTER GROWER 🏆' : g.coins >= 150 ? 'FINE STALLKEEPER 🌻' : g.coins >= 60 ? 'HARDWORKING GARDENER 🌱' : 'SPROUTING STALLKEEPER 🌿';
  text(ctx, rank, 640, 470, 22, '#4e7a3a', 'center', '900');
  text(ctx, 'Press R or click below to play again', 640, 520, 15, '#8a6d3b', 'center');
  const b = L.restartBtn;
  ctx.fillStyle = '#d94545';
  rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
  text(ctx, '↻  PLAY AGAIN', b.x + b.w / 2, b.y + 27, 20, '#fff', 'center', '900');
}
