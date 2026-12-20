import { useEffect, useRef, useState } from "react";
import { socials as allSocials } from "./data.js";

const socials = allSocials.filter((item) => !item.hidden);

// Brand marks (24x24, filled) and a stroked document icon for the resume.
const ICONS = {
  x: { d: ["M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"] },
  linkedin: {
    d: [
      "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
    ],
  },
  gmail: {
    d: ["M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z"],
  },
  resume: { stroke: true, d: ["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z", "M14 2v6h6", "M16 13H8", "M16 17H8", "M10 9H8"] },
  phone: {
    stroke: true,
    d: ["M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"],
  },
};

function Icon({ name }) {
  const { d, stroke } = ICONS[name];
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      aria-hidden
      {...(stroke
        ? { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" }
        : { fill: "currentColor" })}
    >
      {d.map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}

// The arrow in a card's top-right corner, shown on hover.
function LinkArrow() {
  return (
    <svg className="social-link" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M7 17L17 7" />
      <path d="M7 7h10v10" />
    </svg>
  );
}

// The phone as an icon: click it and a small dropdown opens with the two numbers, each a call link. It
// closes on a click elsewhere, on Escape, or once you pick a number.
function PhoneMenu({ numbers }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const outside = (e) => {
      if (!box.current.contains(e.target)) setOpen(false);
    };
    const escape = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={box} className="phone-menu">
      <button
        type="button"
        className="social-card icon-only"
        data-brand="phone"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Call me: show the two numbers"
        title="Call me"
        onClick={() => setOpen((now) => !now)}
      >
        <Icon name="phone" />
      </button>
      {open && (
        <ul className="phone-list" role="menu">
          {numbers.map((n) => (
            <li key={n.href} role="none">
              <a role="menuitem" href={n.href} onClick={() => setOpen(false)}>
                {n.text}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// One card with both numbers; on a phone (icons only) a single phone icon that opens a dropdown with both.
function Phone({ item }) {
  return (
    <>
      <li className="social-phone">
        <div className="social-card" data-brand={item.icon}>
          <LinkArrow />
          <Icon name={item.icon} />
          <span className="social-label">{item.label}</span>
          <div className="social-numbers">
            {item.numbers.map((n) => (
              <a key={n.href} className="social-note social-number" href={n.href}>
                {n.text}
              </a>
            ))}
          </div>
        </div>
      </li>
      <li className="social-single">
        <PhoneMenu numbers={item.numbers} />
      </li>
    </>
  );
}

export default function Socials() {
  return (
    <section id="socials" className="socials" aria-labelledby="socials-heading">
      <h2 id="socials-heading" className="section-label">
        Socials
      </h2>
      <ul className="social-cards" style={{ "--tiles": socials.length }}>
        {socials.map((item) =>
          item.numbers ? (
            <Phone key={item.label} item={item} />
          ) : (
            <li key={item.label}>
              <a className="social-card" data-brand={item.icon} href={item.href} aria-label={item.label} {...(item.external ? { target: "_blank", rel: "noreferrer" } : {})}>
                <LinkArrow />
                <Icon name={item.icon} />
                <span className="social-label">{item.label}</span>
                <span className="social-note">{item.note}</span>
              </a>
            </li>
          ),
        )}
      </ul>
    </section>
  );
}

// The same socials as icons only (used in the footer; `only` lists which ones to show): each in its own tile that fills with the product's
// colour on hover, and always in its colour on a phone. The phone icon opens a dropdown with the two numbers.
export function SocialIcons({ only }) {
  const shown = only ? socials.filter((item) => only.includes(item.icon)) : socials;
  return (
    <ul className="social-icons">
      {shown.map((item) => (
        <li key={item.label}>
          {item.numbers ? (
            <PhoneMenu numbers={item.numbers} />
          ) : (
            <a
              className="social-card icon-only"
              data-brand={item.icon}
              href={item.href}
              aria-label={item.label}
              title={item.label}
              {...(item.external ? { target: "_blank", rel: "noreferrer" } : {})}
            >
              <Icon name={item.icon} />
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}
