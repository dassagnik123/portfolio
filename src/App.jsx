import { useCallback, useEffect, useState } from "react";
import CaseStudy from "./CaseStudy.jsx";
import AfterWork from "./AfterWork.jsx";
import Footer from "./Footer.jsx";
import Fireworks from "./Fireworks.jsx";
import Intro from "./Intro.jsx";
import PaperBackground from "./PaperBackground.jsx";
import { isPaint } from "./look.js";
import BoyGuide from "./BoyGuide.jsx";
import Cards from "./Cards.jsx";
import { projects } from "./data.js";
import Profile from "./Profile.jsx";
import Socials from "./Socials.jsx";
import SoundToggle from "./SoundToggle.jsx";
import ThemeBulb from "./ThemeBulb.jsx";
import WorkPage from "./WorkPage.jsx";

// "#/case-study/<slug>" opens a case study, "#/work" lists all of them; anything else is the home page.
const readRoute = () => {
  const hash = window.location.hash;
  const match = hash.match(/^#\/case-study\/([\w-]+)/);
  if (match) return { page: "case-study", slug: match[1] };
  return /^#\/work\/?$/.test(hash) ? { page: "work" } : null;
};

// Bento version, work in progress: one column, no cards around the text. Intro, Socials, Work,
// Experience, then 5 to 9.
export default function App() {
  const [route, setRoute] = useState(readRoute);
  // The intro plays once, when the page first opens.
  const [loading, setLoading] = useState(true);
  const doneLoading = useCallback(() => setLoading(false), []);

  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // A new page opens at its top; back on the home page, land on the section named in the address (after the
  // intro, which plays at the top of the page).
  useEffect(() => {
    if (route) window.scrollTo(0, 0);
    else if (!loading) {
      const id = window.location.hash.slice(1);
      if (id) document.getElementById(id)?.scrollIntoView();
    }
  }, [route, loading]);

  return (
    <>
      {isPaint && <PaperBackground />}
      {loading && <Intro onDone={doneLoading} />}
      <SoundToggle />
      <ThemeBulb page={route?.page ?? "home"} />
      {route?.page === "case-study" ? (
        <CaseStudy slug={route.slug} />
      ) : route?.page === "work" ? (
        <WorkPage />
      ) : (
        <>
          <BoyGuide />
          <Fireworks />
          <main className="page">
            <Profile />
            <div className="panel">
              <Socials />
              <Cards id="work" title="Work" count={2} projects={projects} seeAll="#/work" />
              <AfterWork />
            </div>
          </main>
          <Footer />
        </>
      )}
    </>
  );
}
