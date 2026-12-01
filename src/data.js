// Site content.
export const contact = {
  email: "dassagnikdas1999@gmail.com",
  linkedin: "https://www.linkedin.com/in/sagnik-das-42b6261a3",
  twitter: "https://x.com/dasSagnik1999",
  phones: ["7595895302", "8617240715"],
  resume: "/resume.pdf",
};

// The cards in the Socials section. `icon` is a key of ICONS in Socials.jsx.
export const socials = [
  { icon: "x", label: "X", note: "@dasSagnik1999", href: contact.twitter, external: true },
  { icon: "linkedin", label: "LinkedIn", note: "Sagnik Das", href: contact.linkedin, external: true },
  { icon: "gmail", label: "Gmail", note: "Send an email", href: `mailto:${contact.email}` },
  // One card for both numbers: each number is its own call link.
  {
    icon: "phone",
    label: "Phone",
    numbers: contact.phones.map((number) => ({ text: `${number.slice(0, 5)} ${number.slice(5)}`, href: `tel:+91${number}` })),
  },
  { icon: "resume", label: "Resume", note: "PDF", href: contact.resume, external: true },
];
