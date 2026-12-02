import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Boy, { BOY_HEIGHT, BOY_WIDTH } from "./Boy.jsx";

const MARGIN = 8; // how far below the top of the screen his head must be to count as visible
const JUMP_MS = 520;
const STEP_MS = 130; // how long each walking frame lasts
const STOP_MS = 160; // he stops walking this long after the scrolling stops

// The boy walks the page with you. He starts next to my name and then stands on the thin line beside each
// section heading. While you scroll through a section he walks along its line (the way you scroll); when
// his head reaches the top of the screen he jumps to the next section's line and starts walking again.
// Scroll back up and he walks back and hops up. (He is placed on the page, not on the screen.)
export default function BoyGuide() {
  const boyRef = useRef(null);
  const active = useRef(0);
  const spots = useRef([]);
  const jump = useRef(null);
  const lastScroll = useRef(0);
  const stopTimer = useRef(0);
  const [pose, setPose] = useState("idle"); // idle | walk | jump
  const [step, setStep] = useState(0);
  const [facing, setFacing] = useState(1);
  const [ready, setReady] = useState(false);
  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Where he can stand, in page coordinates. First the slot beside the name, then each section line. Each
  // spot has the stretch of the line he walks along (from, to), the height of his feet, and the scroll
  // position at which his head reaches the top of the screen (until: where he jumps on).
  const measure = () => {
    const slot = document.querySelector(".boy-slot");
    if (!slot) return [];
    const profile = document.querySelector(".profile").getBoundingClientRect();
    const box = slot.getBoundingClientRect();
    const sx = window.scrollX;
    const sy = window.scrollY;
    const list = [{ from: box.left + sx, to: profile.right + sx - BOY_WIDTH - 8, feet: box.bottom + sy }];
    document.querySelectorAll(".page .section-label").forEach((label) => {
      const rect = label.getBoundingClientRect();
      const text = document.createRange();
      text.selectNodeContents(label);
      list.push({
        from: text.getBoundingClientRect().right + sx + 14, // just after the heading
        to: rect.right + sx - BOY_WIDTH - 8, // the right end of the line
        feet: rect.top + rect.height / 2 + sy, // on the line
      });
    });
    list.forEach((spot) => {
      spot.until = spot.feet - BOY_HEIGHT - MARGIN;
    });
    list[list.length - 1].until = Infinity;
    return list;
  };

  // Where he stands on a spot for the current scroll: along the line in step with the scrolling.
  const position = (index) => {
    const spot = spots.current[index];
    const start = index === 0 ? 0 : spots.current[index - 1].until;
    const end = Number.isFinite(spot.until) ? spot.until : Math.max(document.documentElement.scrollHeight - window.innerHeight, start + 1);
    const progress = Math.min(Math.max((window.scrollY - start) / Math.max(end - start, 1), 0), 1);
    const x = calm() ? spot.from : spot.from + (spot.to - spot.from) * progress;
    return { x, y: spot.feet - BOY_HEIGHT };
  };

  const place = (index) => {
    const at = position(index);
    boyRef.current.style.transform = `translate(${at.x}px, ${at.y}px)`;
  };

  // The first spot whose head is still on screen.
  const pick = () => {
    const list = spots.current;
    for (let i = 0; i < list.length; i++) if (window.scrollY <= list[i].until) return i;
    return list.length - 1;
  };

  const go = (to) => {
    const a = boyRef.current.getBoundingClientRect();
    const here = { x: a.left + window.scrollX, y: a.top + window.scrollY };
    active.current = to;
    const target = position(to);
    boyRef.current.style.transform = `translate(${target.x}px, ${target.y}px)`;
    if (calm()) return;
    jump.current?.cancel();
    setPose("jump");
    const top = Math.min(here.y, target.y) - 70; // the top of the arc, above both
    const animation = boyRef.current.animate(
      [
        { transform: `translate(${here.x}px, ${here.y}px)` },
        { transform: `translate(${(here.x + target.x) / 2}px, ${top}px)`, offset: 0.5 },
        { transform: `translate(${target.x}px, ${target.y}px)` },
      ],
      { duration: JUMP_MS, easing: "ease-in-out" },
    );
    jump.current = animation;
    // Only the latest jump may end the pose (a cancelled one must not).
    const done = () => {
      if (jump.current === animation) setPose(window.scrollY !== lastScroll.current ? "walk" : "idle");
    };
    animation.onfinish = done;
    animation.oncancel = done;
  };

  // Put him on his spot once the page is laid out, and again whenever the layout changes.
  useLayoutEffect(() => {
    lastScroll.current = window.scrollY;
    const relayout = () => {
      spots.current = measure();
      active.current = Math.min(pick(), Math.max(spots.current.length - 1, 0));
      if (spots.current.length) place(active.current);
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
      frame = requestAnimationFrame(() => {
        if (!spots.current.length) return;
        const y = window.scrollY;
        if (y !== lastScroll.current) setFacing(y > lastScroll.current ? 1 : -1);
        lastScroll.current = y;
        const to = pick();
        if (to !== active.current) go(to);
        else place(active.current);
        // He walks while the page is moving and stands still a moment after it stops.
        if (!calm()) {
          setPose((now) => (now === "jump" ? now : "walk"));
          clearTimeout(stopTimer.current);
          stopTimer.current = setTimeout(() => setPose((now) => (now === "jump" ? now : "idle")), STOP_MS);
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(stopTimer.current);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // The walking frames: the legs swap every STEP_MS while he is walking.
  useEffect(() => {
    if (pose !== "walk") return undefined;
    const timer = setInterval(() => setStep((n) => n + 1), STEP_MS);
    return () => clearInterval(timer);
  }, [pose]);

  return (
    <div ref={boyRef} className="boy-guide" style={{ opacity: ready ? 1 : 0 }}>
      <Boy pose={pose} step={step} facing={facing} />
    </div>
  );
}
