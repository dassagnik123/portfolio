// Small, soft sounds made with the browser's own audio (no sound files, nothing 8-bit): a quiet tick on
// buttons, a little glass tinkle when the bulb breaks and a gentle "tink" when it comes on. The audio only
// starts after the first click or tap (browsers do not allow sound before that).

let context = null;
let noise = null;

const audio = () => {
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
