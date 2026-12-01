// The left column: a circle with my photo, then my name, my designation and a few lines about me.
export default function Profile() {
  return (
    <aside className="profile">
      <span className="profile-photo">
        <img src="/me.png" alt="Sagnik Das" width="384" height="512" />
      </span>
      <h1 className="profile-name">Sagnik Das</h1>
      <p className="profile-role">Design Engineer · UX &amp; Product Design</p>
      <p className="profile-about">
        I'm Sagnik — a Design Engineer with 4+ years of experience bridging frontend engineering and product design. I've worked on B2B
        SaaS dashboards, customer support tools, procurement workflows, and HR portals, turning complex requirements into intuitive,
        scalable, and visually polished interfaces.
      </p>
    </aside>
  );
}
