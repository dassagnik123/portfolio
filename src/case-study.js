/* A case study page, built from the data in ./caseStudies by the ?slug= in the address. */
import { contact, projects } from "./data.js";
import { caseStudies } from "./caseStudies/index.js";

const root = document.getElementById("case-study");
const slug = new URLSearchParams(location.search).get("slug");
const study = caseStudies[slug];
const project = projects.find((p) => p.slug === slug);

/* Build an element. Text always goes in as text, never as HTML. */
function el(tag, props = {}, children = []) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...[children].flat().filter(Boolean));
  return node;
}

/* Words with **bold** lead-ins: the bold parts become <strong>, everything still goes in as text. */
function inline(text) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? el("strong", { textContent: part }) : part));
}

/* A link out (the working product): opens in a new tab, and says so to a screen reader. Only web addresses become links. */
function link(href, text) {
  if (!/^https?:\/\//i.test(href)) return text;
  const a = el("a", { href, target: "_blank", rel: "noopener", textContent: text });
  a.setAttribute("aria-label", `${text.replace(/\s*↗$/, "")} (opens in a new tab)`);
  return a;
}

function figure({ src, alt, caption }) {
  return el("figure", {}, [
    el("img", { src, alt, loading: "lazy", decoding: "async" }),
    caption && el("figcaption", { textContent: caption }),
  ]);
}

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Arrived by the back or forward button (the reader's place is put back, see the morph below) */
const traversed = () =>
  window.navigation?.activation
    ? navigation.activation.navigationType === "traverse"
    : performance.getEntriesByType("navigation")[0]?.type === "back_forward";

/* From one case study to the other: a plain page change. The morph is for the row and its page. */
const isStudy = (url) => Boolean(url) && new URL(url, location.href).pathname.endsWith("/case-study.html");

/* The product's walkthrough, at the top: plays silently on a loop while it's on screen, and can be paused.
   With reduced motion it waits on its first frame until it's played. */
function demo({ video, videoRatio, image, imageAlt }, caption) {
  const clip = el("video", { src: video, poster: image, muted: true, loop: true, playsInline: true, preload: "auto" });
  clip.setAttribute("aria-label", `Walkthrough video: ${imageAlt}`);
  clip.style.aspectRatio = videoRatio;

  const label = el("span", { textContent: "Pause" });
  const toggle = el("button", { type: "button", className: "demo-toggle" }, [label]);
  let held = calm; // paused by the reader (or by reduced motion), so being on screen doesn't restart it
  const show = () => {
    const paused = clip.paused;
    label.textContent = paused ? "Play" : "Pause";
    toggle.classList.toggle("paused", paused);
    toggle.setAttribute("aria-label", paused ? "Play the walkthrough" : "Pause the walkthrough");
  };
  clip.addEventListener("play", show);
  clip.addEventListener("pause", show);
  toggle.addEventListener("click", () => {
    held = !clip.paused;
    if (held) clip.pause();
    else clip.play().catch(() => {});
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) clip.pause();
    else if (!held) clip.play().catch(show);
  }).observe(clip);
  show();

  return el("figure", { className: "demo" }, [
    el("div", { className: "demo-frame" }, [clip, toggle]),
    caption && el("figcaption", { textContent: caption }),
  ]);
}

/* A heading's address on the page: "Constraints & trade-offs" → #constraints-trade-offs */
const anchor = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/* Go to a section: from the list of sections, or a shared link with #section in it.
   The pictures load as they near the screen, and each one that loads above a section pushes it down, which would
   leave the scroll short of it. So the ones above load first (for half a second at most), then it scrolls,
   and it settles exactly once the scroll ends. The address names the section without a new history entry,
   so the browser's back button still goes back to the home page. */
async function goTo(target, behavior) {
  if (!target) return;
  const above = [...root.querySelectorAll("img")].filter((img) => target.compareDocumentPosition(img) & Node.DOCUMENT_POSITION_PRECEDING);
  above.forEach((img) => (img.loading = "eager"));
  await Promise.race([Promise.allSettled(above.map((img) => img.decode())), new Promise((r) => setTimeout(r, 500))]);
  target.scrollIntoView({ behavior });
  if (behavior === "smooth") addEventListener("scrollend", () => target.scrollIntoView({ behavior: "instant" }), { once: true });
  else {
    // Pictures above that were still loading: once each arrives, line up again, unless the reader has moved on.
    let at = scrollY;
    above
      .filter((img) => !img.complete)
      .forEach((img) =>
        img.addEventListener(
          "load",
          () => {
            if (Math.abs(scrollY - at) > 2) return;
            target.scrollIntoView({ behavior: "instant" });
            at = scrollY;
          },
          { once: true },
        ),
      );
  }
  // Reading (and tabbing) carries on from the section's heading, as it would after an ordinary link.
  const heading = target.querySelector("h2");
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

/* The list of sections, down the left: each one jumps to its section, and the one being read is marked. */
function contents(sections) {
  const links = sections.map((s) => el("a", { href: `#${s.id}`, textContent: s.heading }));
  const nav = el("nav", { className: "toc", ariaLabel: "Sections" }, [
    el("div", { className: "toc-list" }, [
      el("p", { className: "toc-title", textContent: "Sections" }),
      el("ol", {}, links.map((a) => el("li", {}, [a]))),
    ]),
  ]);

  nav.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (!link) return;
    e.preventDefault();
    history.replaceState(history.state, "", link.hash);
    goTo(document.getElementById(link.hash.slice(1)), calm ? "instant" : "smooth");
  });

  const mark = (id) => links.forEach((a) => (a.hash === `#${id}` ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  // The section being read is the last whose heading has passed the top third of the screen.
  const track = () => {
    const line = innerHeight / 3;
    let current = sections[0]?.id;
    for (const s of sections) if (document.getElementById(s.id).getBoundingClientRect().top <= line) current = s.id;
    mark(current);
  };
  addEventListener("scroll", track, { passive: true });
  addEventListener("resize", track);
  requestAnimationFrame(track);
  return nav;
}

const BLOCKS = {
  q: (b) => el("h3", { className: "q" }, inline(b.text)),
  a: (b) => el("p", { className: "a" }, inline(b.text)),
  list: (b) => el("ul", { className: "a list" }, b.items.map((item) => el("li", {}, inline(item)))),
  quote: (b) => el("blockquote", { className: "quote" }, [el("p", {}, inline(b.text))]),
  image: (b) => figure(b),
};

/* The end of the read: back to the Work card, on to the other project, or an email. */
function onward() {
  const next = projects.find((p) => p.slug !== slug && caseStudies[p.slug]);
  return el("nav", { className: "onward", ariaLabel: "What next" }, [
    el("a", { href: "/", textContent: "Back to work" }),
    next && el("a", { href: `/case-study.html?slug=${next.slug}`, textContent: `Next project: ${next.title} →` }),
    el("a", { href: `mailto:${contact.email}`, textContent: "Email Sagnik" }),
  ]);
}

if (!study) {
  document.title = "Not found — Sagnik Das";
  root.append(
    el("h1", { textContent: "That case study isn’t here." }),
    el("p", { className: "story" }, [
      "It may have moved. ",
      el("a", { href: "/", textContent: "Back to the home page" }),
      ".",
    ]),
  );
} else {
  document.title = `${study.title} — Sagnik Das`;

  const meta = [study.created && ["Created", study.created], study.duration && ["Duration", study.duration]].filter(Boolean);
  const sections = (study.sections || []).map((s) => ({ ...s, id: anchor(s.heading) }));
  const lead =
    project && (project.video ? demo(project, study.demoCaption) : figure({ src: project.image, alt: project.imageAlt }));

  root.append(
    el("p", { className: "kicker", textContent: "Case study" }),
    el("h1", { textContent: study.title }),
    el("ul", { className: "tags", ariaLabel: "Status and role" }, (study.tags || []).map((t) => el("li", { textContent: t }))),
    (meta.length > 0 || study.live) &&
      el("p", { className: "when" }, [
        ...meta.map(([k, v]) => el("span", {}, [el("span", { className: "k", textContent: `${k} ` }), v])),
        study.live && link(study.live.href, study.live.text),
      ]),
    study.story && el("p", { className: "story", textContent: study.story }),
    lead,
    el(
      "dl",
      { className: "overview" },
      (study.overview || []).map(({ label, text, href }) =>
        el("div", {}, [el("dt", { textContent: label }), el("dd", {}, [href ? link(href, text) : text])]),
      ),
    ),
    study.comic && figure(study.comic),
    ...sections.map(({ heading, blocks, id }, i) =>
      el("section", { id }, [
        el("h2", { textContent: heading }),
        ...blocks.map((b) => BLOCKS[b.type]?.(b)).filter(Boolean),
        i === sections.length - 1 && onward(),
      ]),
    ),
  );
  // First in the page, so the keyboard reaches the list of sections before the long read.
  if (sections.length > 1) root.prepend(contents(sections));

  /* Opened from a shared link to a section (not back or forward, where the reader's own place is put back) */
  const shared = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  if (shared?.matches("section") && !traversed()) goTo(shared, "instant");
}

/* ---------- The morph from and back to the home page ---------- */

const html = document.documentElement;

/* Where the reader was is kept with the page's history entry (see pageswap), and put back here. */
history.scrollRestoration = "manual";
const skip = (transition) => {
  if (!transition) return;
  transition.ready.catch(() => {}); // skipping rejects it: expected, not an error
  transition.skipTransition();
};

addEventListener("pagereveal", (e) => {
  /* Back or forward to a page already read: no growing out of the row, just the page, where it was left. */
  if (traversed()) {
    skip(e.viewTransition);
    scrollTo({ top: history.state?.readAt ?? 0, behavior: "instant" });
    return;
  }
  /* From the other case study: just the page */
  if (isStudy(window.navigation?.activation?.from?.url)) return skip(e.viewTransition);
  if (!e.viewTransition) return;
  html.classList.add("morphing");
  e.viewTransition.finished.finally(() => html.classList.remove("morphing"));
});

/* Browsers without these page events: keep and put back the place by the older ones. */
if (!("onpagereveal" in window) && traversed()) scrollTo({ top: history.state?.readAt ?? 0, behavior: "instant" });
if (!("onpageswap" in window)) addEventListener("pagehide", () => history.replaceState({ ...history.state, readAt: scrollY }, ""));

/* Restored from the back-forward cache: undo what leaving set up. */
addEventListener("pageshow", (e) => {
  if (!e.persisted) return;
  html.classList.remove("morphing");
  document.body.style.removeProperty("--read");
  const h1 = root.querySelector("h1");
  if (h1) h1.style.viewTransitionName = "";
});

const RETURN_KEY = "case-study:return"; // read by the home page, to skip its loader and shrink into this row
const toHome = (url) => new URL(url, location.href).pathname === "/";

addEventListener("pageswap", (e) => {
  const readAt = scrollY;
  history.replaceState({ ...history.state, readAt }, "");
  if (e.activation && isStudy(e.activation.entry.url)) return skip(e.viewTransition); // to the other case study
  if (!e.activation || !toHome(e.activation.entry.url)) return;
  sessionStorage.setItem(RETURN_KEY, slug);
  if (!e.viewTransition) return;
  /* The page shrinks back from what is on screen, however far down it was read: that view is held at the
     top of a one-screen page. A title scrolled out of sight doesn't fly in; it goes with the page. */
  const h1 = root.querySelector("h1");
  if (h1 && h1.getBoundingClientRect().bottom < 0) h1.style.viewTransitionName = "none";
  document.body.style.setProperty("--read", `${-readAt}px`);
  html.classList.add("morphing");
  scrollTo({ top: 0, behavior: "instant" });
});

/* Browsers without pageswap: the back button, and Back to work at the end, still say where they came from. */
document.querySelector(".back").addEventListener("click", () => sessionStorage.setItem(RETURN_KEY, slug));
root.addEventListener("click", (e) => e.target.closest('.onward a[href="/"]') && sessionStorage.setItem(RETURN_KEY, slug));
