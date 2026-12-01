import { useCallback, useEffect, useRef, useState } from "react";
import { allPhotos } from "./data.js";
import Viewer from "./Viewer.jsx";

const CATEGORIES = ["All", ...new Set(allPhotos.map((p) => p.label))];

// The clip that matches the board the album grows out of (and shrinks back into), measured from the
// album's own corner.
const insetFor = (from, panel) =>
  `inset(${from.top - panel.top}px ${panel.right - from.right}px ${panel.bottom - from.bottom}px ${from.left - panel.left}px round 14px)`;
const FULL = "inset(0px 0px 0px 0px round 14px)";

// A steady "random" number from 0 to 1 for photo i, so the scatter looks the same every time.
const rand = (i, k) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

// The 5 to 9 board grown big: it covers the Experience and 5 to 9 sections it sits in. The same dotted
// panel, category badges on top and every photo as a tilted print, scattered. Click a photo to enlarge
// it. `origin` is the board's rectangle, for the grow animation.
export default function Album({ origin, onClose }) {
  const panelRef = useRef(null);
  const closing = useRef(false);
  const [category, setCategory] = useState("All");
  const [open, setOpen] = useState(null);
  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const photos = category === "All" ? allPhotos : allPhotos.filter((p) => p.label === category);

  // Grow out of the board.
  useEffect(() => {
    const panel = panelRef.current;
    if (!origin || calm()) return undefined;
    const grow = panel.animate([{ clipPath: insetFor(origin, panel.getBoundingClientRect()) }, { clipPath: FULL }], { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    return () => grow.cancel();
  }, [origin]);

  // On a phone the album is a modal over the whole screen: the page behind stays still while it is open.
  // On a bigger screen it sits over the Experience and 5 to 9 sections, so it is scrolled into view instead.
  useEffect(() => {
    if (window.matchMedia("(max-width: 639px)").matches) {
      const before = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = before;
      };
    }
    panelRef.current.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" });
    return undefined;
  }, []);

  // Shrink back into the board, then go.
  const close = useCallback(() => {
    if (closing.current) return;
    if (!origin || calm()) {
      onClose();
      return;
    }
    closing.current = true;
    const shrink = panelRef.current.animate([{ clipPath: FULL }, { clipPath: insetFor(origin, panelRef.current.getBoundingClientRect()) }], {
      duration: 380,
      easing: "cubic-bezier(0.65, 0, 0.35, 1)",
      fill: "forwards",
    });
    shrink.onfinish = onClose;
  }, [origin, onClose]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  const closeViewer = useCallback(() => setOpen(null), []);
  const move = useCallback((step) => setOpen((i) => (i === null ? i : (i + step + photos.length) % photos.length)), [photos.length]);

  return (
    <div ref={panelRef} className="album" role="dialog" aria-label="All photos">
      <header className="album-head">
        <div className="album-badges" role="group" aria-label="Categories">
          {CATEGORIES.map((name) => (
            <button key={name} type="button" className="badge" aria-pressed={category === name} onClick={() => setCategory(name)}>
              {name}
            </button>
          ))}
        </div>
        <button type="button" className="album-close" aria-label="Close" onClick={close}>
          ×
        </button>
      </header>
      <div className="album-scroll">
        <ul className="album-grid">
          {photos.map((photo, i) => (
            <li
              key={photo.src}
              style={{
                "--tilt": `${((rand(i, 3) - 0.5) * 24).toFixed(1)}deg`,
                "--dx": `${((rand(i, 1) - 0.5) * 48).toFixed(0)}px`,
                "--dy": `${((rand(i, 2) - 0.5) * 64).toFixed(0)}px`,
                "--size": (0.8 + rand(i, 4) * 0.4).toFixed(2),
              }}
            >
              <button type="button" className="print album-print" aria-label={`Open ${photo.label} photo ${i + 1}`} onClick={() => setOpen(i)}>
                <img src={photo.thumb} alt="" loading="lazy" draggable={false} />
              </button>
            </li>
          ))}
        </ul>
      </div>
      {open !== null && <Viewer photos={photos} index={open} onClose={closeViewer} onMove={move} />}
    </div>
  );
}
