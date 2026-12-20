import { useCallback, useEffect, useRef, useState } from "react";
import CaseStudy from "./CaseStudy.jsx";
import AfterWork from "./AfterWork.jsx";
import Footer from "./Footer.jsx";
import Fireworks from "./Fireworks.jsx";
import Loader from "./Loader.jsx";
import PaperBackground from "./PaperBackground.jsx";
import Playground from "./Playground.jsx";
import PlaygroundPage from "./PlaygroundPage.jsx";
import { isPaint } from "./look.js";
import BoyGuide from "./BoyGuide.jsx";
import Cards from "./Cards.jsx";
import { projects } from "./data.js";
import Profile from "./Profile.jsx";
import Socials from "./Socials.jsx";
import SoundToggle from "./SoundToggle.jsx";
import ThemeBulb from "./ThemeBulb.jsx";
import TopNav from "./TopNav.jsx";
import WorkPage from "./WorkPage.jsx";

// "#/case-study/<slug>" opens a case study, "#/work" lists all of them and "#/playground" all the AI Playground
// projects; anything else is the home page.
const readRoute = () => {
  const hash = window.location.hash;
  const match = hash.match(/^#\/case-study\/([\w-]+)/);
  if (match) return { page: "case-study", slug: match[1] };
  if (/^#\/playground\/?$/.test(hash)) return { page: "playground" };
  return /^#\/work\/?$/.test(hash) ? { page: "work" } : null;
};

// Bento version, work in progress: one column, no cards around the text. Intro, Socials, Work,
// Experience, then 5 to 9.
export default function App() {
  const [route, setRoute] = useState(readRoute);
  // The loading screen shows once, when the page first opens.
  const [loading, setLoading] = useState(true);
  const doneLoading = useCallback(() => setLoading(false), []);

  // Opening or refreshing the home page always starts at the top, beside my name. A section name left in the
  // address (#work, after "Back to work") is dropped, so a refresh doesn't jump down to it; it only scrolls
  // when it is followed from within the site.
  const startsOnHome = useRef(readRoute() === null);
  useEffect(() => {
    if (!startsOnHome.current) return;
    if (window.location.hash) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // A new page opens at its top; back on the home page, land on the section named in the address (after the
  // intro, which plays at the top of the page).
  useEffect(() => {
    if (route) window.scrollTo({ top: 0, behavior: "instant" });
    else if (!loading && startsOnHome.current) {
      // The intro has just ended. Some phones restore the old scroll position late, so top again.
      startsOnHome.current = false;
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (!loading) {
      const id = window.location.hash.slice(1);
      if (id) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    }
  }, [route, loading]);

  return (
    <>
      {isPaint && <PaperBackground />}
      {loading && <Loader onDone={doneLoading} />}
      <SoundToggle />
      <ThemeBulb page={route?.page ?? "home"} />
      {route?.page === "case-study" ? (
        <CaseStudy slug={route.slug} />
      ) : route?.page === "work" ? (
        <WorkPage />
      ) : route?.page === "playground" ? (
        <PlaygroundPage />
      ) : (
        <>
          <BoyGuide />
          <Fireworks />
          <TopNav />
          <main className="page home">
            <Profile />
            <div className="panel">
              <Socials />
              <Cards id="work" title="Work" count={2} projects={projects} seeAll="#/work" />
              <Playground />
              <AfterWork />
            </div>
          </main>
          <Footer />
        </>
      )}
    </>
  );
}
