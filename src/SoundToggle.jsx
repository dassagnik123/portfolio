import { setMuted, useMuted } from "./sound.js";

// Sound on / off, fixed in the top-right corner. It shows what the sound is now.
export default function SoundToggle() {
  const muted = useMuted();
  const label = muted ? "Turn sound on" : "Turn sound off";
  return (
    <button type="button" className="sound-toggle" onClick={() => setMuted(!muted)} aria-pressed={!muted} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M11 5 6 9H3v6h3l5 4z" />
        {muted ? (
          <>
            <path d="M16 9l5 5" />
            <path d="M21 9l-5 5" />
          </>
        ) : (
          <>
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M18.5 5.5a9 9 0 0 1 0 13" />
          </>
        )}
      </svg>
    </button>
  );
}
