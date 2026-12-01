import { useEffect, useState } from "react";
import CaseStudy from "./CaseStudy.jsx";
import Cards from "./Cards.jsx";
import { projects } from "./data.js";
import Profile from "./Profile.jsx";
import Socials from "./Socials.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

// "#/case-study/<slug>" opens a case study; anything else is the home page.
const readRoute = () => {
  const match = window.location.hash.match(/^#\/case-study\/([\w-]+)/);
  return match ? match[1] : null;
};

// Bento version, work in progress. A tall "about me" card on the left; on the right the Socials tiles,
// then rows of cards for Work, Experience and 5 to 9 (empty placeholders for now).
export default function App() {
  const [slug, setSlug] = useState(readRoute);

  useEffect(() => {
    const onHash = () => setSlug(readRoute());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // A case study opens at its top; back on the home page, land on the section named in the address.
  useEffect(() => {
    if (slug) window.scrollTo(0, 0);
    else {
      const id = window.location.hash.slice(1);
      if (id) document.getElementById(id)?.scrollIntoView();
    }
  }, [slug]);

  return (
    <>
      <ThemeToggle />
      {slug ? (
        <CaseStudy slug={slug} />
      ) : (
        <main className="page">
          <Profile />
          <div className="panel">
            <Socials />
            <Cards id="work" title="Work" count={2} projects={projects} />
            <Cards title="Experience" count={2} />
            <Cards title="5 to 9" count={1} />
          </div>
        </main>
      )}
    </>
  );
}
