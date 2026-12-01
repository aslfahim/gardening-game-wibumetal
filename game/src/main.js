// BLOOM BAZAAR — entry point: canvas setup, input, game loop.
// Keyboard + mouse. Clicks are resolved against render.layout() so the picture
// and the hitboxes can never drift apart.

import { newGame, plant, waterBed, harvestBed, sellAll, fillOrder, buySeed, buyUpgrade, refill, endDay, nextDay, setMsg } from './state.js';
import { CROP_ORDER } from './config.js';
import { draw, layout, W, H } from './render.js';
import { sfx, ensureAudio, toggleMute, isMuted } from './audio.js';
import { stageGame } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
let g = params.has('shot') ? stageGame(params) : newGame(20261201);

const mouse = { x: 0, y: 0, inside: false };

function inRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

function playSfx(kind) {
  if (kind && sfx[kind]) sfx[kind]();
}

function restart() {
  g = newGame(20261201);
  g.screen = 'play';
  setMsg(g, 'Fresh year, fresh soil. Plant something!');
}

function handleClick(x, y) {
  ensureAudio();
  const L = layout(g);
  if (g.screen === 'title') {
    if (inRect(x, y, L.titleStart)) { g.screen = 'play'; sfx.day(); }
    return;
  }
  if (g.screen === 'dayend' || g.screen === 'seasonend') {
    if (inRect(x, y, L.nextBtn)) { nextDay(g); sfx.click(); }
    return;
  }
  if (g.screen === 'yearend') {
    if (inRect(x, y, L.restartBtn)) { restart(); sfx.day(); }
    return;
  }
  if (g.screen === 'paused') return;
  if (g.screen !== 'play') return;

  // tools
  for (const b of L.toolBtns) {
    if (inRect(x, y, b)) { g.tool = b.id; sfx.click(); return; }
  }
  // seed rows: click body selects, click + buys
  for (const row of L.seedRows) {
    if (inRect(x, y, row)) {
      const plus = { x: row.x + row.w - 27, y: row.y + 7, w: 22, h: 22 };
      if (inRect(x, y, plus)) { playSfx(buySeed(g, row.crop)); return; }
      g.selSeed = row.crop;
      g.tool = 'seed';
      sfx.click();
      return;
    }
  }
  // beds
  for (let i = 0; i < L.beds.length; i++) {
    if (inRect(x, y, L.beds[i])) {
      if (g.tool === 'seed') playSfx(plant(g, i));
      else if (g.tool === 'water') playSfx(waterBed(g, i));
      else playSfx(harvestBed(g, i));
      return;
    }
  }
  // harvest: sell
  if (inRect(x, y, L.sellBtn)) { playSfx(sellAll(g)); return; }
  // orders
  for (const card of L.orderCards) {
    if (inRect(x, y, card)) { playSfx(fillOrder(g, card.order.id)); return; }
  }
  // upgrades
  for (const b of L.upgradeBtns) {
    if (inRect(x, y, b)) { playSfx(buyUpgrade(g, b.id)); return; }
  }
  // well + end day
  if (inRect(x, y, L.wellBtn)) { playSfx(refill(g)); return; }
  if (inRect(x, y, L.endDayBtn)) {
    const kind = endDay(g);
    if (kind === 'season') sfx.season(); else sfx.day();
    return;
  }
}

canvas.addEventListener('click', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * W;
  const y = ((e.clientY - r.top) / r.height) * H;
  handleClick(x, y);
});
canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouse.x = ((e.clientX - r.left) / r.width) * W;
  mouse.y = ((e.clientY - r.top) / r.height) * H;
  mouse.inside = true;
});
canvas.addEventListener('mouseleave', () => { mouse.inside = false; });

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  ensureAudio();
  const k = e.key.toLowerCase();
  if (k === 'm') { const m = toggleMute(); setMsg(g, m ? 'Sound off.' : 'Sound on.'); return; }
  if (g.screen === 'title' && (k === 'enter' || k === ' ')) { g.screen = 'play'; sfx.day(); return; }
  if (k === 'p' || k === 'escape') {
    if (g.screen === 'play') { g.screen = 'paused'; sfx.click(); }
    else if (g.screen === 'paused') { g.screen = 'play'; sfx.click(); }
    return;
  }
  if (k === 'r') {
    if (g.screen !== 'title') { restart(); sfx.day(); }
    return;
  }
  if (g.screen !== 'play') {
    if ((g.screen === 'dayend' || g.screen === 'seasonend') && (k === 'enter' || k === ' ')) { nextDay(g); sfx.click(); }
    return;
  }
  if (k >= '1' && k <= '5') { g.selSeed = CROP_ORDER[Number(k) - 1]; g.tool = 'seed'; sfx.click(); }
  else if (k === 'w') { g.tool = 'water'; sfx.click(); }
  else if (k === 'h') { g.tool = 'harvest'; sfx.click(); }
  else if (k === 'f') { playSfx(refill(g)); }
  else if (k === ' ') { e.preventDefault(); const kind = endDay(g); if (kind === 'season') sfx.season(); else sfx.day(); }
});

function frame(now) {
  draw(g, ctx, mouse, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
