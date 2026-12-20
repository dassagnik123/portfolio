// The navbar on the home page. It stays at the top while the page scrolls, under the bulb and the sound button.
export default function TopNav() {
  return (
    <nav className="top-nav" aria-label="Main">
      <div className="top-nav-links">
        <a href="#socials">Socials</a>
        <a href="#work">Work</a>
        <a href="#playground">AI Playground</a>
        <a href="#experience">Experience</a>
        <a href="#contact">Contact</a>
      </div>
    </nav>
  );
}
