import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./tokens.css";
import "./case-study.css";
import "./album.css";
import "./bulb.css";
import "./footer.css";
import "./loader.css";
import "./fireworks.css";
import { playClick } from "./sound.js";

// A reload opens at the top, where the intro seats the boy beside my name, not wherever the page was left.
if ("scrollRestoration" in history) history.scrollRestoration = "manual";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// A very soft tick on buttons and icon tiles (the bulb has its own sounds).
document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target.closest("button, a.social-card, .cs-link") : null;
  if (!target || target.closest(".bulb") || target.disabled) return;
  playClick();
});
