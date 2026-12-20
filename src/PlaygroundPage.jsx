import { playground } from "./playground.js";
import PlaygroundCards from "./PlaygroundCards.jsx";

// "See all": the full list of AI Playground projects.
export default function PlaygroundPage() {
  return (
    <main className="page work-page">
      <a className="cs-back-icon" href="#playground" aria-label="Back" title="Back">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </a>
      <section aria-labelledby="all-playground-heading">
        <h1 id="all-playground-heading" className="work-title">
          My AI Playground
        </h1>
        <PlaygroundCards items={playground} />
      </section>
    </main>
  );
}
