import { BOY_HEIGHT, BOY_WIDTH } from "./Boy.jsx";
import { isPaint } from "./look.js";

// A keyword in the intro: a coloured marker sweeps across it from the left, one keyword after another
// (the order number sets when each one starts and its colour; see .kw in tokens.css).
const Kw = ({ n, children }) => (
  <mark className="kw" style={{ "--n": n }}>
    {children}
  </mark>
);

// The intro: my photo in a rounded square, then my name, my designation and a few lines about me.
export default function Profile() {
  return (
    <aside className="profile">
      <span className={`profile-photo${isPaint ? " is-paint" : ""}`}>
        <img src={isPaint ? "/portrait/sagnik-das.webp" : "/me.png"} alt="Sagnik Das" width="384" height="512" />
      </span>
      <div className="profile-name-row">
        <h1 className="profile-name">Sagnik Das</h1>
        {/* Room for the boy, who is drawn by BoyGuide (he stands here at first) */}
        <span className="boy-slot" style={{ width: BOY_WIDTH, height: BOY_HEIGHT }} aria-hidden />
      </div>
      <p className="profile-role">Design Engineer</p>
      <p className="profile-about">
        I'm Sagnik — a <Kw n={0}>Frontend Developer</Kw> with <Kw n={1}>4+ years</Kw> of experience building <Kw n={2}>B2B</Kw> products and
        internal tools from <Kw n={3}>0 → 1</Kw>, including <Kw n={4}>dashboards</Kw>, <Kw n={5}>customer support platforms</Kw>,{" "}
        <Kw n={6}>digital signature</Kw>, <Kw n={7}>tender management</Kw>, and <Kw n={8}>HR portals</Kw>. Now transitioning into{" "}
        <Kw n={9}>Product Design</Kw>, combining my engineering background with a passion for creating intuitive user experiences.
      </p>
    </aside>
  );
}
