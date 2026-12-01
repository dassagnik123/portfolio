// Site content.
export const contact = {
  email: "dassagnikdas1999@gmail.com",
  linkedin: "https://www.linkedin.com/in/sagnik-das-42b6261a3",
  twitter: "https://x.com/dasSagnik1999",
  resume: "/resume.pdf",
};

// The cards in the Socials section. `icon` is a key of ICONS in Socials.jsx.
export const socials = [
  { icon: "x", label: "X", note: "@dasSagnik1999", href: contact.twitter, external: true },
  { icon: "linkedin", label: "LinkedIn", note: "Sagnik Das", href: contact.linkedin, external: true },
  { icon: "gmail", label: "Gmail", note: "Send an email", href: `mailto:${contact.email}` },
  { icon: "resume", label: "Resume", note: "PDF", href: contact.resume, external: true },
];
