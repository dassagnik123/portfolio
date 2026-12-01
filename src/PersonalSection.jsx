import { personal } from "./data.js";

const FOLDER = { Travel: "travel", Cooking: "cooking", Painting: "painting", Anime: "anime", "Sports & Gaming": "sports-gaming" };

// The 5 to 9 section: a board of tilted photo prints from after work, with a line about what I love to do.
export default function PersonalSection() {
  return (
    <section aria-labelledby="personal-heading" className="personal">
      <h2 id="personal-heading" className="section-label">
        5 to 9
      </h2>
      <div className="personal-board">
        {personal.photos.map((photo, i) => (
          <figure
            key={i}
            className={`print${photo.round ? " print-round" : ""}`}
            style={{ left: `${photo.x}%`, top: `${photo.y}%`, width: `${photo.w}%`, "--tilt": `${photo.rot}deg`, zIndex: i + 1 }}
          >
            <img src={`/personal/${FOLDER[photo.hobby]}/thumbs/${photo.n}.jpg`} alt={photo.hobby} loading="lazy" draggable={false} />
          </figure>
        ))}
      </div>
      <p className="personal-text">
        {personal.lead} <span>{personal.sub}</span>
      </p>
    </section>
  );
}
