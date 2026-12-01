import Cards from "./Cards.jsx";
import Profile from "./Profile.jsx";
import Socials from "./Socials.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

// Bento version, work in progress. A tall "about me" card on the left; on the right the Socials tiles,
// then rows of cards for Work, Experience and 5 to 9 (empty placeholders for now).
export default function App() {
  return (
    <>
      <ThemeToggle />
      <main className="page">
        <Profile />
        <div className="panel">
          <Socials />
          <Cards title="Work" count={2} />
          <Cards title="Experience" count={2} />
          <Cards title="5 to 9" count={1} />
        </div>
      </main>
    </>
  );
}
