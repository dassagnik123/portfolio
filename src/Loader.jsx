import { useEffect, useState } from "react";
import Boy from "./Boy.jsx";

const MIN_MS = 1400; // it never shows for less than this, so the count can be read
const MAX_MS = 4500; // and never for longer than this, whatever is still loading
const HOLD = 90; // the count waits here until the page is really ready
const STEP_MS = 130; // how long each walking frame lasts
const FADE_MS = 500;

// Resolves when the page's own pictures, fonts and scripts are ready.
const pageReady = () =>
  Promise.all([
    document.readyState === "complete" ? null : new Promise((resolve) => window.addEventListener("load", resolve, { once: true })),
    document.fonts?.ready,
    new Promise((resolve) => {
      const photo = new Image();
      photo.onload = photo.onerror = resolve;
      photo.src = "/me.png";
    }),
  ]);

// The loading screen: my name, a count from 1 to 100 with a thin bar filling under it, and the boy walking
// along the bar as it fills. The count follows the clock up to 90 and waits there until the page is really
// ready (but never longer than MAX_MS), then runs on to 100 and the screen fades out.
export default function Loader({ onDone }) {
  const [percent, setPercent] = useState(1);
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The count.
  useEffect(() => {
    const started = performance.now();
    let ready = false;
    let value = 1;
    let frame = 0;
    pageReady().then(() => (ready = true));
    const timeout = setTimeout(() => (ready = true), MAX_MS);

    const tick = (now) => {
      const elapsed = now - started;
      if (ready && elapsed >= MIN_MS) value = Math.min(100, value + Math.max(1, (100 - value) * 0.18));
      else {
        const eased = 1 - Math.pow(1 - Math.min(elapsed / MIN_MS, 1), 2);
        value = Math.max(value, 1 + eased * (HOLD - 1));
      }
      setPercent(Math.round(value));
      if (value >= 100) setLeaving(true);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
    };
  }, []);

  // The walking frames: the legs swap every STEP_MS.
  useEffect(() => {
    if (calm) return undefined;
    const timer = setInterval(() => setStep((n) => n + 1), STEP_MS);
    return () => clearInterval(timer);
  }, [calm]);

  // Fade out, then leave.
  useEffect(() => {
    if (!leaving) return undefined;
    const timer = setTimeout(onDone, calm ? 0 : 250 + FADE_MS);
    return () => clearTimeout(timer);
  }, [leaving, onDone, calm]);

  // The page behind stays still while this is up.
  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, []);

  return (
    <div className={`loader${leaving ? " is-leaving" : ""}`} role="status" aria-live="polite" aria-label={`Loading, ${percent} percent`}>
      <div className="loader-box">
        <div className="loader-track">
          <div className="loader-boy" style={{ left: `${percent}%` }}>
            <Boy pose={calm ? "stand" : "walk"} step={step} facing={1} />
          </div>
          <div className="loader-bar" aria-hidden>
            <i style={{ width: `${percent}%` }} />
          </div>
        </div>
        <p className="loader-count" aria-hidden>
          {percent}
          <span>%</span>
        </p>
        <p className="loader-name">Sagnik Das</p>
      </div>
    </div>
  );
}
