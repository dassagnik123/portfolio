import { playground } from "./playground.js";
import PlaygroundCards from "./PlaygroundCards.jsx";

// The home page section: the first three projects, then "See all".
export default function Playground() {
  return (
    <section id="playground" aria-labelledby="playground-heading">
      <h2 id="playground-heading" className="section-label">
        My AI Playground
      </h2>
      <PlaygroundCards items={playground.slice(0, 3)} />
      <a className="card see-all see-all-below" href="#/playground">
        <span className="card-title">See all</span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M5 12h14" />
          <path d="M13 6l6 6-6 6" />
        </svg>
      </a>
    </section>
  );
}
