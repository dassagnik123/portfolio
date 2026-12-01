import Profile from "./Profile.jsx";
import Socials from "./Socials.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

// Bento version, work in progress: the profile on the left, the theme changer in the top-right corner.
export default function App() {
  return (
    <>
      <ThemeToggle />
      <main className="page">
        <Profile />
        <div className="panel">
          <Socials />
        </div>
      </main>
    </>
  );
}
