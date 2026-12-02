import { useSyncExternalStore } from "react";

// Small, soft sounds made with the browser's own audio (no sound files, nothing 8-bit): a quiet tick on
// buttons, a little glass tinkle when the bulb breaks and a gentle "tink" when it comes on. The audio only
// starts after the first click or tap (browsers do not allow sound before that).

let context = null;
let noise = null;

// Sound on or off, remembered between visits (the button in the top-right corner).
const KEY = "sound-muted";
const listeners = new Set();
let muted = (() => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
})();

export function setMuted(value) {
  muted = value;
  try {
    localStorage.setItem(KEY, value ? "1" : "0");
  } catch {
    // Private mode: the choice just lasts for this visit.
  }
  if (value && context?.state === "running") context.suspend();
  listeners.forEach((fn) => fn());
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useMuted = () => useSyncExternalStore(subscribe, () => muted);

const audio = () => {
  if (muted) return null;
  if (!context) {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return null;
    context = new Context();
    // One second of white noise, reused for the clicks and the glass.
    noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (context.state === "suspended") context.resume();
  return context;
};

// A burst of filtered noise that fades out: `peak` is how loud, `seconds` how long.
const burst = (ctx, { at = 0, seconds, peak, type, frequency, q = 1 }) => {
  const source = ctx.createBufferSource();
  source.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = q;
  const gain = ctx.createGain();
  const start = ctx.currentTime + at;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peak, start + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(start, Math.random() * 0.5);
  source.stop(start + seconds + 0.05);
};

// A pure tone that rings out and fades, like a small bell or a bit of glass.
const ring = (ctx, { at = 0, frequency, seconds, peak }) => {
  const oscillator = ctx.createOscillator();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  const gain = ctx.createGain();
  const start = ctx.currentTime + at;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peak, start + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds + 0.05);
};

// A button: a very soft tick.
export function playClick() {
  const ctx = audio();
  if (!ctx) return;
  burst(ctx, { seconds: 0.035, peak: 0.07, type: "bandpass", frequency: 2200, q: 0.9 });
  ring(ctx, { frequency: 520, seconds: 0.05, peak: 0.025 });
}

// The bulb comes on: a soft switch click, then a gentle "tink" that rings for a moment.
export function playBulbOn() {
  const ctx = audio();
  if (!ctx) return;
  burst(ctx, { seconds: 0.04, peak: 0.08, type: "bandpass", frequency: 1800, q: 1 });
  ring(ctx, { at: 0.03, frequency: 1318, seconds: 0.5, peak: 0.07 });
  ring(ctx, { at: 0.03, frequency: 2637, seconds: 0.25, peak: 0.025 });
}

// The bulb breaks: a short crack of glass, then a few small shards tinkling after it.
export function playBulbBreak() {
  const ctx = audio();
  if (!ctx) return;
  burst(ctx, { seconds: 0.12, peak: 0.16, type: "highpass", frequency: 2800, q: 0.7 });
  burst(ctx, { at: 0.01, seconds: 0.05, peak: 0.1, type: "bandpass", frequency: 1200, q: 1 });
  for (let i = 0; i < 7; i++) {
    ring(ctx, {
      at: 0.04 + Math.random() * 0.35,
      frequency: 2400 + Math.random() * 3800,
      seconds: 0.08 + Math.random() * 0.14,
      peak: 0.03 + Math.random() * 0.03,
    });
  }
}

// ---- the fireworks: all soft, nothing loud ----

// Noise whose pitch glides from one frequency to another (a whoosh).
const sweep = (ctx, { at = 0, seconds, peak, from, to }) => {
  const source = ctx.createBufferSource();
  source.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 1.2;
  const start = ctx.currentTime + at;
  filter.frequency.setValueAtTime(from, start);
  filter.frequency.exponentialRampToValueAtTime(to, start + seconds);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peak, start + seconds * 0.3);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(start, Math.random() * 0.4);
  source.stop(start + seconds + 0.05);
};

// The bow string let go: a short, low twang.
export function playTwang() {
  const ctx = audio();
  if (!ctx) return;
  ring(ctx, { frequency: 196, seconds: 0.16, peak: 0.05 });
  burst(ctx, { seconds: 0.03, peak: 0.05, type: "bandpass", frequency: 1500, q: 1 });
}

// A lit fuse fizzing.
export function playFizz(seconds = 0.5) {
  const ctx = audio();
  if (!ctx) return;
  burst(ctx, { seconds, peak: 0.03, type: "highpass", frequency: 5000, q: 0.7 });
}

// A rocket leaving the ground: a rising whoosh.
export function playLaunch() {
  const ctx = audio();
  if (!ctx) return;
  sweep(ctx, { seconds: 1, peak: 0.06, from: 500, to: 3200 });
}

// The burst: a soft pop with a little crackle after it.
export function playBurst() {
  const ctx = audio();
  if (!ctx) return;
  burst(ctx, { seconds: 0.18, peak: 0.13, type: "lowpass", frequency: 700, q: 0.8 });
  burst(ctx, { seconds: 0.08, peak: 0.06, type: "bandpass", frequency: 2500, q: 1 });
  for (let i = 0; i < 9; i++) {
    burst(ctx, { at: 0.1 + Math.random() * 0.7, seconds: 0.03, peak: 0.025 + Math.random() * 0.025, type: "highpass", frequency: 3500 + Math.random() * 3000, q: 0.7 });
  }
}

// The spinner and the flower pot: a hissing spray for as long as they burn.
export function playSpray(seconds = 3) {
  const ctx = audio();
  if (!ctx) return;
  sweep(ctx, { seconds, peak: 0.035, from: 2500, to: 4500 });
}
