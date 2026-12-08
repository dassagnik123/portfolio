import { useLayoutEffect, useRef } from "react";
import { useTheme } from "./theme.js";

// Small seeded random generator, so the painting comes out the same on every load.
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const list = (style, name) =>
  style
    .getPropertyValue(name)
    .split(",")
    .map((c) => c.trim());

// The painted look's background, painted like an oil/acrylic canvas: soft blocks of underpainting, broad
// dry-brush washes dragged downwards, flat palette-knife dabs with a lit ridge and a shadowed edge, then a
// fine canvas weave and a faint pigment grain. The colours are the --paper-* tokens, so light and dark each get their own.
export default function PaperBackground() {
  const canvasRef = useRef(null);
  const theme = useTheme();

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const paint = () => {
      const style = getComputedStyle(document.documentElement);
      const base = style.getPropertyValue("--paper-base").trim();
      const strokes = list(style, "--paper-strokes");
      const warm = list(style, "--paper-warm");
      const grain = list(style, "--paper-grain");
      const [ridge, shade] = list(style, "--paper-edge");

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const rand = seeded(7);
      const pick = (colours) => colours[Math.floor(rand() * colours.length)];
      const between = (a, b) => a + rand() * (b - a);

      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);

      // Soft blocks of colour first, like the loose underpainting behind both paintings.
      for (let i = 0; i < 14; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const r = between(180, 460);
        const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
        const isWarm = rand() < 0.2;
        const colour = isWarm ? pick(warm) : pick(strokes);
        glow.addColorStop(0, colour);
        glow.addColorStop(1, `${colour}00`); // the same colour, clear ("transparent" would fade through grey)
        ctx.globalAlpha = isWarm ? between(0.12, 0.25) : between(0.3, 0.55);
        ctx.fillStyle = glow;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }

      // Dry-brush washes: broad marks dragged down the canvas, made of many bristle lines that fade in and out,
      // so the colour underneath shows through the gaps (the green painting's background).
      ctx.lineCap = "round";
      const washes = Math.round(w / 38);
      for (let i = 0; i < washes; i++) {
        const x = rand() * w;
        const y = between(-0.3, 0.9) * h;
        const len = between(260, 720);
        const width = between(30, 80);
        const lean = between(-0.08, 0.08);
        const isWarm = rand() < 0.2;
        const colour = isWarm ? pick(warm) : pick(strokes);
        const bristles = Math.round(width / 3);
        for (let b = 0; b < bristles; b++) {
          const bx = x + (b / bristles) * width + between(-1.5, 1.5);
          const start = y + between(0, 0.2) * len;
          const end = y + len * between(0.65, 1);
          ctx.strokeStyle = colour;
          ctx.globalAlpha = isWarm ? between(0.03, 0.1) : between(0.06, 0.22);
          ctx.lineWidth = between(2, 5);
          ctx.beginPath();
          ctx.moveTo(bx, start);
          ctx.quadraticCurveTo(bx + lean * len * 0.5 + between(-4, 4), (start + end) / 2, bx + lean * len, end);
          ctx.stroke();
        }
      }

      // Palette-knife dabs: broad, flat-ended slabs of paint laid mostly sideways (the warm painting's fur and
      // floor), with a few bristle lines through them, a lit ridge on one edge and a soft shadow on the other,
      // like thick paint catching the light.
      const dabs = Math.round((w * h) / 22000);
      for (let i = 0; i < dabs; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const len = between(60, 190);
        const thick = between(18, 50);
        const angle = between(-0.55, 0.3);
        const isWarm = rand() < 0.2;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        // The slab: one solid layer of paint with a ragged, slanted far end.
        ctx.fillStyle = isWarm ? pick(warm) : pick(strokes);
        ctx.globalAlpha = isWarm ? between(0.12, 0.25) : between(0.3, 0.55);
        ctx.beginPath();
        ctx.moveTo(between(0, 6), 0);
        ctx.lineTo(len - between(0, 14), between(-2, 2));
        ctx.lineTo(len - between(8, 26), thick / 2);
        ctx.lineTo(len - between(0, 18), thick + between(-2, 2));
        ctx.lineTo(between(0, 10), thick);
        ctx.closePath();
        // Soft edges, as a loaded brush leaves them.
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
        // A few bristle lines dragged through it.
        for (let r = 0; r < 5; r++) {
          ctx.globalAlpha = between(0.08, 0.2);
          ctx.fillStyle = rand() < 0.5 ? ridge : shade;
          const start = between(0, len * 0.2);
          ctx.fillRect(start, between(2, thick - 2), len * between(0.4, 0.8), between(1, 2));
        }
        // Lit ridge on top, shadow underneath.
        ctx.globalAlpha = between(0.3, 0.55);
        ctx.fillStyle = ridge;
        ctx.fillRect(between(0, len * 0.15), -1.5, len * between(0.5, 0.8), 2);
        ctx.globalAlpha = between(0.06, 0.14);
        ctx.fillStyle = shade;
        ctx.fillRect(between(0, len * 0.15), thick, len * between(0.5, 0.85), 2);
        ctx.restore();
      }

      // Canvas weave over the paint: faint threads every few pixels, both ways.
      ctx.globalAlpha = 0.035;
      ctx.fillStyle = shade;
      for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
      for (let x = 0; x < w; x += 3) ctx.fillRect(x, 0, 1, h);

      // Pigment grain.
      const grains = Math.round((w * h) / 120);
      for (let i = 0; i < grains; i++) {
        ctx.fillStyle = rand() < 0.5 ? grain[0] : grain[1];
        ctx.globalAlpha = between(0.05, 0.12);
        ctx.fillRect(rand() * w, rand() * h, 1, 1);
      }
      ctx.globalAlpha = 1;
    };

    paint();
    window.addEventListener("resize", paint);
    return () => window.removeEventListener("resize", paint);
  }, [theme]);

  return <canvas ref={canvasRef} aria-hidden className="paper-bg" />;
}
