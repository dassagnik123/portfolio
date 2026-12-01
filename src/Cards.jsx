// A titled row of empty placeholder cards, to be filled later.
export default function Cards({ title, count }) {
  const id = `cards-${title.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="section-label">
        {title}
      </h2>
      <ul className={`cards cards-${count}`}>
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="card">
            <span className="card-title">
              {title}
              {count > 1 ? ` ${i + 1}` : ""}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
