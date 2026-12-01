import { useRef, useState } from "react";

// A keyword in the intro. On hover it gets a selection box like a design tool's: a thin outline in the
// keyword's own colour, small square handles at the corners and a pill with its size underneath. Nothing
// shows until the pointer is over it. The colour comes from the order number (see .kw in tokens.css).
function Kw({ n, children }) {
  const ref = useRef(null);
  const [size, setSize] = useState("");

  const measure = () => {
    const box = ref.current.getBoundingClientRect();
    setSize(`${Math.round(box.width)} × ${Math.round(box.height)}`);
  };

  return (
    <mark ref={ref} className="kw" style={{ "--n": n }} onMouseEnter={measure}>
      {children}
      <span className="kw-box" aria-hidden>
        <i />
        <i />
        <i />
        <i />
        <b>{size}</b>
      </span>
    </mark>
  );
}

// The intro: my photo in a rounded square, then my name, my designation and a few lines about me.
export default function Profile() {
  return (
    <aside className="profile">
      <span className="profile-photo">
        <img src="/me.png" alt="Sagnik Das" width="384" height="512" />
      </span>
      <h1 className="profile-name">Sagnik Das</h1>
      <p className="profile-role">Design Engineer · UX &amp; Product Design</p>
      <p className="profile-about">
        I'm Sagnik — a <Kw n={0}>Design Engineer</Kw> with 4+ years of experience bridging <Kw n={1}>frontend engineering</Kw> and{" "}
        <Kw n={2}>product design</Kw>. I've worked on <Kw n={3}>B2B SaaS dashboards</Kw>, <Kw n={4}>customer support tools</Kw>,{" "}
        <Kw n={5}>procurement workflows</Kw>, and <Kw n={6}>HR portals</Kw>, turning complex requirements into intuitive, scalable, and
        visually polished interfaces.
      </p>
    </aside>
  );
}
