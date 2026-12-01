import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

const KEY = "theme";
const listeners = new Set();

const stored = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

// The saved choice; the first visit is the black theme.
const initial = () => stored() ?? "dark";

let theme = initial();
document.documentElement.dataset.theme = theme;

function apply(next) {
  theme = next;
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Private mode: the choice just lasts for this visit.
  }
  listeners.forEach((fn) => fn());
}

// Changes the theme. With `from` (the centre of the button that was clicked), the new theme grows out of
// that point as a circle until it covers the whole screen. Without the browser's View Transitions, or with
// reduced motion, it simply changes.
export function setTheme(next, from) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!from || still || !document.startViewTransition) {
    apply(next);
    return;
  }
  const { x, y } = from;
  // As far as the farthest corner, so the circle always ends up covering everything.
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const transition = document.startViewTransition(() => flushSync(() => apply(next)));
  transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 700, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" },
    );
  });
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useTheme = () => useSyncExternalStore(subscribe, () => theme);
