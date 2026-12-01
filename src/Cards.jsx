import ProjectCard from "./ProjectCard.jsx";

// A titled row of cards: the projects first, then empty placeholder cards up to `count`, to be filled later.
export default function Cards({ title, count, projects = [], id }) {
  const heading = `cards-${title.toLowerCase().replace(/\s+/g, "-")}`;
  const placeholders = Math.max(count - projects.length, 0);
  return (
    <section id={id} aria-labelledby={heading}>
      <h2 id={heading} className="section-label">
        {title}
      </h2>
      <ul className={`cards cards-${count}`}>
        {projects.map((project) => (
          <li key={project.slug}>
            <ProjectCard project={project} />
          </li>
        ))}
        {Array.from({ length: placeholders }, (_, i) => (
          <li key={i} className="card">
            <span className="card-title">
              {title}
              {count > 1 ? ` ${projects.length + i + 1}` : ""}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
