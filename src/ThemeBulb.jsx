import { useEffect, useRef, useState } from "react";
import { BROKEN_ART, BROKEN_PALETTE, BULB_ART, PALETTE } from "./bulbArt.js";
import { BOY_PIXEL } from "./Boy.jsx";
import PixelArt from "./PixelArt.jsx";
import { setSling } from "./scene.js";
import { playBulbBreak, playBulbOn } from "./sound.js";
import { setTheme, useTheme } from "./theme.js";

const P = 2; // one art pixel, in screen px
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The theme switch: an 8-bit light bulb hanging on a cord from the top edge, swinging in chunky steps
// (from the interactive version). Lit is the light theme, broken is the dark theme.
//  - Click the lit bulb: the boy next to my name takes aim with his slingshot, fires a pebble across the
//    page, the bulb jolts and shatters, and the dark theme grows out of it as a circle.
//  - Click the broken bulb: a new bulb is screwed in with a few sparks and the light theme grows out of it.
export default function ThemeBulb({ page }) {
  const theme = useTheme();
  const glassRef = useRef(null);
  const [left, setLeft] = useState(null);
  const [phase, setPhase] = useState("idle"); // idle | aiming | flying | hit | fixing
  const [bits, setBits] = useState([]); // glass shards or sparks flying out of the bulb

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

  // The fix: a new bulb is in, sparks fly, and the light comes back.
  const fix = async () => {
    setPhase("fixing");
    playBulbOn();
    burst("sparks");
    await wait(calm() ? 0 : 450);
    setTheme("light", centre());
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
