// BLOOM BAZAAR — synthesized WebAudio sound effects. No audio files, no network.
// Every sound is a short oscillator envelope built at call time.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    } catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, type, vol, slideTo) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol || 0.12, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  plant()   { tone(320, 0.09, 'triangle', 0.14, 520); },
  water()   { tone(900, 0.16, 'sine', 0.10, 420); tone(1200, 0.12, 'sine', 0.05, 700); },
  harvest() { tone(520, 0.08, 'square', 0.09, 780); tone(780, 0.12, 'triangle', 0.10, 1040); },
  coin()    { tone(880, 0.10, 'sine', 0.12); setTimeout(() => tone(1320, 0.14, 'sine', 0.12), 70); },
  buy()     { tone(660, 0.08, 'triangle', 0.11, 880); },
  error()   { tone(180, 0.16, 'sawtooth', 0.08, 120); },
  weed()    { tone(240, 0.10, 'triangle', 0.10, 160); },
  day()     { tone(523, 0.12, 'sine', 0.10); setTimeout(() => tone(659, 0.12, 'sine', 0.10), 110); setTimeout(() => tone(784, 0.18, 'sine', 0.11), 220); },
  season()  { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'sine', 0.11), i * 120)); },
  click()   { tone(700, 0.05, 'square', 0.05); },
};
