import { useSyncExternalStore } from "react";

const KEY = "theme";
const listeners = new Set();

const stored = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

// The saved choice, else the device's own light/dark setting.
const initial = () => stored() ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

let theme = initial();
document.documentElement.dataset.theme = theme;

export function setTheme(next) {
  theme = next;
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Private mode: the choice just lasts for this visit.
  }
  listeners.forEach((fn) => fn());
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useTheme = () => useSyncExternalStore(subscribe, () => theme);
