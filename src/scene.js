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

// True while the boy is up the ladder fixing the bulb: the boy who walks the page steps aside, since the
// scene draws its own boy on the screen.
let repairing = false;
const repairListeners = new Set();

export function setRepairing(next) {
  repairing = next;
  repairListeners.forEach((fn) => fn());
}

const subscribeRepair = (fn) => {
  repairListeners.add(fn);
  return () => repairListeners.delete(fn);
};

export const useRepairing = () => useSyncExternalStore(subscribeRepair, () => repairing);
