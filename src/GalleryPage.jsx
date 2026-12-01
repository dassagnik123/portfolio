import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { allPhotos } from "./data.js";

const N = allPhotos.length;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const DEG = 180 / Math.PI;

// Cards spread evenly over a sphere (a Fibonacci spiral, offset half a step so none sits on a pole).
// lat and lon place each card, so it faces outward.
const POINTS = allPhotos.map((_, i) => {
  const y = 1 - (2 * i + 1) / N;
  const ring = Math.sqrt(1 - y * y);
  const theta = i * GOLDEN;
  return { lat: Math.asin(y) * DEG, lon: Math.atan2(Math.cos(theta) * ring, Math.sin(theta) * ring) * DEG };
});

const SPIN = 0.07; // degrees per frame of the slow turn

// The enlarged photo, with arrows and keys to go to the next or the previous one.
function Viewer({ index, onClose, onMove }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onMove(1);
      else if (e.key === "ArrowLeft") onMove(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onMove]);

  const photo = allPhotos[index];
  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={`${photo.label} photo`} onClick={onClose}>
      <img className="viewer-img" src={photo.src} alt={photo.label} onClick={(e) => e.stopPropagation()} />
      <button type="button" className="viewer-btn viewer-prev" aria-label="Previous photo" onClick={(e) => (e.stopPropagation(), onMove(-1))}>
        ‹
      </button>
      <button type="button" className="viewer-btn viewer-next" aria-label="Next photo" onClick={(e) => (e.stopPropagation(), onMove(1))}>
        ›
      </button>
      <button type="button" className="viewer-btn viewer-close" aria-label="Close" onClick={onClose}>
        ×
      </button>
    </div>
  );
}

// "See all images": every photo on a globe that turns slowly. Drag to turn it, click a photo to enlarge it.
export default function GalleryPage() {
  const orbRef = useRef(null);
  const stageRef = useRef(null);
  const [radius, setRadius] = useState(300);
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  const move = useCallback((step) => setOpen((i) => (i === null ? i : (i + step + N) % N)), []);

  // The globe's size follows the window.
  useEffect(() => {
    const fit = () => setRadius(Math.round(Math.min(window.innerWidth, window.innerHeight) * 0.38));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // Turning: a slow spin, a drag to turn it by hand, and a little momentum after letting go.
  useEffect(() => {
    const stage = stageRef.current;
    const orb = orbRef.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rx = -12;
    let ry = 0;
    let vx = 0;
    let vy = 0;
    let drag = null;
    let raf = 0;

    const frame = () => {
      if (!drag) {
        ry += vy + (still ? 0 : SPIN);
        rx = Math.max(-80, Math.min(80, rx + vx));
        vx *= 0.95;
        vy *= 0.95;
      }
      orb.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      raf = requestAnimationFrame(frame);
    };
    frame();

    const down = (e) => {
      drag = { x: e.clientX, y: e.clientY, moved: 0 };
      vx = vy = 0;
    };
    const moveEvt = (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      ry += dx * 0.3;
      rx = Math.max(-80, Math.min(80, rx - dy * 0.3));
      vy = dx * 0.3;
      vx = -dy * 0.3;
    };
    const up = () => {
      // A click (barely any movement) opens the photo under the pointer.
      stage.dataset.dragged = drag && drag.moved > 6 ? "1" : "";
      drag = null;
    };
    stage.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", moveEvt);
    window.addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", moveEvt);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  const cardW = Math.round(radius * 0.3);
  const cards = useMemo(
    () =>
      allPhotos.map((photo, i) => (
        <button
          key={photo.src}
          type="button"
          className="orb-card"
          aria-label={`Open ${photo.label} photo ${i + 1}`}
          style={{ width: cardW, transform: `rotateY(${POINTS[i].lon}deg) rotateX(${POINTS[i].lat}deg) translateZ(${radius}px)` }}
          onClick={() => !stageRef.current.dataset.dragged && setOpen(i)}
        >
          <img src={photo.thumb} alt="" draggable={false} loading="lazy" />
        </button>
      )),
    [cardW, radius],
  );

  return (
    <main className="gallery">
      <a className="cs-back-icon" href="#personal" aria-label="Back" title="Back">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </a>
      <h1 className="gallery-title">5 to 9</h1>
      <div ref={stageRef} className="orb-stage">
        <div ref={orbRef} className="orb">
          {cards}
        </div>
      </div>
      <p className="gallery-hint">
        <span className="hint-drag">Drag to turn the globe. Click a photo to enlarge it.</span>
        <span className="hint-touch">Swipe to turn the globe. Tap a photo to enlarge it.</span>
      </p>
      {open !== null && <Viewer index={open} onClose={close} onMove={move} />}
    </main>
  );
}
