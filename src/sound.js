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
  // Turning the sound back on (a click) brings the music back too.
  if (!value) startMusic();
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

// ---- the sketchbook in the intro: paper, not clicks ----

// A page turning: a soft rustle as it lifts, the hiss of it sliding over, and a light flap as it lands
// (timed to the turn, which takes a second).
export function playPageTurn() {
  const ctx = audio();
  if (!ctx) return;
  sweep(ctx, { seconds: 0.4, peak: 0.09, from: 900, to: 2600 });
  sweep(ctx, { at: 0.25, seconds: 0.5, peak: 0.07, from: 3200, to: 1300 });
  burst(ctx, { at: 0.78, seconds: 0.09, peak: 0.11, type: "lowpass", frequency: 1100, q: 0.7 });
}

// The cover opening: the heavier board swinging over with a low whoosh, then a soft thud as it lies flat.
export function playCoverOpen() {
  const ctx = audio();
  if (!ctx) return;
  sweep(ctx, { seconds: 0.7, peak: 0.09, from: 350, to: 1100 });
  burst(ctx, { at: 0.86, seconds: 0.2, peak: 0.2, type: "lowpass", frequency: 260, q: 0.8 });
  burst(ctx, { at: 0.86, seconds: 0.05, peak: 0.03, type: "bandpass", frequency: 1800, q: 1 });
}

// ---- background music: a light, happy loop, made here like the other sounds (no music file) ----
// C, G, Am, F over and over at an easy walking pace: a plucked strum, a soft bass, a little marimba
// tune and quiet drums. It sits well under the other sounds, starts with the first click, tap or key
// press, pauses while the tab is hidden and stops with the sound button.

// Switched off for now. The music is kept here as a backup: set this to true to hear it again.
const MUSIC_ENABLED = false;

const BPM = 100;
const STEP = 60 / BPM / 4; // one sixteenth note, in seconds

const CHORDS = [
  { bass: 48, notes: [60, 64, 67, 72] }, // C
  { bass: 43, notes: [59, 62, 67, 71] }, // G
  { bass: 45, notes: [57, 60, 64, 69] }, // Am
  { bass: 41, notes: [57, 60, 65, 69] }, // F
];

// The tune: eight bars, [step in the bar, note, length in steps]. The first four bars are busy, the
// next four answer them with more room.
const TUNE = [
  [[0, 76, 2], [2, 79, 2], [4, 81, 3], [8, 79, 2], [10, 76, 2], [12, 74, 4]],
  [[0, 74, 2], [2, 79, 2], [4, 74, 2], [6, 71, 2], [8, 74, 4], [12, 67, 4]],
  [[0, 72, 2], [2, 76, 2], [4, 81, 4], [8, 79, 2], [10, 76, 2], [12, 72, 3]],
  [[0, 72, 2], [2, 74, 2], [4, 77, 4], [8, 76, 4], [12, 74, 2], [14, 72, 2]],
  [[0, 84, 4], [6, 81, 2], [8, 79, 6]],
  [[0, 79, 2], [2, 81, 2], [4, 79, 2], [6, 74, 2], [8, 79, 6]],
  [[0, 76, 4], [6, 79, 2], [8, 81, 4], [12, 84, 4]],
  [[0, 81, 2], [2, 79, 2], [4, 77, 2], [6, 76, 2], [8, 74, 4], [12, 72, 4]],
];

const STRUM = [0, 3, 6, 8, 11, 14]; // the steps of a bar the chord is strummed on
const hz = (note) => 440 * 2 ** ((note - 69) / 12);

let music = null; // { master, echo, timer, step, next }

// One plucked or struck note: an oscillator that fades out, through a soft filter, into `out`.
const pluck = (ctx, out, { at, note, seconds, peak, type = "triangle", cutoff = 2400 }) => {
  const oscillator = ctx.createOscillator();
  oscillator.type = type;
  oscillator.frequency.value = hz(note);
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = cutoff;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(peak, at + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  oscillator.connect(filter).connect(gain).connect(out);
  oscillator.start(at);
  oscillator.stop(at + seconds + 0.05);
};

// Noise through a filter, into `out` (the drums).
const hit = (ctx, out, { at, seconds, peak, type, frequency }) => {
  const source = ctx.createBufferSource();
  source.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(peak, at + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  source.connect(filter).connect(gain).connect(out);
  source.start(at, Math.random() * 0.5);
  source.stop(at + seconds + 0.05);
};

const kick = (ctx, out, at) => {
  const oscillator = ctx.createOscillator();
  oscillator.frequency.setValueAtTime(130, at);
  oscillator.frequency.exponentialRampToValueAtTime(45, at + 0.18);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(0.32, at + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
  oscillator.connect(gain).connect(out);
  oscillator.start(at);
  oscillator.stop(at + 0.3);
};

// Everything that sounds on one sixteenth note.
const playStep = (ctx, step, at) => {
  const { master, echo } = music;
  const bar = Math.floor(step / 16);
  const inBar = step % 16;
  const chord = CHORDS[bar % CHORDS.length];

  if (STRUM.includes(inBar)) {
    // A quick strum: the strings one after the other, upstrokes a little softer.
    const soft = inBar % 4 === 0 ? 1 : 0.7;
    chord.notes.forEach((note, i) => pluck(ctx, master, { at: at + i * 0.012, note, seconds: 0.45, peak: 0.045 * soft }));
  }
  if (inBar === 0 || inBar === 8 || inBar === 10) {
    pluck(ctx, master, { at, note: chord.bass + (inBar === 10 ? 12 : 0), seconds: 0.5, peak: 0.16, type: "sine", cutoff: 600 });
  }
  TUNE[bar % TUNE.length]
    .filter(([start]) => start === inBar)
    .forEach(([, note, length]) => {
      // A marimba-like note: a round tone and a quiet bright one on top, with a little echo.
      const seconds = Math.min(length * STEP + 0.3, 0.9);
      pluck(ctx, echo, { at, note, seconds, peak: 0.08, type: "sine", cutoff: 5000 });
      pluck(ctx, echo, { at, note: note + 24, seconds: 0.12, peak: 0.015, type: "sine", cutoff: 8000 });
    });

  if (inBar === 0 || inBar === 8) kick(ctx, master, at);
  if (inBar === 4 || inBar === 12) hit(ctx, master, { at, seconds: 0.14, peak: 0.08, type: "bandpass", frequency: 1600 });
  if (inBar % 2 === 1) hit(ctx, master, { at, seconds: 0.04, peak: inBar % 4 === 3 ? 0.03 : 0.018, type: "highpass", frequency: 7000 });
};

export function startMusic() {
  const ctx = audio(); // also wakes the sound up again after it was turned off
  if (!MUSIC_ENABLED || !ctx || music) return;
  // Everything goes through one quiet volume that fades in over a few seconds.
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + 4);
  master.connect(ctx.destination);
  // The tune's echo: three sixteenths later, a bit quieter each time.
  const echo = ctx.createGain();
  const delay = ctx.createDelay(1);
  delay.delayTime.value = STEP * 3;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.28;
  echo.connect(master);
  echo.connect(delay).connect(feedback).connect(delay);
  feedback.connect(master);

  music = { master, echo, step: 0, next: ctx.currentTime + 0.1, timer: 0 };
  // Look a little ahead and book the notes due before then, so the timing stays even.
  music.timer = window.setInterval(() => {
    if (ctx.state !== "running") return;
    while (music.next < ctx.currentTime + 0.2) {
      playStep(ctx, music.step, music.next);
      music.step = (music.step + 1) % (16 * TUNE.length);
      music.next += STEP;
    }
  }, 50);
}

// The music starts with the first click, tap or key press (browsers keep pages quiet until then).
const begin = () => {
  if (muted) return;
  startMusic();
  ["pointerdown", "keydown", "touchend"].forEach((type) => window.removeEventListener(type, begin));
};
["pointerdown", "keydown", "touchend"].forEach((type) => window.addEventListener(type, begin));

// A hidden tab goes quiet; it carries on from where it was when it comes back.
document.addEventListener("visibilitychange", () => {
  if (!context || muted) return;
  if (document.hidden) context.suspend();
  else context.resume();
});
