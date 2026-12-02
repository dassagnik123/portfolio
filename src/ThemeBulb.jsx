import { useRef } from "react";
import { BULB_ART, OFF_PALETTE, PALETTE } from "./bulbArt.js";
import PixelArt from "./PixelArt.jsx";
import { setTheme, useTheme } from "./theme.js";

const P = 2; // one art pixel, in screen px

// The theme switch: an 8-bit light bulb hanging on a cord from the top edge, swinging in chunky steps
// (from the interactive version). Lit is the light theme, out is the dark theme. Click it and the new
// theme grows out of the glass as a circle.
export default function ThemeBulb() {
  const theme = useTheme();
  const glassRef = useRef(null);
  const lit = theme === "light";
  const next = lit ? "dark" : "light";

  const onClick = () => {
    const box = glassRef.current.getBoundingClientRect();
    setTheme(next, { x: box.left + box.width / 2, y: box.top + box.height / 2 });
  };

  return (
    <div className={`bulb${lit ? " is-lit" : ""}`}>
      <div className="bulb-cord" />
      <div className="bulb-body">
        {lit && <div className="bulb-glow" aria-hidden />}
        <button type="button" className="bulb-button" onClick={onClick} aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`}>
          <span ref={glassRef} className="bulb-glass">
            <PixelArt art={BULB_ART} palette={lit ? PALETTE : OFF_PALETTE} pixel={P} />
          </span>
        </button>
      </div>
    </div>
  );
}
