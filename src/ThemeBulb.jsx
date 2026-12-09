import { useEffect, useRef, useState } from "react";
import { BROKEN_ART, BROKEN_PALETTE, BULB_ART, PALETTE } from "./bulbArt.js";
import Boy, { BOY_FOOT, BOY_HEIGHT, BOY_PIXEL, BOY_WIDTH } from "./Boy.jsx";
import PixelArt from "./PixelArt.jsx";
import { setRepairing, setSling } from "./scene.js";
import { playBulbBreak, playBulbOn } from "./sound.js";
import { setTheme, useTheme } from "./theme.js";

const P = 2; // one art pixel, in screen px
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const LADDER_W = 36;
const STEP_MS = 130; // how long each walking or climbing frame lasts
const HOP_MS = 520; // a hop down to the floor, or back up to his spot
const HOP_HEIGHT = 40; // how high the hop goes above the straight line
const HOP_ACROSS = 60; // how far sideways a hop takes him

// Runs `apply(t)` with t going from 0 to 1 over `ms` milliseconds, one call per frame.
const tween = (ms, apply) =>
  new Promise((resolve) => {
    const started = performance.now();
    const frame = (now) => {
      const t = Math.min(1, (now - started) / ms);
      apply(t, now - started);
      if (t < 1) requestAnimationFrame(frame);
      else resolve();
    };
    requestAnimationFrame(frame);
  });

// The theme switch: an 8-bit light bulb hanging on a cord from the top edge, swinging in chunky steps
// (from the interactive version). Lit is the light theme, broken is the dark theme.
//  - Click the lit bulb: the boy next to my name takes aim with his slingshot, fires a pebble across the
//    page, the bulb jolts and shatters, and the dark theme grows out of it as a circle.
//  - Click the broken bulb: the boy picks up a new bulb, walks over, a ladder pops up under the bulb (from the
//    interactive version), he climbs it, screws the new bulb in with a few sparks, and the light theme grows out
//    of it. Then he climbs down and walks back.
export default function ThemeBulb({ page }) {
  const theme = useTheme();
  const glassRef = useRef(null);
  const [left, setLeft] = useState(null);
  const [phase, setPhase] = useState("idle"); // idle | aiming | flying | hit | fixing
  const [bits, setBits] = useState([]); // glass shards or sparks flying out of the bulb
  // The repair scene: the boy (x, feet, pose, step), the ladder's height, and whether he carries the new bulb.
  const [scene, setScene] = useState(null);

  // On a big screen the bulb hangs in the empty space just after the content column (not at the edge
  // of the screen). Where there is no column (the case study slides) or no room, it stays at the
  // right edge. It is measured again on resize and when the page changes.
  useEffect(() => {
    const place = () => {
      const column = document.querySelector(".page");
      if (!column || window.innerWidth < 900) return setLeft(null);
      const x = column.getBoundingClientRect().right + 32;
      setLeft(x + 40 < window.innerWidth ? x : null);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [page]);

  // Lit in the light theme, except from the moment the pebble hits; and lit while a new bulb is going in.
  const showLit = (theme === "light" && phase !== "hit") || phase === "fixing";
  const broken = !showLit;
  const busy = phase !== "idle";
  const centre = () => {
    const box = glassRef.current.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  };
  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // A burst of little squares from the middle of the glass: shards of glass (falling) or sparks (rising).
  const burst = (kind) => {
    const { x, y } = centre();
    const colours = kind === "shards" ? ["#ffd23f", "#f39c1a", "#fff08a", "#a8550f"] : ["#fff08a", "#ffffff", "#ffd23f"];
    setBits(
      Array.from({ length: 10 }, (_, i) => ({
        id: `${kind}-${Date.now()}-${i}`,
        x,
        y,
        dx: (Math.random() - 0.5) * 90,
        dy: kind === "shards" ? 50 + Math.random() * 60 : -(25 + Math.random() * 40),
        colour: colours[i % colours.length],
        size: 3 + (i % 3),
      })),
    );
    setTimeout(() => setBits([]), 900);
  };

  // The shot: the boy aims, a pebble flies from his slingshot to the glass, the glass breaks.
  const shoot = async () => {
    setPhase("aiming");
    setSling("loaded");
    await wait(calm() ? 0 : 450);

    const sling = document.querySelector("[data-sling]");
    if (sling && !calm()) {
      const box = sling.getBoundingClientRect();
      const from = { x: box.left + 3.5 * BOY_PIXEL, y: box.top + 3.5 * BOY_PIXEL };
      const to = centre();
      const pebble = document.createElement("span");
      pebble.className = "pebble";
      document.body.appendChild(pebble);
      setPhase("flying");
      await pebble
        .animate(
          [
            { transform: `translate(${from.x}px, ${from.y}px)` },
            { transform: `translate(${(from.x + to.x) / 2}px, ${(from.y + to.y) / 2 - 40}px)`, offset: 0.5 },
            { transform: `translate(${to.x}px, ${to.y}px)` },
          ],
          { duration: 600, easing: "linear", fill: "forwards" },
        )
        .finished.catch(() => {});
      pebble.remove();
    }

    setSling("empty");
    setPhase("hit"); // the bulb jolts and its glass is gone
    playBulbBreak();
    burst("shards");
    await wait(calm() ? 0 : 700);
    setTheme("dark", centre());
    setPhase("idle");
    await wait(350);
    setSling(null);
  };

  // The fix: the boy brings a new bulb, a ladder pops up, he climbs, screws it in and the light comes back.
  const fix = async () => {
    const guide = document.querySelector(".boy-guide")?.getBoundingClientRect();
    if (calm() || !guide) {
      // Reduced motion (or no boy on the screen): just the new bulb and the light.
      setPhase("fixing");
      playBulbOn();
      burst("sparks");
      await wait(calm() ? 0 : 450);
      setTheme("light", centre());
      setPhase("idle");
      return;
    }

    setPhase("climbing");
    const glass = glassRef.current.getBoundingClientRect();
    const underX = glass.left + glass.width / 2 - BOY_WIDTH / 2; // where he stands, so his head is under the bulb
    const startX = guide.left;
    const startFeet = guide.bottom - BOY_FOOT;
    // The floor he walks on: where he is standing now, but far enough below the bulb for a ladder.
    const floor = Math.max(startFeet, glass.bottom + BOY_HEIGHT + 90);
    const ladderTop = glass.bottom + 6;
    const topFeet = glass.bottom + BOY_HEIGHT - 8; // feet on the top rung: his head just under the bulb
    const facing = underX >= startX ? 1 : -1;
    // He starts exactly where the page's boy is standing, so the swap can't be seen.
    const base = { x: startX, feet: startFeet, floor, pose: "stand", step: 0, facing, carrying: true, ladder: 0 };
    setRepairing(true);
    setScene(base);

    // A hop in an arc from one spot to another (down to the floor, or back up to where he was).
    const hop = (from, to) =>
      tween(HOP_MS, (t) =>
        setScene({ ...from, x: from.x + (to.x - from.x) * t, feet: from.feet + (to.feet - from.feet) * t - 4 * HOP_HEIGHT * t * (1 - t), pose: "jump" }),
      );

    // 1. If he is too high up for a ladder, he first hops down a little way towards the bulb.
    const walkFrom = floor === startFeet ? startX : startX + facing * Math.min(HOP_ACROSS, Math.abs(underX - startX));
    if (walkFrom !== startX || floor !== startFeet) await hop(base, { x: walkFrom, feet: floor });

    // 2. New bulb in hand, he walks until he is under the broken one.
    const distance = Math.abs(underX - walkFrom);
    await tween(Math.max(500, distance * 2.2), (t, ms) =>
      setScene({ ...base, x: walkFrom + (underX - walkFrom) * t, feet: floor, pose: "walk", step: Math.floor(ms / STEP_MS) }),
    );

    // 3. A ladder pops up from the floor to the bulb.
    const ladderHeight = floor + 6 - ladderTop;
    const stood = { ...base, x: underX, facing: 1 };
    await tween(450, (t) => setScene({ ...stood, ladder: Math.round((ladderHeight * t) / 8) * 8 }));
    await wait(200);

    // 4. He climbs until his head is just under the bulb.
    const up = { ...stood, ladder: ladderHeight };
    await tween(Math.max(900, (floor - topFeet) * 4), (t, ms) =>
      setScene({ ...up, feet: floor + (topFeet - floor) * t, pose: "walk", step: Math.floor(ms / STEP_MS) }),
    );
    await wait(250);

    // 5. The new bulb goes in: sparks, the click, and the light comes back as a circle growing from the bulb.
    const top = { ...up, feet: topFeet, pose: "stand", carrying: false };
    setScene(top);
    setPhase("fixing");
    playBulbOn();
    burst("sparks");
    await wait(350);
    setTheme("light", centre());
    await wait(550);

    // 6. Down the ladder (which then pops away) and back to where he was.
    await tween(Math.max(700, (floor - topFeet) * 3), (t, ms) =>
      setScene({ ...top, feet: topFeet + (floor - topFeet) * t, pose: "walk", step: Math.floor(ms / STEP_MS) }),
    );
    const down = { ...top, feet: floor, pose: "stand" };
    await tween(300, (t) => setScene({ ...down, ladder: Math.round((ladderHeight * (1 - t)) / 8) * 8 }));
    // His spot may have moved while he was up there (the light theme lays the page out a little
    // differently), so he heads for where the page's boy stands now.
    const home = document.querySelector(".boy-guide")?.getBoundingClientRect() ?? guide;
    const endX = home.left;
    const endFeet = home.bottom - BOY_FOOT;
    const hopBack = Math.abs(endFeet - floor) > 1;
    const back = underX <= endX ? 1 : -1;
    const walkTo = hopBack ? endX - back * Math.min(HOP_ACROSS, Math.abs(endX - underX)) : endX;
    await tween(Math.max(500, Math.abs(walkTo - underX) * 2.2), (t, ms) =>
      setScene({ ...down, ladder: 0, x: underX + (walkTo - underX) * t, facing: back, pose: "walk", step: Math.floor(ms / STEP_MS) }),
    );
    // 7. Back up (or down) to his spot, then the page's boy takes over there.
    if (hopBack) await hop({ ...down, ladder: 0, x: walkTo, facing: back }, { x: endX, feet: endFeet });
    setScene(null);
    setRepairing(false);
    setPhase("idle");
  };

  const onClick = () => {
    if (busy) return;
    if (broken) fix();
    else shoot();
  };

  const label = broken ? "Switch to light theme: fix the bulb" : "Switch to dark theme: shoot the bulb";

  return (
    <>
      <div
        className={`bulb${showLit ? " is-lit" : ""}${phase === "hit" ? " is-hit" : ""}`}
        style={left === null ? undefined : { left, right: "auto" }}
      >
        <div className="bulb-cord" />
        <div className="bulb-body">
          {showLit && <div className="bulb-glow" aria-hidden />}
          <button type="button" className="bulb-button" onClick={onClick} disabled={busy} aria-label={label} title={label}>
            <span ref={glassRef} className="bulb-glass">
              <PixelArt art={broken ? BROKEN_ART : BULB_ART} palette={broken ? BROKEN_PALETTE : PALETTE} pixel={P} />
            </span>
          </button>
        </div>
      </div>
      {scene && (
        <>
          {scene.ladder > 0 && (
            <div className="ladder" aria-hidden style={{ left: Math.round(scene.x + BOY_WIDTH / 2 - LADDER_W / 2), top: Math.round(scene.floor + 6 - scene.ladder), width: LADDER_W, height: scene.ladder }} />
          )}
          <div className="repair-boy" aria-hidden style={{ transform: `translate(${Math.round(scene.x)}px, ${Math.round(scene.feet - BOY_HEIGHT + BOY_FOOT)}px)` }}>
            <Boy pose={scene.pose} step={scene.step} facing={scene.facing} carrying={scene.carrying} />
          </div>
        </>
      )}
      {bits.map((bit) => (
        <span
          key={bit.id}
          className="bulb-bit"
          aria-hidden
          style={{ left: bit.x, top: bit.y, width: bit.size, height: bit.size, background: bit.colour, "--dx": `${bit.dx}px`, "--dy": `${bit.dy}px` }}
        />
      ))}
    </>
  );
}
