import ProjectCard from "./ProjectCard.jsx";

// A titled row of cards: the projects first (at most `count`), then empty placeholder cards up to
// `count`, to be filled later. `seeAll` adds a wide "See all" card under them that links to that
// address, only when there are more projects than fit in the row.
export default function Cards({ title, count, projects = [], id, seeAll }) {
  const heading = `cards-${title.toLowerCase().replace(/\s+/g, "-")}`;
  const shown = Math.min(projects.length, count);
  const placeholders = count - shown;
  return (
    <section id={id} aria-labelledby={heading}>
      <h2 id={heading} className="section-label">
        {title}
      </h2>
      <ul className={`cards cards-${count}`}>
        {projects.slice(0, count).map((project) => (
          <li key={project.slug}>
            <ProjectCard project={project} />
          </li>
        ))}
        {Array.from({ length: placeholders }, (_, i) => (
          <li key={i} className="card">
            <span className="card-title">
              {title}
              {count > 1 ? ` ${shown + i + 1}` : ""}
            </span>
          </li>
        ))}
        {seeAll && projects.length > count && (
          <li className="cards-wide">
            <a className="card see-all" href={seeAll}>
              <span className="card-title">See all</span>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M5 12h14" />
                <path d="M13 6l6 6-6 6" />
              </svg>
            </a>
          </li>
        )}
      </ul>
    </section>
  );
}
