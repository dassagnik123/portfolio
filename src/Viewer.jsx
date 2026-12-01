import { useEffect } from "react";

// One photo enlarged over everything, with arrows and keys to go to the next or the previous one.
export default function Viewer({ photos, index, onClose, onMove }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      } else if (e.key === "ArrowRight") onMove(1);
      else if (e.key === "ArrowLeft") onMove(-1);
    };
    // Capture phase, so Escape closes only the photo and not the album behind it.
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose, onMove]);

  const photo = photos[index];
  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={`${photo.label} photo`} onClick={onClose}>
      <img className="viewer-img" src={photo.src} alt={photo.label} onClick={(e) => e.stopPropagation()} />
      <button type="button" className="viewer-btn viewer-prev" aria-label="Previous photo" onClick={(e) => (e.stopPropagation(), onMove(-1))}>
        ‹
      </button>
      <button type="button" className="viewer-btn viewer-next" aria-label="Next photo" onClick={(e) => (e.stopPropagation(), onMove(1))}>
        ›
      </button>
      <button type="button" className="viewer-btn viewer-close" aria-label="Close photo" onClick={onClose}>
        ×
      </button>
    </div>
  );
}
