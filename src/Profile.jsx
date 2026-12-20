import { BOY_HEIGHT, BOY_WIDTH } from "./Boy.jsx";
import { isPaint } from "./look.js";

// A keyword in the intro: a coloured marker sweeps across it from the left, one keyword after another
// (the order number sets when each one starts and its colour; see .kw in tokens.css).
const Kw = ({ n, children }) => (
  <mark className="kw" style={{ "--n": n, "--c": `var(--kw-${n + 1})` }}>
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
        <h1 className="profile-name">
          <span className="profile-iam">I am</span> Sagnik Das
        </h1>
        {/* Room for the boy, who is drawn by BoyGuide (he stands here at first) */}
        <span className="boy-slot" style={{ width: BOY_WIDTH, height: BOY_HEIGHT }} aria-hidden />
      </div>
      <p className="profile-about">
        a <Kw n={0}>Design Engineer</Kw> with <Kw n={1}>4+ years</Kw> of experience shaping and building <Kw n={2}>B2B</Kw> digital
        products and internal tools from <Kw n={3}>0 → 1</Kw>. My work spans dashboards, customer support platforms, digital signature systems,
        tender management, and HR portals.
      </p>
      <p className="profile-about">
        I bring together <Kw n={4}>design thinking</Kw>, <Kw n={5}>engineering precision</Kw>, and <Kw n={6}>product understanding</Kw> to create
        intuitive interfaces and meaningful digital experiences.
      </p>
    </aside>
  );
}
