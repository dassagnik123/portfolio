import { contact } from "./data.js";
import FooterScene from "./FooterScene.jsx";

const spaced = (number) => `${number.slice(0, 5)} ${number.slice(5)}`;

// The footer: a line for anyone looking to hire (the text from my earlier portfolio), how to reach me, and
// under it the animated scene of a cyclist riding past hills and trees.
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-contact">
        <h2 className="section-label">Contact</h2>
        <p className="footer-title">
          Looking for a designer <em>who can also ship?</em>
        </p>
        <p className="footer-text">
          Thanks for stopping by. I'm looking for full-time Design Engineer or UX / Product Design roles, so if you'd like to chat,
          say hi. I'd love to hear from you.
        </p>
        <p className="footer-details">
          <a className="footer-cta" href={`mailto:${contact.email}`}>
            Email me ↗
          </a>
          <span className="footer-small">
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
            {contact.phones.map((number) => (
              <span key={number}>
                <span aria-hidden> · </span>
                <a href={`tel:+91${number}`}>{spaced(number)}</a>
              </span>
            ))}
          </span>
        </p>
        <p className="footer-note">© {new Date().getFullYear()} Sagnik Das</p>
      </div>
      <FooterScene />
    </footer>
  );
}
