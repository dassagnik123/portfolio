import { useEffect, useState } from "react";
import CaseStudy from "./CaseStudy.jsx";
import Cards from "./Cards.jsx";
import Experience from "./Experience.jsx";
import GalleryPage from "./GalleryPage.jsx";
import { projects } from "./data.js";
import PersonalSection from "./PersonalSection.jsx";
import Profile from "./Profile.jsx";
import Socials from "./Socials.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import WorkPage from "./WorkPage.jsx";

// "#/case-study/<slug>" opens a case study, "#/work" lists all of them, "#/gallery" is the photo globe;
// anything else is the home page.
const readRoute = () => {
  const hash = window.location.hash;
  const match = hash.match(/^#\/case-study\/([\w-]+)/);
  if (match) return { page: "case-study", slug: match[1] };
  if (/^#\/gallery\/?$/.test(hash)) return { page: "gallery" };
  return /^#\/work\/?$/.test(hash) ? { page: "work" } : null;
};

// Bento version, work in progress: one column, no cards around the text. Intro, Socials, Work,
// Experience, then 5 to 9.
export default function App() {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // A new page opens at its top; back on the home page, land on the section named in the address.
  useEffect(() => {
    if (route) window.scrollTo(0, 0);
    else {
      const id = window.location.hash.slice(1);
      if (id) document.getElementById(id)?.scrollIntoView();
    }
  }, [route]);

  return (
    <>
      <ThemeToggle />
      {route?.page === "case-study" ? (
        <CaseStudy slug={route.slug} />
      ) : route?.page === "gallery" ? (
        <GalleryPage />
      ) : route?.page === "work" ? (
        <WorkPage />
      ) : (
        <main className="page">
          <Profile />
          <div className="panel">
            <Socials />
            <Cards id="work" title="Work" count={2} projects={projects} seeAll="#/work" />
            <Experience />
            <PersonalSection />
          </div>
        </main>
      )}
    </>
  );
}
