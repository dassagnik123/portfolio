import { useSyncExternalStore } from "react";

// What the boy holds, shared by the boy and the things he shoots. The slingshot (for the bulb): null (not in his
// hand), "loaded" (aiming, a pebble in the band) or "empty" (just after the shot). The bow (for the
// fireworks): null, or { state: "drawn" | "loose", facing: -1 | 1 }.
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

let bow = null;
const bowListeners = new Set();

export function setBow(next) {
  bow = next;
  bowListeners.forEach((fn) => fn());
}

const subscribeBow = (fn) => {
  bowListeners.add(fn);
  return () => bowListeners.delete(fn);
};

export const useBow = () => useSyncExternalStore(subscribeBow, () => bow);
