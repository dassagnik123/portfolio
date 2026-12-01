import { useEffect, useRef, useState } from "react";
import { caseStudies } from "./caseStudies/index.js";
import { projects } from "./data.js";

// **bold** in the author's text.
function Rich({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>,
  );
}

// The author's answers as plain paragraphs (the questions are not shown), and the images.
function Block({ block }) {
  if (block.type === "image") {
    return (
      <figure className="cs-figure">
        <img src={block.src} alt={block.alt} loading="lazy" />
        {block.caption && <figcaption>{block.caption}</figcaption>}
      </figure>
    );
  }
  if (block.type === "a") {
    return (
      <p className="cs-text">
        <Rich text={block.text} />
      </p>
    );
  }
  return null;
}

const Chevron = ({ d }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

function CoverSlide({ project, study }) {
  const ref = useRef(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ref.current?.play().catch(() => {});
  }, []);
  return (
    <div className="cs-cover-slide">
      <header>
        <ul className="cs-tags" aria-label="Tags">
          {project.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <h1 className="cs-title">{study.title}</h1>
        <p className="cs-sub">
          {study.created ? `${study.created} · ` : ""}
          {study.duration}
        </p>
        <p className="cs-story">{study.story}</p>
      </header>
      <div className="cs-cover-side">
        <video
          ref={ref}
          className="cs-video"
          style={{ aspectRatio: project.videoRatio }}
          src={project.video}
          poster={project.image}
          aria-label={project.imageAlt}
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
        />
        <aside className="cs-overview" aria-label="1-minute overview">
          <h2 className="section-label">1-minute overview</h2>
          <dl>
            {study.overview.map((row) => (
              <div key={row.label}>
                <dt>{row.label}</dt>
                <dd>
                  {row.href ? (
                    <a href={row.href} target="_blank" rel="noreferrer">
                      {row.text}
                    </a>
                  ) : (
                    row.text
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </div>
  );
}

function SectionSlide({ section }) {
  const images = section.blocks.filter((b) => b.type === "image");
  const talk = section.blocks.filter((b) => b.type !== "image");
  return (
    <section className={`cs-section${images.length ? " has-images" : ""}`}>
      <h2 className="cs-heading">{section.heading}</h2>
      <div className="cs-thread">
        {talk.map((block, i) => (
          <Block key={i} block={block} />
        ))}
      </div>
      {images.length > 0 && (
        <div className="cs-shots">
          {images.map((block, i) => (
            <Block key={i} block={block} />
          ))}
        </div>
      )}
    </section>
  );
}

// One case study as a slide deck: a cover slide, then one slide per section. Move with the arrow
// buttons, the slide names, the arrow keys, a swipe, or by scrolling past the end or top of a slide.
export default function CaseStudy({ slug }) {
  const project = projects.find((p) => p.slug === slug);
  const study = caseStudies[slug];
  const [slide, setSlide] = useState(0);
  const [dir, setDir] = useState(1);
  const touch = useRef(null);
  const stageRef = useRef(null);
  const wheelLock = useRef(0);
  const stripRef = useRef(null);

  const total = study ? study.sections.length + 1 : 0;

  const go = (to) => {
    setSlide((from) => {
      const next = Math.min(Math.max(to, 0), total - 1);
      if (next !== from) setDir(next > from ? 1 : -1);
      return next;
    });
  };

  // A different case study starts on its first slide; every slide opens at its top.
  useEffect(() => {
    setSlide(0);
  }, [slug]);
  useEffect(() => {
    stageRef.current?.scrollTo(0, 0);
  }, [slide]);

  // On a phone the slide names are one line that scrolls sideways: keep the current one in the middle.
  useEffect(() => {
    const strip = stripRef.current;
    const tab = strip?.querySelector(".is-active");
    if (!strip || !tab) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    strip.scrollTo({ left: tab.offsetLeft - strip.clientWidth / 2 + tab.clientWidth / 2, behavior: calm ? "auto" : "smooth" });
  }, [slide, study]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") go(slide + 1);
      else if (e.key === "ArrowLeft") go(slide - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Scrolling down past the end of a slide moves on to the next one; scrolling up past its top goes
  // back. One move per scroll gesture: the wheel is ignored for a moment after each move.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) < 8 || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const now = Date.now();
      if (now < wheelLock.current) return;
      const atEnd = stage.scrollTop + stage.clientHeight >= stage.scrollHeight - 2;
      const atTop = stage.scrollTop <= 0;
      if (e.deltaY > 0 && atEnd && slide < total - 1) go(slide + 1);
      else if (e.deltaY < 0 && atTop && slide > 0) go(slide - 1);
      else return;
      wheelLock.current = now + 900;
    };
    stage.addEventListener("wheel", onWheel, { passive: true });
    return () => stage.removeEventListener("wheel", onWheel);
  });

  if (!project || !study) {
    return (
      <main className="cs">
        <a className="cs-back" href="#work">
          ← Back to work
        </a>
        <p>That case study doesn't exist.</p>
      </main>
    );
  }

  // The project after this one (the first again after the last).
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const labels = ["Overview", ...study.sections.map((sec) => sec.heading)];
  const last = slide === total - 1;
  // A slide with only text sits in the middle of the screen; the cover and the picture slides start at the top.
  const centered = slide > 0 && !study.sections[slide - 1].blocks.some((b) => b.type === "image");

  const onTouchEnd = (e) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    go(dx < 0 ? slide + 1 : slide - 1);
  };

  return (
    <main className="cs">
      <a className="cs-back-icon" href="#work" aria-label="Back to work" title="Back to work">
        <Chevron d="M15 6l-6 6 6 6" />
      </a>
      <nav className="cs-nav" aria-label="Slides">
        <ul ref={stripRef} className="cs-sections">
          {labels.map((label, i) => (
            <li key={label}>
              <button type="button" className={`cs-tab${slide === i ? " is-active" : ""}`} aria-current={slide === i ? "true" : undefined} onClick={() => go(i)}>
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div
        ref={stageRef}
        key={slide}
        className={`cs-stage ${dir >= 0 ? "from-right" : "from-left"}${centered ? " is-centered" : ""}`}
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={onTouchEnd}
      >
        {slide === 0 ? <CoverSlide project={project} study={study} /> : <SectionSlide section={study.sections[slide - 1]} />}
        {last && (
          <footer className="cs-foot">
            <a className="cs-link" href="#work">
              <span className="cs-link-label">← Back to work</span>
            </a>
            {next !== project && (
              <a className="cs-link cs-next" href={`#/case-study/${next.slug}`}>
                <span className="cs-link-label">Next project →</span>
                <span className="cs-next-title">{next.heading ?? next.title}</span>
              </a>
            )}
          </footer>
        )}
      </div>

      <div className="cs-controls">
        <div className="cs-steps">
          <button type="button" className="cs-step" onClick={() => go(slide - 1)} disabled={slide === 0} aria-label="Previous slide">
            <Chevron d="M15 6l-6 6 6 6" />
          </button>
          <span className="cs-dots" aria-hidden>
            {labels.map((label, i) => (
              <i key={label} className={i === slide ? "is-active" : ""} />
            ))}
          </span>
          <button type="button" className="cs-step" onClick={() => go(slide + 1)} disabled={last} aria-label="Next slide">
            <Chevron d="M9 6l6 6-6 6" />
          </button>
        </div>
        <p className="cs-hint">
          <span className="cs-hint-keys">Use ← → keys to navigate</span>
          <span className="cs-hint-swipe">Swipe left or right to navigate</span>
        </p>
      </div>
    </main>
  );
}
