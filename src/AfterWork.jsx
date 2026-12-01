import { useState } from "react";
import Album from "./Album.jsx";
import Experience from "./Experience.jsx";
import PersonalSection from "./PersonalSection.jsx";

// Experience and 5 to 9 together. "See all images" grows the album over exactly these two sections.
export default function AfterWork() {
  const [origin, setOrigin] = useState(null);
  const [open, setOpen] = useState(false);

  return (
    <div className="after-work">
      <Experience />
      <PersonalSection
        onOpen={(rect) => {
          setOrigin(rect);
          setOpen(true);
        }}
      />
      {open && <Album origin={origin} onClose={() => setOpen(false)} />}
    </div>
  );
}
