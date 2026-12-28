/* The AI Playground page: every project from ./playground.js, each opening in a new tab. */
import { playground } from "./playground.js";
import "./analytics.js";

/* Build an element. Text always goes in as text, never as HTML. */
function el(tag, props = {}, children = []) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...[children].flat().filter(Boolean));
  return node;
}

document.querySelector(".play-grid").append(
  ...playground.map(({ title, image, href, tags }) =>
    el("li", {}, [
      el("a", { className: "play-card", href, target: "_blank", rel: "noopener", ariaLabel: `${title} (opens in a new tab)` }, [
        el("span", { className: "play-shot" }, [
          el("img", { src: `/playground/${image}.jpg`, alt: "", width: 800, height: 500, loading: "lazy", decoding: "async" }),
        ]),
        el("span", { className: "play-name" }, [
          title,
          el("span", { className: "go", ariaHidden: "true", innerHTML: '<svg viewBox="0 0 24 24"><path d="M7 17 17 7" /><path d="M8 7h9v9" /></svg>' }),
        ]),
        el("ul", { className: "tags", ariaLabel: "Tags" }, tags.map((t) => el("li", { textContent: t }))),
      ]),
    ]),
  ),
);

/* Going back: the home page skips its loader and opens on the profile (see RETURN_KEY in index.html). */
const RETURN_KEY = "case-study:return";
const toHome = (url) => new URL(url, location.href).pathname === "/";
addEventListener("pageswap", (e) => {
  if (e.activation && toHome(e.activation.entry.url)) sessionStorage.setItem(RETURN_KEY, "playground");
});
/* Browsers without pageswap */
document.querySelector(".back").addEventListener("click", () => sessionStorage.setItem(RETURN_KEY, "playground"));
