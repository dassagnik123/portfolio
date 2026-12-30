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
  target.classList.add("seen", "now"); // a slide still waiting to rise is put in its place first, so the scroll lands on it
  const above = [...root.querySelectorAll("img")].filter((img) => target.compareDocumentPosition(img) & Node.DOCUMENT_POSITION_PRECEDING);
  above.forEach((img) => (img.loading = "eager"));
  await Promise.race([Promise.allSettled(above.map((img) => img.decode())), new Promise((r) => setTimeout(r, 500))]);
  target.scrollIntoView({ behavior });
  if (behavior === "smooth") addEventListener("scrollend", () => target.scrollIntoView({ behavior: "instant" }), { once: true });
  else {
    // Pictures above that were still loading: once each arrives (and once the page has loaded), line up again,
    // until the reader scrolls, clicks or presses a key themselves.
    let moved = false;
    const own = ["wheel", "touchstart", "pointerdown", "keydown"];
    const stop = () => (moved = true);
    own.forEach((type) => addEventListener(type, stop, { once: true, passive: true }));
    const again = () => moved || target.scrollIntoView({ behavior: "instant" });
    above.filter((img) => !img.complete).forEach((img) => img.addEventListener("load", again, { once: true }));
    if (document.readyState !== "complete") addEventListener("load", again, { once: true });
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

/* A paragraph that opens with its point in bold ("**Why five tickets?** A short list…"): the point becomes a small
   heading over the rest, as a slide sets a point over its line. */
const LEAD = /^\*\*(.+?)\*\*\s+(.+)$/s;

const BLOCKS = {
  q: (b) => el("h3", { className: "q" }, inline(b.text)),
  a: (b) => {
    const lead = b.text.match(LEAD);
    if (!lead) return el("p", { className: "a" }, inline(b.text));
    return el("div", { className: "point" }, [el("h3", { textContent: lead[1] }), el("p", { className: "a" }, inline(lead[2]))]);
  },
  list: (b) => el("ul", { className: "list" }, b.items.map((item) => el("li", {}, inline(item)))),
  quote: (b) => el("blockquote", { className: "quote" }, [el("p", {}, inline(b.text))]),
  // The problem in one sentence, on a card of its own
  problem: (b) => el("p", { className: "problem" }, inline(b.text)),
  // Steps, along an orange line
  flow: (b) =>
    el(
      "ol",
      { className: "flow" },
      b.steps.map(({ title, text }) => el("li", {}, [el("h3", { textContent: title }), text && el("p", { textContent: text })])),
    ),
};

/* A picture as a card: a caption that starts "Title: the rest" puts the title over the rest. */
function card(b) {
  const [, title, rest] = b.caption?.match(/^([^:]{2,40}):\s+(.+)$/s) || [];
  return el("figure", { className: "card" }, [
    el("img", { src: b.src, alt: b.alt, loading: "lazy", decoding: "async" }),
    b.caption &&
      el("figcaption", {}, title ? [el("span", { className: "card-title", textContent: title }), rest[0].toUpperCase() + rest.slice(1)] : [b.caption]),
  ]);
}

/* A slide's blocks, laid out as a deck lays out a slide:
   words followed by one picture sit beside it, side by side (the picture on alternate sides, slide after slide);
   two or three pictures together are cards in a row; a list is a row of numbered cards;
   everything else is the words, down the slide. A picture marked wide takes the slide's full width. */
function layout(blocks) {
  const out = [];
  let words = [];
  let rows = 0;
  const text = (group) => {
    const nodes = group.map((b) => BLOCKS[b.type]?.(b)).filter(Boolean);
    const points = nodes.length > 1 && nodes.every((n) => n.classList.contains("point"));
    return el("div", { className: points ? "words points" : "words" }, nodes);
  };
  const flush = () => {
    if (words.length) out.push(text(words));
    words = [];
  };
  for (let i = 0; i < blocks.length; ) {
    const b = blocks[i];
    if (b.type !== "image") {
      if (b.type === "list" || b.type === "flow" || b.type === "problem") {
        flush();
        out.push(BLOCKS[b.type](b));
      } else words.push(b);
      i++;
      continue;
    }
    let j = i;
    while (blocks[j]?.type === "image") j++;
    const pictures = blocks.slice(i, j);
    i = j;
    if (pictures.length === 1 && !b.wide && words.length) {
      out.push(el("div", { className: rows++ % 2 ? "row flip" : "row" }, [text(words), figure(b)]));
      words = [];
      continue;
    }
    flush();
    if (pictures.length === 1) out.push(figure(b));
    else out.push(el("div", { className: `cards n${pictures.length}` }, pictures.map(card)));
  }
  flush();
  return out;
}

/* The cover's corner: the code and the star, the round pills at the foot of the home page. For the eye only. */
function marks() {
  const box = el("div", { className: "cover-marks" });
  box.setAttribute("aria-hidden", "true");
  // Fixed markup, no text from anywhere else
  box.innerHTML =
    '<span class="mark white code"><svg viewBox="0 0 24 24"><path d="m8 7-5 5 5 5" /><path d="m16 7 5 5-5 5" /><path d="m13.5 4-3 16" /></svg></span>' +
    '<span class="mark orange star"><svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3 6.3 17.7" /></svg></span>';
  return box;
}

/* One short paragraph, alone on its slide: the headline on one side, the words on the other */
const statement = (blocks) => blocks.length === 1 && blocks[0].type === "a" && blocks[0].text.length <= 300;

/* A slide's label, over its headline: "03 · Research" */
const two = (n) => String(n).padStart(2, "0");
const label = (n, text) => el("p", { className: "label" }, [el("span", { className: "n", textContent: two(n) }), ` · ${text}`]);

/* Slides rise into place as they come on screen. Those already on screen when the page opens are simply there,
   so the first paint (and the morph into it) has them. With reduced motion, nothing moves. */
function reveal() {
  const slides = [...root.querySelectorAll(".slide, .overview, .demo, .sheet > figure")];
  const seen = (s) => s.classList.add("seen");
  if (calm || !("IntersectionObserver" in window)) return slides.forEach(seen);
  slides.filter((s) => s.getBoundingClientRect().top < innerHeight).forEach(seen);
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && (seen(e.target), io.unobserve(e.target))),
    { rootMargin: "0px 0px -8% 0px" },
  );
  slides.filter((s) => !s.classList.contains("seen")).forEach((s) => io.observe(s));
  root.classList.add("revealing");
}

/* The end of the read: on to the other project, back to the Work card, or an email. */
function onward() {
  const next = projects.find((p) => p.slug !== slug && caseStudies[p.slug]);
  return el("nav", { className: "onward", ariaLabel: "What next" }, [
    next && el("a", { href: `/case-study.html?slug=${next.slug}`, className: "pill white", textContent: `Next project: ${next.title} →` }),
    el("a", { href: "/", className: "pill grey", textContent: "Back to work" }),
    el("a", { href: `mailto:${contact.email}`, className: "pill orange", textContent: "Email Sagnik" }),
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
  // Opened from a link to a section: the browser jumps there itself as the page fills in. Smooth scrolling would
  // have it glide on past the jump made below, so it is off until the page has loaded.
  if (location.hash && !traversed()) document.documentElement.style.scrollBehavior = "auto";

  const meta = [study.created && ["Created", study.created]].filter(Boolean);
  const number = projects.findIndex((p) => p.slug === slug) + 1; // its place in the Work list: 01, 02
  const pills = [...(study.tags || []), study.duration].filter(Boolean);
  const shades = ["orange", "white", "grey"];
  // A section renamed after its address was shared keeps that address: anchor overrides the one made from its heading.
  const sections = (study.sections || []).map((s) => ({ ...s, id: s.anchor || anchor(s.heading) }));
  const lead =
    project && (project.video ? demo(project, study.demoCaption) : figure({ src: project.image, alt: project.imageAlt }));

  root.append(
    el("header", { className: "cover" }, [
      marks(),
      number > 0 ? label(number, "Case study") : el("p", { className: "label", textContent: "Case study" }),
      el("h1", { textContent: project?.title || study.title }),
      // The row's line on the home page grows into this one (see the morph in tokens.css)
      project && el("p", { className: "tagline", textContent: study.title }),
      el(
        "ul",
        { className: "tags pills", ariaLabel: "Status, role and duration" },
        pills.map((t, i) => el("li", { className: `pill ${shades[i % shades.length]}`, textContent: t })),
      ),
      (meta.length > 0 || study.live) &&
        el("p", { className: "when" }, [
          ...meta.map(([k, v]) => el("span", {}, [el("span", { className: "k", textContent: `${k} ` }), v])),
          study.live && link(study.live.href, study.live.text),
        ]),
      study.story && el("p", { className: "story", textContent: study.story }),
    ]),
    lead,
    el(
      "dl",
      { className: "overview" },
      (study.overview || []).map(({ label, text, href }) =>
        el("div", {}, [el("dt", { textContent: label }), el("dd", {}, [href ? link(href, text) : text])]),
      ),
    ),
    ...sections.map(({ heading, title, blocks, id }, i) =>
      el("section", { id, className: statement(blocks) ? "slide statement" : "slide" }, [
        label(i + 1, heading),
        el("h2", { textContent: title || heading }),
        ...layout(blocks),
        i === sections.length - 1 && onward(),
      ]),
    ),
  );
  // First in the page, so the keyboard reaches the list of sections before the long read.
  if (sections.length > 1) root.prepend(contents(sections));
  reveal();

  /* Opened from a shared link to a section (not back or forward, where the reader's own place is put back) */
  const shared = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  if (shared?.matches("section") && !traversed()) goTo(shared, "instant");
  // The browser's own jump to the section ran without smooth scrolling (see above), so it couldn't
  // glide on past the one above. Smooth scrolling comes back once the page has loaded.
  const smooth = () => (document.documentElement.style.scrollBehavior = "");
  if (document.readyState === "complete") smooth();
  else addEventListener("load", smooth, { once: true });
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
  const title = morphTitle();
  if (title) title.style.viewTransitionName = "";
});

/* The title the home page's row line grows into */
const morphTitle = () => root.querySelector(".tagline") || root.querySelector("h1");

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
  const title = morphTitle();
  if (title && title.getBoundingClientRect().bottom < 0) title.style.viewTransitionName = "none";
  document.body.style.setProperty("--read", `${-readAt}px`);
  html.classList.add("morphing");
  scrollTo({ top: 0, behavior: "instant" });
});

/* Browsers without pageswap: the back button, and Back to work at the end, still say where they came from. */
document.querySelector(".back").addEventListener("click", () => sessionStorage.setItem(RETURN_KEY, slug));
root.addEventListener("click", (e) => e.target.closest('.onward a[href="/"]') && sessionStorage.setItem(RETURN_KEY, slug));
