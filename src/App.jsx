import { useEffect, useState } from "react";
import CaseStudy from "./CaseStudy.jsx";
import Cards from "./Cards.jsx";
import Experience from "./Experience.jsx";
import { projects } from "./data.js";
import PersonalSection from "./PersonalSection.jsx";
import Profile from "./Profile.jsx";
import Socials from "./Socials.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import WorkPage from "./WorkPage.jsx";

// "#/case-study/<slug>" opens a case study, "#/work" lists all of them; anything else is the home page.
const readRoute = () => {
  const hash = window.location.hash;
  const match = hash.match(/^#\/case-study\/([\w-]+)/);
  if (match) return { page: "case-study", slug: match[1] };
  return /^#\/work\/?$/.test(hash) ? { page: "work" } : null;
};

// Bento version, work in progress. A tall "about me" card on the left; on the right the Socials tiles,
// then Work, and Experience beside 5 to 9. On a big screen nothing scrolls except the Experience list.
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
      ) : route?.page === "work" ? (
        <WorkPage />
      ) : (
        <main className="page home">
          <Profile />
          <div className="panel">
            <Socials />
            <Cards id="work" title="Work" count={2} projects={projects} seeAll="#/work" />
            <div className="panel-bottom">
              <Experience />
              <PersonalSection />
            </div>
          </div>
        </main>
      )}
    </>
  );
}
