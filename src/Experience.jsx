import { experience } from "./data.js";

// The Experience section: one card per role, newest first.
export default function Experience() {
  return (
    <section aria-labelledby="experience-heading">
      <h2 id="experience-heading" className="section-label">
        Experience
      </h2>
      <ol className="experience-list">
        {experience.map((job) => (
          <li key={job.role} className="card experience-card">
            <div className="experience-head">
              <h3 className="experience-role">{job.role}</h3>
              <span className="experience-dates">{job.dates}</span>
            </div>
            <p className="experience-company">{job.company}</p>
            <ul className="experience-points">
              {job.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
