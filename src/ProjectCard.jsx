import { useEffect, useRef } from "react";

// A Work card: the walkthrough video as the cover (muted, looping, only playing while on screen and
// not at all with reduced motion; the screenshot is its poster), then the name and tags.
export default function ProjectCard({ project }) {
  const ref = useRef(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return (
    <a className="card project-card" href={`#/case-study/${project.slug}`}>
      <video
        ref={ref}
        className="project-cover"
        src={project.video}
        poster={project.image}
        aria-label={project.imageAlt}
        muted
        loop
        playsInline
        preload="metadata"
        disablePictureInPicture
      />
      <span className="card-title project-heading">{project.title}</span>
      <ul className="project-badges" aria-label="Tags">
        {project.tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
      {/* On hover (or keyboard focus) this panel slides in from the right over the whole card. */}
      <span className="project-slide" aria-hidden>
        <span>
          View Case Study
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M7 17L17 7" />
            <path d="M7 7h10v10" />
          </svg>
        </span>
      </span>
    </a>
  );
}
