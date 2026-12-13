// audio.js — tiny WebAudio sound kit: plips, splashes, a reel ratchet and a
// landed-fish chime, all synthesised. Created on the first user gesture.

let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (!ctx || !master) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain || 0.16, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, gain, lowpass) {
  if (!ctx || !master) return;
  const t = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = lowpass || 900;
  const g = ctx.createGain();
  g.gain.value = gain || 0.2;
  src.connect(filter).connect(g).connect(master);
  src.start(t);
}

export const sfx = {
  cast() { tone(520, 0.28, "sine", 0.07, 180); },
  plip() { tone(760, 0.12, "sine", 0.14, 320); noiseBurst(0.12, 0.08, 1400); },
  nibble() { tone(980, 0.07, "triangle", 0.08, 700); },
  bite() { tone(1180, 0.16, "square", 0.07, 1560); noiseBurst(0.22, 0.16, 1200); },
  hook() { tone(392, 0.14, "triangle", 0.16); tone(587, 0.2, "triangle", 0.16); },
  reelTick() { tone(2100, 0.03, "square", 0.025); },
  surge() { noiseBurst(0.4, 0.22, 700); tone(140, 0.35, "sawtooth", 0.05, 90); },
  snap() { tone(1600, 0.2, "sawtooth", 0.12, 120); noiseBurst(0.25, 0.18, 2000); },
  landed(rarity) {
    const notes = [523, 659, 784, 1046];
    notes.slice(0, 2 + rarity).forEach((n, i) => {
      setTimeout(() => tone(n, 0.34, "triangle", 0.16), i * 95);
    });
    noiseBurst(0.3, 0.12, 1000);
  },
  coin() { tone(1318, 0.1, "square", 0.06); setTimeout(() => tone(1760, 0.16, "square", 0.06), 70); },
  quest() { [659, 784, 988, 1318].forEach((n, i) => setTimeout(() => tone(n, 0.3, "triangle", 0.14), i * 110)); },
};
