import ProjectCard from "./ProjectCard.jsx";
import { projects } from "./data.js";

// "See all": every case study as a card.
export default function WorkPage() {
  return (
    <main className="page work-page">
      <a className="cs-back-icon" href="#work" aria-label="Back" title="Back">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </a>
      <section aria-labelledby="all-work-heading">
        <h1 id="all-work-heading" className="work-title">
          All case studies
        </h1>
        <ul className="cards cards-2">
          {projects.map((project) => (
            <li key={project.slug}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
