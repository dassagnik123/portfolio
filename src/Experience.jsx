import { experience } from "./data.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "Apr 2025" -> a month count, so a role's length can be worked out.
const monthIndex = (text) => {
  const [month, year] = text.trim().split(" ");
  return Number(year) * 12 + MONTHS.indexOf(month);
};

// LinkedIn style: first and last month both count ("Apr 2025 – Oct 2026" is 1 yr 7 mos).
const span = (from, to) => to - from + 1;

const length = (months) => {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return [years && `${years} yr${years > 1 ? "s" : ""}`, rest && `${rest} mo${rest > 1 ? "s" : ""}`].filter(Boolean).join(" ");
};

// The Experience section, laid out like LinkedIn's: the company with its logo and total time, and
// under it the roles on a timeline, newest first, each with its dates, length and bullet points.
export default function Experience() {
  const ranges = experience.map((job) => job.dates.split("–").map(monthIndex));
  const total = span(Math.min(...ranges.map(([from]) => from)), Math.max(...ranges.map(([, to]) => to)));
  const company = experience[0].company;

  return (
    <section id="experience" aria-labelledby="experience-heading">
      <h2 id="experience-heading" className="section-label">
        Experience
      </h2>
      <div className="experience-list">
        <div className="exp-company">
          <span className="exp-logo" aria-hidden>
            {company[0]}
          </span>
          <div>
            <h3 className="exp-company-name">{company}</h3>
            <p className="exp-meta">{length(total)}</p>
          </div>
        </div>
        <ol className="exp-roles">
          {experience.map((job, i) => (
            <li key={job.role}>
              <h4 className="exp-role">{job.role}</h4>
              <p className="exp-meta">
                {job.dates} · {length(span(...ranges[i]))}
              </p>
              <ul className="exp-points">
                {job.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
