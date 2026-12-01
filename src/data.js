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
  // Hidden for now: remove `hidden` to show the Resume tile again.
  { icon: "resume", label: "Resume", note: "PDF", href: contact.resume, external: true, hidden: true },
];

// The projects shown in the Work section. `slug` is the case study address (#/case-study/<slug>).
export const projects = [
  {
    slug: "customer-support",
    badge: "Customer support",
    // The card heading: the problem statement, short. `title` is the full headline of the case study.
    heading: "Agents couldn't see which tickets were about to breach",
    title: "Agents couldn't see which tickets were about to breach — so I made urgency impossible to miss",
    image: "/projects/cs-dashboard.png",
    video: "/projects/customer-support-walkthrough.mp4",
    videoRatio: "1440 / 1024",
    imageAlt: "Support dashboard with SLA-at-risk and unassigned ticket queues, workload tiles and status charts",
    tags: ["UI/UX", "Dashboard", "Customer Support"],
  },
  {
    slug: "hiring",
    badge: "HR tech",
    heading: "Hiring was scattered across docs, sheets and email",
    title: "One place to run hiring, with AI that helps and people who decide",
    image: "/projects/rec-dashboard.png",
    video: "/projects/keross-walkthrough.mp4",
    videoRatio: "16 / 9",
    imageAlt: "Keross recruitment dashboard showing open roles, candidates by stage and upcoming interviews",
    tags: ["HR Tech", "AI Workflow", "UI/UX"],
  },
];
