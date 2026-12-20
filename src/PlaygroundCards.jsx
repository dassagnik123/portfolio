// The AI Playground cards, laid out like the Work cards: a preview, the title and the tags. Each one opens
// the project itself in a new tab.
export default function PlaygroundCards({ items }) {
  return (
    <ul className="cards cards-3">
      {items.map((item) => (
        <li key={item.href}>
          <a className="card project-card" href={item.href} target="_blank" rel="noreferrer">
            <img className="project-cover" src={`/playground/${item.image}.jpg`} alt={`Preview of ${item.title}`} width="800" height="500" loading="lazy" />
            <span className="card-title project-heading">{item.title}</span>
            <ul className="project-badges" aria-label="Tags">
              {item.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            {/* On hover (or keyboard focus) this panel slides in from the left over the whole card. */}
            <span className="project-slide" aria-hidden>
              <span>
                Open project
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M7 17L17 7" />
                  <path d="M7 7h10v10" />
                </svg>
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
