import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Boy, { BOY_FOOT, BOY_HEIGHT, BOY_WIDTH } from "./Boy.jsx";
import { useBow, useRepairing, useSling } from "./scene.js";

const MARGIN = 8; // how far below the top of the screen his head must be to count as visible
const JUMP_MS = 520;
const STEP_MS = 130; // how long each walking frame lasts
const STOP_MS = 160; // he stops walking this long after the scrolling stops

// The boy walks the page with you. He starts sitting next to my name; when you scroll he gets up and walks
// along the thin line beside each section heading (the way you scroll), and when his head reaches the top of
// the screen he jumps to the next section's line and walks on. Scroll back up and he walks back and hops up.
// (He is placed on the page, not on the screen.)
// When you stop he stands about, waving now and then at random. Left alone in one spot he sits down to rest
// and, after a while longer, falls asleep. At the first spot (by the name) he just sits, then sleeps.
const WAVE_EVERY = [3000, 7000]; // a random wave this often while he stands about
const WAVE_MS = 1500;
const REST_AFTER = 10000; // standing still this long: he sits down
const SLEEP_AFTER = 10000; // sitting this long more: he falls asleep
const FIRST_SLEEP_AFTER = 15000; // by the name: he sits, and sleeps after this
export default function BoyGuide() {
  const boyRef = useRef(null);
  const active = useRef(0);
  const spots = useRef([]);
  const jump = useRef(null);
  const lastScroll = useRef(0);
  const stopTimer = useRef(0);
  const timers = useRef([]);
  const sling = useSling();
  const bow = useBow();
  const repairing = useRepairing();
  const [pose, setPose] = useState("sit"); // sit | sleep | stand | wave | walk | jump
  const [step, setStep] = useState(0);
  const [facing, setFacing] = useState(1);
  const [ready, setReady] = useState(false);
  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  const clearIdle = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  // He is standing about (or sitting by the name): waves now and then, rests, then sleeps.
  const startIdle = () => {
    clearIdle();
    const first = active.current === 0;
    setPose(first ? "sit" : "stand");
    if (calm()) return;
    if (first) {
      later(() => setPose("sleep"), FIRST_SLEEP_AFTER);
      return;
    }
    const wave = () =>
      later(() => {
        setPose("wave");
        later(() => {
          setPose("stand");
          wave();
        }, WAVE_MS);
      }, WAVE_EVERY[0] + Math.random() * (WAVE_EVERY[1] - WAVE_EVERY[0]));
    wave();
    later(() => {
      clearIdle();
      setPose("sit");
      later(() => setPose("sleep"), SLEEP_AFTER);
    }, REST_AFTER);
  };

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
    // The section headings in the page, then the Contact heading in the footer.
    document.querySelectorAll(".page .section-label, .footer-contact .section-label").forEach((label) => {
      const rect = label.getBoundingClientRect();
      const text = document.createRange();
      text.selectNodeContents(label);
      list.push({
        from: text.getBoundingClientRect().right + sx + 14, // just after the heading
        to: rect.right + sx - BOY_WIDTH - 8, // the right end of the line
        feet: rect.top + rect.height / 2 + sy, // on the line
      });
    });
    // The navbar covers the top of the screen, so he jumps on before he would walk under it.
    const covered = document.querySelector(".top-nav")?.offsetHeight ?? 0;
    list.forEach((spot) => {
      spot.until = spot.feet - BOY_HEIGHT - MARGIN - covered;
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
    return { x, y: spot.feet - BOY_HEIGHT + BOY_FOOT };
  };

  const place = (index) => {
    const at = position(index);
    boyRef.current.style.transform = `translate(${at.x}px, ${at.y}px)`;
  };

  // The first spot whose head is still on screen; at the very bottom of the page, the last one (Contact).
  const pick = () => {
    const list = spots.current;
    const bottom = document.documentElement.scrollHeight - window.innerHeight;
    if (list.length > 1 && window.scrollY >= bottom - 2) return list.length - 1;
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
    clearIdle();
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
      if (jump.current !== animation) return;
      if (window.scrollY !== lastScroll.current) setPose("walk");
      else startIdle();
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
    // And a quiet check while the page is still: if something moved the lines, he stays on them.
    const check = setInterval(() => {
      if (jump.current && jump.current.playState === "running") return;
      spots.current = measure();
      if (spots.current.length) place(active.current);
    }, 400);
    return () => {
      clearInterval(check);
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
        // Measured again on every scroll frame, so a late change in the layout never leaves him floating.
        spots.current = measure();
        if (!spots.current.length) return;
        const y = window.scrollY;
        if (y !== lastScroll.current) setFacing(y > lastScroll.current ? 1 : -1);
        lastScroll.current = y;
        const to = pick();
        if (to !== active.current) go(to);
        else place(active.current);
        // He walks while the page is moving, and a moment after it stops he settles (stands, waves, rests).
        if (!calm()) {
          clearIdle();
          setPose((now) => (now === "jump" ? now : "walk"));
          clearTimeout(stopTimer.current);
          stopTimer.current = setTimeout(() => {
            if (!jump.current || jump.current.playState !== "running") startIdle();
          }, STOP_MS);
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

  // He starts out sitting by my name. While the bulb is being shot he stands up with the slingshot, and
  // afterwards he settles again.
  useEffect(() => {
    if (sling || bow) {
      clearIdle();
      setPose("stand");
      if (bow) setFacing(bow.facing);
    } else if (ready) startIdle();
    return clearIdle;
  }, [sling, bow, ready]);

  // The walking frames: the legs swap every STEP_MS while he is walking.
  useEffect(() => {
    if (pose !== "walk") return undefined;
    const timer = setInterval(() => setStep((n) => n + 1), STEP_MS);
    return () => clearInterval(timer);
  }, [pose]);

  return (
    <div ref={boyRef} className="boy-guide" style={{ opacity: ready && !repairing ? 1 : 0 }}>
      <Boy pose={pose} step={step} facing={facing} />
    </div>
  );
}
