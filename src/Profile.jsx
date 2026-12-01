// A keyword in the intro: a marker highlight sweeps across it, one keyword after another (the order
// number sets when each one starts and which colour it gets; see .kw in tokens.css).
const Kw = ({ n, children }) => (
  <mark className="kw" data-tone={n % 3} style={{ "--n": n }}>
    {children}
  </mark>
);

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
