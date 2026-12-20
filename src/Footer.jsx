import FooterScene from "./FooterScene.jsx";
import { SocialIcons } from "./Socials.jsx";

// The footer: a line for anyone looking to hire (the text from my earlier portfolio), my email and phone as icons, and
// under it the animated scene of a cyclist riding past hills and trees.
export default function Footer() {
  return (
    <footer id="contact" className="site-footer">
      <div className="footer-contact">
        <h2 className="section-label">Contact</h2>
        <p className="footer-title">
          Looking for a designer <em>who can also ship?</em>
        </p>
        <p className="footer-text">
          Thanks for stopping by. I'm looking for full-time Design Engineer or UX / Product Design roles, so if you'd like to chat,
          say hi. I'd love to hear from you.
        </p>
        <SocialIcons only={["gmail", "phone"]} />
        <p className="footer-note">© {new Date().getFullYear()} Sagnik Das</p>
      </div>
      <FooterScene />
    </footer>
  );
}
