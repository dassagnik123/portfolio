import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Boy, { BOY_HEIGHT, BOY_WIDTH } from "./Boy.jsx";

const MARGIN = 8; // how far below the top of the screen his head must be to count as visible
const JUMP_MS = 520;

// The boy walks the page with you. He starts next to my name and then stands on the thin line beside
// each section heading. When you scroll and his head reaches the top of the screen he jumps down to the
// next section's line; scroll back up and he hops back. (He is placed on the page, not on the screen.)
export default function BoyGuide() {
  const boyRef = useRef(null);
  const active = useRef(0);
  const spots = useRef([]);
  const jump = useRef(null);
  const [jumping, setJumping] = useState(false);
  const [ready, setReady] = useState(false);

  // Where he can stand, in page coordinates: first the slot beside the name, then each section line.
  const measure = () => {
    const slot = document.querySelector(".boy-slot");
    if (!slot) return [];
    const at = (rect, feet, x) => ({ x: x + window.scrollX, feet: feet + window.scrollY });
    const box = slot.getBoundingClientRect();
    const list = [at(box, box.bottom, box.left)];
    document.querySelectorAll(".page .section-label").forEach((label) => {
      const rect = label.getBoundingClientRect();
      // On the line, near its right end.
      list.push(at(rect, rect.top + rect.height / 2, rect.right - BOY_WIDTH - 24));
    });
    return list;
  };

  const place = (index) => {
    const spot = spots.current[index];
    if (!spot) return;
    boyRef.current.style.transform = `translate(${spot.x}px, ${spot.feet - BOY_HEIGHT}px)`;
  };

  // The first spot whose head is still on screen.
  const pick = () => {
    const list = spots.current;
    for (let i = 0; i < list.length; i++) {
      if (list[i].feet - BOY_HEIGHT - window.scrollY >= MARGIN) return i;
    }
    return list.length - 1;
  };

  const go = (to) => {
    const from = active.current;
    if (to === from || !spots.current[to]) return;
    const a = spots.current[from];
    const b = spots.current[to];
    active.current = to;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    place(to);
    if (calm) return;
    jump.current?.cancel();
    setJumping(true);
    const top = Math.min(a.feet, b.feet) - BOY_HEIGHT - 70; // the top of the arc, above both
    jump.current = boyRef.current.animate(
      [
        { transform: `translate(${a.x}px, ${a.feet - BOY_HEIGHT}px)` },
        { transform: `translate(${(a.x + b.x) / 2}px, ${top}px)`, offset: 0.5 },
        { transform: `translate(${b.x}px, ${b.feet - BOY_HEIGHT}px)` },
      ],
      { duration: JUMP_MS, easing: "ease-in-out" },
    );
    jump.current.onfinish = () => setJumping(false);
    jump.current.oncancel = () => setJumping(false);
  };

  // Put him on his spot once the page is laid out, and again whenever the layout changes.
  useLayoutEffect(() => {
    const relayout = () => {
      spots.current = measure();
      active.current = Math.min(active.current, Math.max(spots.current.length - 1, 0));
      place(active.current);
    };
    relayout();
    setReady(true);
    const page = document.querySelector(".page");
    const observer = new ResizeObserver(relayout);
    if (page) observer.observe(page);
    window.addEventListener("resize", relayout);
    // Images and videos that load later move things: measure again after the page has loaded.
    window.addEventListener("load", relayout);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", relayout);
      window.removeEventListener("load", relayout);
    };
  }, []);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => go(pick()));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={boyRef} className="boy-guide" style={{ opacity: ready ? 1 : 0 }}>
      <Boy jumping={jumping} />
    </div>
  );
}
