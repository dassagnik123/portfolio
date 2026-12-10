import { useCallback, useEffect, useRef, useState } from "react";
import Boy, { BOY_FOOT, BOY_HEIGHT, BOY_WIDTH } from "./Boy.jsx";
import { isPaint } from "./look.js";
import PaperBackground from "./PaperBackground.jsx";
import { playCoverOpen, playPageTurn } from "./sound.js";

const ENTER_MS = 500; // the closed book settles on the table
const COVER_MS = 500; // then it stays closed a moment, so the cover can be read, before it opens
const OPEN_MS = 1000; // the cover opens (a page turn takes as long: see --turn in intro.css)
const READ_MS = 2000; // time to read a page
const LAST_READ_MS = 1200; // the last page, before "Let's go!"
const TURN_MS = 1000; // a page turns
const GO_MS = 800; // "Let's go!": the boy waves before he leaps
const GAP = 28; // between the boy and the book

// The page turn: the leaf is cut into thin upright strips, each angled a little more than the one before, so it
// bends as it lifts and lies flat again as it lands; each strip is shaded by how far it faces away from the light.
const CURL_STRIPS = 12;
const CURL_BEND = 0.6; // the most it bends, in radians, halfway over

// The book leans a little towards the pointer, as if on a desk under your hand.
const TILT_X = 4.5; // degrees, up and down
const TILT_Y = 7; // degrees, side to side
const MAX_WAIT_MS = 4500; // waits no longer than this for the page, whatever is still loading
const LEAP_MS = 900; // the leap from the page to his seat beside my name
const SIT_MS = 400; // sitting there a moment before the page's own boy takes over
const CALM_MS = 1400; // reduced motion: the open book, still, for this long
const BIG = 1.5; // how much larger he is beside the book
const BIG_PHONE = 1.2; // on a phone, where he stands below it

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Resolves when the page's own pictures, fonts and scripts are ready.
const pageReady = () =>
  Promise.all([
    document.readyState === "complete" ? null : new Promise((resolve) => window.addEventListener("load", resolve, { once: true })),
    document.fonts?.ready,
    new Promise((resolve) => {
      const photo = new Image();
      photo.onload = photo.onerror = resolve;
      photo.src = isPaint ? "/portrait/sagnik-das.webp" : "/me.png";
    }),
  ]);

// ---- the pages of the sketchbook ----

const Cover = () => (
  <div className="sb-cover">
    <span className="sb-label">
      <span className="sb-label-name">Sagnik Das</span>
      <span className="sb-label-sub">The Journey</span>
    </span>
  </div>
);

// Ink sketches for the left-hand pages, one per page of the story. Every line has pathLength 1, so the CSS can
// draw it in. `ink` lines are the dark ink, `accent` the magenta.
const SKETCHES = [
  {
    caption: "fig. 1 — ideas into screens",
    wash: [
      ["ochre", <ellipse key="desk" cx="150" cy="175" rx="104" ry="62" />],
      ["blue", <rect key="screen" x="74" y="114" width="152" height="94" rx="10" />],
      ["rose", <circle key="glow" cx="150" cy="60" r="30" />],
      ["blue", <ellipse key="ground" cx="150" cy="246" rx="126" ry="11" />],
    ],
    ink: [
      <rect key="screen" x="70" y="110" width="160" height="100" rx="6" pathLength="1" />,
      <path key="base" d="M50 222 L250 222 L238 236 L62 236 Z" pathLength="1" />,
      <path key="lt" d="M125 145 L108 160 L125 175" pathLength="1" />,
      <path key="gt" d="M175 145 L192 160 L175 175" pathLength="1" />,
      <path key="slash" d="M158 140 L142 180" pathLength="1" />,
    ],
    accent: [
      <circle key="bulb" cx="150" cy="60" r="22" pathLength="1" />,
      <path key="neck" d="M141 84 L159 84 M143 92 L157 92" pathLength="1" />,
      <path key="rays" d="M150 22 L150 30 M118 36 L124 42 M182 36 L176 42 M110 60 L118 60 M190 60 L182 60" pathLength="1" />,
    ],
  },
  {
    caption: "fig. 2 — two worlds",
    wash: [
      ["ochre", <circle key="code" cx="112" cy="152" r="62" />],
      ["blue", <circle key="design" cx="190" cy="148" r="62" />],
      ["rose", <circle key="spark" cx="150" cy="150" r="24" />],
    ],
    ink: [
      <circle key="code" cx="115" cy="150" r="70" pathLength="1" />,
      <circle key="design" cx="185" cy="150" r="70" pathLength="1" />,
      <path key="lt" d="M94 134 L80 150 L94 166" pathLength="1" />,
      <path key="gt" d="M112 134 L126 150 L112 166" pathLength="1" />,
      <path key="nib" d="M212 118 L232 150 L212 186 L192 150 Z M212 150 L212 186" pathLength="1" />,
    ],
    accent: [<path key="spark" d="M150 122 Q153 147 174 150 Q153 153 150 178 Q147 153 126 150 Q147 147 150 122 Z" pathLength="1" />],
  },
  {
    caption: "fig. 3 — in between",
    wash: [
      ["ochre", <rect key="window" x="44" y="58" width="212" height="162" rx="14" />],
      ["blue", <rect key="image" x="64" y="98" width="76" height="56" rx="6" />],
      ["rose", <rect key="button" x="62" y="162" width="68" height="30" rx="14" />],
      ["blue", <ellipse key="ground" cx="150" cy="248" rx="116" ry="10" />],
    ],
    ink: [
      <rect key="window" x="50" y="64" width="200" height="150" rx="8" pathLength="1" />,
      <path key="bar" d="M50 86 L250 86" pathLength="1" />,
      <rect key="image" x="66" y="100" width="70" height="50" rx="4" pathLength="1" />,
      <path key="text" d="M150 106 L230 106 M150 120 L214 120 M150 134 L224 134" pathLength="1" />,
      <path key="cursor" d="M206 222 L206 256 L215 247 L222 262 L228 259 L221 244 L233 244 Z" pathLength="1" />,
    ],
    accent: [
      <rect key="button" x="66" y="166" width="60" height="22" rx="11" pathLength="1" />,
      <path key="curve" d="M146 196 C 170 152, 200 210, 232 168" pathLength="1" />,
    ],
  },
];

// A left-hand page: the sketch draws itself in once its page is open (`drawn`), and then its watercolour
// washes soak in behind the ink. To look drawn by hand, every line goes through a wobble filter, and is drawn
// twice: once firmly and once lightly a little off, the way a pen goes back over a line.
const Sketch = ({ index, drawn, small }) => {
  const sketch = SKETCHES[index];
  const id = `sb-wobble-${index}${small ? "-s" : ""}`;
  return (
    <figure className={`sb-sketch${drawn ? " is-drawn" : ""}${small ? " is-small" : ""}`}>
      <svg viewBox="0 0 300 280" aria-hidden>
        <defs>
          <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={index + 3} />
            <feDisplacementMap in="SourceGraphic" scale="4.5" />
          </filter>
          {/* Watercolour: the shape's edge pushed about unevenly and softened, so it pools like paint. */}
          <filter id={`${id}-wash`} x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="3" seed={index + 11} />
            <feDisplacementMap in="SourceGraphic" scale="22" />
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>
        <g className="sb-wash" filter={`url(#${id}-wash)`}>
          {sketch.wash.map(([colour, shape]) => (
            <g key={shape.key} className={`is-${colour}`}>
              {shape}
            </g>
          ))}
        </g>
        <g filter={`url(#${id})`}>
          <g className="sb-retrace">
            <g className="sb-ink">{sketch.ink}</g>
            <g className="sb-accent">{sketch.accent}</g>
          </g>
          <g className="sb-ink">{sketch.ink}</g>
          <g className="sb-accent">{sketch.accent}</g>
        </g>
      </svg>
      {!small && <figcaption className="sb-caption">{sketch.caption}</figcaption>}
    </figure>
  );
};

// The three pages of the story, each on a right-hand page.
const PAGES = [
  { n: "01", title: "The Beginning", text: "I'm Sagnik, a Frontend Engineer who loves turning ideas into digital experiences." },
  { n: "02", title: "The Shift", text: "I started coding back when AI wasn't part of our everyday workflow. As it became a bigger part of how we create, I found myself exploring design too." },
  { n: "03", title: "The Now", text: "Today, I'm exploring the space between design and engineering, building products as a Design Engineer." },
];

// One page of the story: its number, a handwritten title and a few lines. On a phone (one page at a time) its
// sketch sits above the text.
const Page = ({ index, drawn, compact, children }) => (
  <div className="sb-paper sb-right">
    {compact && <Sketch index={index} drawn={drawn} small />}
    <p className="sb-kicker">Page {PAGES[index].n}</p>
    <p className="sb-hand">{PAGES[index].title}</p>
    <p className="sb-note">{PAGES[index].text}</p>
    {children}
  </div>
);

const LeftPage = ({ children }) => <div className="sb-paper sb-left">{children}</div>;

// One strip of a turning leaf, holding the strips beyond it: each shows its own slice of the page on the front
// and of the page behind on the back.
const CurlStrip = ({ i, front, back }) => (
  <div className="sb-strip">
    <div className="sb-face is-front">
      <div className="sb-slice" style={{ "--k": i }}>
        {front}
      </div>
    </div>
    <div className="sb-face is-back">
      <div className="sb-slice" style={{ "--k": CURL_STRIPS - 1 - i }}>
        {back}
      </div>
    </div>
    {i < CURL_STRIPS - 1 && <CurlStrip i={i + 1} front={front} back={back} />}
  </div>
);

// A leaf turning over, drawn as a bending chain of strips. It sets the shade of the page beneath (--shade on the
// book) as it goes, and calls onDone when it has landed.
function Curl({ front, back, bookRef, onDone }) {
  const ref = useRef(null);
  useEffect(() => {
    const curl = ref.current;
    const book = bookRef.current;
    const strips = [...curl.querySelectorAll(".sb-strip")];
    const start = performance.now();
    let frame = 0;
    const step = (now) => {
      const linear = Math.min((now - start) / TURN_MS, 1);
      const t = linear < 0.5 ? 2 * linear * linear : 1 - (-2 * linear + 2) ** 2 / 2; // ease in and out
      const bend = CURL_BEND * Math.sin(Math.PI * t); // flat at both ends
      const turn = Math.PI * t + bend;
      const each = (2 * bend) / CURL_STRIPS;
      curl.style.setProperty("--tt", `${(turn * 180) / Math.PI}deg`);
      curl.style.setProperty("--td", `${(each * 180) / Math.PI}deg`);
      book.style.setProperty("--shade", Math.sin(Math.PI * t).toFixed(3));
      strips.forEach((strip, i) => {
        const near = Math.abs(Math.cos(turn - i * each));
        const far = Math.abs(Math.cos(turn - (i + 1) * each));
        strip.style.setProperty("--a1", ((1 - near) * 0.62).toFixed(3));
        strip.style.setProperty("--a2", ((1 - far) * 0.62).toFixed(3));
      });
      if (linear < 1) frame = requestAnimationFrame(step);
      else {
        book.style.setProperty("--shade", "0");
        onDone();
      }
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [bookRef, onDone]);
  return (
    <div ref={ref} className="sb-curl" style={{ "--n": CURL_STRIPS }}>
      <CurlStrip i={0} front={front} back={back} />
    </div>
  );
}

// The opening: a closed sketchbook on the table. It opens and turns through three spreads, each with an ink
// sketch drawing itself on the left and a page of my story on the right; the last ends with "Let's go!". The boy
// stands beside the book the whole time (on its left; below it on a phone), waving as it opens; then the book
// goes, the site appears, and he leaps to his seat beside my name and sits down. Then the page's own boy (BoyGuide), hidden until then, takes over in the same spot. On a phone the book
// is one page wide, with each sketch above its text. Skip ends it at once.
export default function Intro({ onDone }) {
  const actorRef = useRef(null);
  const spriteRef = useRef(null);
  const bookRef = useRef(null);
  const stageRef = useRef(null);
  const tiltRef = useRef(null);
  const [compact] = useState(() => window.innerWidth < 700);
  const [turned, setTurned] = useState(0); // how many leaves have turned: 0 is closed, 1 the cover is open
  const [boyIn, setBoyIn] = useState(false);
  const [pose, setPose] = useState("wave");
  const [facing, setFacing] = useState(1);
  const [leaving, setLeaving] = useState(false);
  const [curling, setCurling] = useState(0); // the leaf turning now with a curl (a page of a spread), or 0
  const endCurl = useCallback(() => setCurling(0), []);

  // The page stays still, and its own boy hidden, while this is up.
  useEffect(() => {
    const root = document.documentElement;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    root.classList.add("intro-on");
    window.scrollTo(0, 0);
    return () => {
      document.body.style.overflow = before;
      root.classList.remove("intro-on");
    };
  }, []);

  // The book leans towards the pointer (where there is one), easing after it.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(hover: hover)").matches) return undefined;
    const tilt = tiltRef.current;
    const now = { rx: 0, ry: 0 };
    const target = { rx: 0, ry: 0 };
    let frame = 0;
    const ease = () => {
      now.rx += (target.rx - now.rx) * 0.14;
      now.ry += (target.ry - now.ry) * 0.14;
      tilt.style.setProperty("--rx", `${now.rx.toFixed(2)}deg`);
      tilt.style.setProperty("--ry", `${now.ry.toFixed(2)}deg`);
      frame = Math.abs(target.rx - now.rx) + Math.abs(target.ry - now.ry) > 0.01 ? requestAnimationFrame(ease) : 0;
    };
    const onMove = (e) => {
      target.ry = (e.clientX / window.innerWidth - 0.5) * 2 * TILT_Y;
      target.rx = -(e.clientY / window.innerHeight - 0.5) * 2 * TILT_X;
      if (!frame) frame = requestAnimationFrame(ease);
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    let stopped = false;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ready = Promise.race([pageReady(), sleep(MAX_WAIT_MS)]);
    const actor = actorRef.current;
    const sprite = spriteRef.current;
    const stage = stageRef.current;
    const big = compact ? BIG_PHONE : BIG;

    // Where he stands: on the table left of the open book, his feet level with the bottom of its cover. (The
    // book's layout box, its stage, is where it sits open; the closed book only looks shifted.) On a phone there
    // is no room beside it, so he stands just below its left corner.
    const board = 0; // the cover's edge past the pages (--board in intro.css)
    const bookBottom = stage.offsetTop + stage.offsetHeight + board;
    const x = compact ? stage.offsetLeft + 4 : stage.offsetLeft - board - GAP - (BOY_WIDTH * big) / 2 - BOY_WIDTH / 2;
    const y = (compact ? bookBottom + 14 + BOY_HEIGHT * big : bookBottom) - BOY_HEIGHT;
    actor.style.transform = `translate(${x}px, ${y}px)`;
    sprite.style.transform = `scale(${big})`;
    setBoyIn(true);

    const run = async () => {
      if (calm) {
        setPose("stand");
        setTurned(1);
        await Promise.all([ready, sleep(CALM_MS)]);
        return;
      }
      await sleep(ENTER_MS + COVER_MS);
      if (stopped) return;
      setTurned(1);
      playCoverOpen();
      await sleep(OPEN_MS);
      setPose("stand"); // he waved as it opened; now he waits while the page is read
      await sleep(READ_MS);
      // Each further leaf turns after its page has been read.
      for (let leaf = 2; leaf <= 3; leaf++) {
        if (stopped) return;
        setTurned(leaf);
        playPageTurn();
        if (!compact) setCurling(leaf);
        await sleep(TURN_MS + (leaf === 3 ? LAST_READ_MS : READ_MS));
      }
      if (stopped) return;

      // "Let's go!": a wave, then the book goes as the site appears, and he leaps to his seat beside my name.
      setPose("wave");
      await Promise.all([ready, sleep(GO_MS)]);
      if (stopped) return;
      setLeaving(true);
      const slot = document.querySelector(".boy-slot")?.getBoundingClientRect();
      if (!slot) {
        await sleep(LEAP_MS);
        return;
      }
      const seat = { x: slot.left, y: slot.top + BOY_FOOT };
      setFacing(seat.x < x ? -1 : 1);
      setPose("jump");
      const top = Math.min(y, seat.y) - 70; // the top of the arc, above both
      const leap = { duration: LEAP_MS, easing: "ease-in-out", fill: "forwards" };
      actor.animate(
        [
          { transform: `translate(${x}px, ${y}px)` },
          { transform: `translate(${(x + seat.x) / 2}px, ${top}px)`, offset: 0.5 },
          { transform: `translate(${seat.x}px, ${seat.y}px)` },
        ],
        leap,
      );
      sprite.animate([{ transform: `scale(${big})` }, { transform: "scale(1)" }], leap);
      await sleep(LEAP_MS);
      if (stopped) return;
      setFacing(1);
      setPose("sit");
      await sleep(SIT_MS);
    };

    run().then(() => !stopped && onDone());
    return () => {
      stopped = true;
    };
  }, [onDone, compact]);

  // The leaves, last to turn first. Each leaf's front is a page of the story and its back the sketch for the
  // next one (the cover's back holds the first sketch). On a phone only the fronts show.
  const page = (index) => <Page index={index} drawn={turned >= index + 1} compact={compact} />;
  const sketch = (index) => (
    <LeftPage>
      <Sketch index={index} drawn={turned >= index + 1} />
    </LeftPage>
  );
  const leaves = [
    { front: page(1), back: compact ? null : sketch(2) },
    { front: page(0), back: compact ? null : sketch(1) },
    { front: <Cover />, back: compact ? null : <div className="sb-inside-cover">{sketch(0)}</div> },
  ];

  return (
    <div className={`intro${leaving ? " is-leaving" : ""}`}>
      {/* The same painted paper as the page (it comes out the same every time), so nothing changes as it fades. */}
      <div className="intro-backdrop" aria-hidden>
        {isPaint && <PaperBackground />}
      </div>
      <p className="intro-sr" role="status">
        {PAGES.map((page) => `${page.title}. ${page.text}`).join(" ")}
      </p>
      <div ref={stageRef} className={`sb-stage${compact ? " is-single" : ""}`}>
        {/* The book's shadow on the desk: soft pools, no edges, lighter while a page is in the air. */}
        <div className={`sb-shadow${turned > 0 || compact ? " is-open" : ""}`} aria-hidden>
          <i className="sb-cast is-ambient" />
          <i className="sb-cast is-contact" />
          <i className="sb-cast is-hair" />
        </div>
        <div ref={tiltRef} className="sb-tilt">
          <div ref={bookRef} className={`sb-book${compact ? " is-single" : ""}${turned > 0 ? " is-open" : ""}`} aria-hidden>
            {/* The back cover: a hard board a little larger than the pages. */}
            <div className="sb-board" />
            <div className="sb-base">
              <Page index={2} drawn={turned >= 3} compact={compact}>
                <p className="sb-go">Let's go!</p>
              </Page>
            </div>
            {/* The shadow a lifting page throws on the pages either side of the spine. */}
            <div className="sb-gutter-shade is-left" />
            <div className="sb-gutter-shade is-right" />
            {leaves.map((leaf, i) => {
              const number = leaves.length - i; // the order they turn in: the cover is 1
              const done = turned >= number;
              return (
                // Unturned leaves stack with the next to turn on top; a turned leaf goes above all of them (later
                // ones above earlier). While a page curls over, its flat leaf waits out of sight.
                <div
                  key={number}
                  className={`sb-leaf${number === 1 ? " sb-cover-leaf" : ""}${done ? " is-turned" : ""}`}
                  style={{ zIndex: done ? 20 + number : 10 - number, visibility: curling === number ? "hidden" : undefined }}
                >
                  <div className="sb-front">{leaf.front}</div>
                  <div className="sb-back">{leaf.back}</div>
                </div>
              );
            })}
            {curling > 0 && <Curl key={curling} front={leaves[3 - curling].front} back={leaves[3 - curling].back} bookRef={bookRef} onDone={endCurl} />}
          </div>
        </div>
      </div>
      <div ref={actorRef} className={`intro-actor${boyIn ? " is-in" : ""}`}>
        <span ref={spriteRef} className="intro-sprite">
          <Boy pose={pose} facing={facing} />
        </span>
      </div>
      <button type="button" className="intro-skip" onClick={onDone}>
        Skip intro
      </button>
    </div>
  );
}
