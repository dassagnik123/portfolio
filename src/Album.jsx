import { useCallback, useEffect, useRef, useState } from "react";
import { allPhotos } from "./data.js";
import Viewer from "./Viewer.jsx";

const CATEGORIES = ["All", ...new Set(allPhotos.map((p) => p.label))];

// The clip that matches the board the album grows out of (and shrinks back into).
const insetFor = (rect) =>
  `inset(${rect.top}px ${window.innerWidth - rect.right}px ${window.innerHeight - rect.bottom}px ${rect.left}px round 14px)`;
const FULL = "inset(0px 0px 0px 0px round 14px)";

// The 5 to 9 board grown big: the same dotted panel, category badges on top and every photo as a
// tilted print. Click a photo to enlarge it. `origin` is the board's rectangle, for the grow animation.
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
    const grow = panel.animate([{ clipPath: insetFor(origin) }, { clipPath: FULL }], { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    return () => grow.cancel();
  }, [origin]);

  // The page behind does not scroll while the album is open.
  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, []);

  // Shrink back into the board, then go.
  const close = useCallback(() => {
    if (closing.current) return;
    if (!origin || calm()) {
      onClose();
      return;
    }
    closing.current = true;
    const shrink = panelRef.current.animate([{ clipPath: FULL }, { clipPath: insetFor(origin) }], {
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
    <div ref={panelRef} className="album" role="dialog" aria-modal="true" aria-label="All photos">
      <header className="album-head">
        <div className="album-badges" role="group" aria-label="Categories">
          {CATEGORIES.map((name) => (
            <button key={name} type="button" className="badge" aria-pressed={category === name} onClick={() => setCategory(name)}>
              {name}
              <span className="badge-count">{name === "All" ? allPhotos.length : allPhotos.filter((p) => p.label === name).length}</span>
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
            <li key={photo.src} style={{ "--tilt": `${((i * 7) % 9) - 4}deg` }}>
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
