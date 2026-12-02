import { useSyncExternalStore } from "react";

// The state of the slingshot, shared by the boy next to my name and the bulb he shoots: null (not in his
// hand), "loaded" (aiming, a pebble in the band) or "empty" (just after the shot).
let sling = null;
const listeners = new Set();

export function setSling(next) {
  sling = next;
  listeners.forEach((fn) => fn());
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useSling = () => useSyncExternalStore(subscribe, () => sling);
