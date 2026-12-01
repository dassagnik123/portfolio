import Cards from "./Cards.jsx";
import Profile from "./Profile.jsx";
import Socials from "./Socials.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

// Bento version, work in progress. A tall "about me" card on the left; on the right the Socials tiles,
// then rows of cards for Work, UX and Other (empty placeholders for now).
export default function App() {
  return (
    <>
      <ThemeToggle />
      <main className="page">
        <Profile />
        <div className="panel">
          <Socials />
          <Cards title="Work" count={2} />
          <Cards title="UX" count={2} />
          <Cards title="Other" count={1} />
        </div>
      </main>
    </>
  );
}
