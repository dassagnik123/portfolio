// Site content.
export const contact = {
  email: "dassagnikdas1999@gmail.com",
  linkedin: "https://www.linkedin.com/in/sagnik-das-42b6261a3",
  twitter: "https://x.com/dasSagnik1999",
  resume: "/Sagnik_das_Design_engineer.pdf",
  phones: ["7595895302", "8617240715"],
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

// The projects shown in the Work section. `slug` is the case study address (#/case-study/<slug>).
export const projects = [
  {
    slug: "customer-support",
    title: "Agents couldn't see which tickets were about to breach — so I made urgency impossible to miss",
    image: "/projects/cs-dashboard.png",
    video: "/projects/customer-support-walkthrough.mp4",
    videoRatio: "1440 / 1024",
    imageAlt: "Support dashboard with SLA-at-risk and unassigned ticket queues, workload tiles and status charts",
    tags: ["UI/UX", "Dashboard", "Customer Support"],
  },
  {
    slug: "hiring",
    title: "One place to run hiring, with AI that helps and people who decide",
    image: "/projects/rec-dashboard.png",
    video: "/projects/keross-walkthrough.mp4",
    videoRatio: "16 / 9",
    imageAlt: "Keross recruitment dashboard showing open roles, candidates by stage and upcoming interviews",
    tags: ["HR Tech", "AI Workflow", "UI/UX"],
  },
];

// Work experience, newest first.
export const experience = [
  {
    role: "Software Engineer, Level 2",
    company: "Keross R&D",
    dates: "Apr 2025 – Oct 2026",
    points: [
      "Redesigned and rebuilt the customer support dashboard and ticket list: clearer hierarchy, simpler filters, fewer steps to resolve a ticket.",
      "Designed and built tender-management and digital-signature flows that turn multi-step work into clear journeys.",
      "Built HRMS portals (exams, onboarding, training, appraisal, exit) in Next.js, React and TypeScript.",
    ],
  },
  {
    role: "Software Engineer, Level 1",
    company: "Keross R&D",
    dates: "Nov 2022 – Apr 2025",
    points: ["Took on more frontend ownership across HRMS and dashboard products, building reusable UI components."],
  },
  {
    role: "Software Engineer Intern",
    company: "Keross R&D",
    dates: "Mar 2022 – Nov 2022",
    points: ["Built applications using HTML, CSS and JavaScript, connected to the company's internal APIs, with the guidance of senior engineers."],
  },
];

// 5 to 9: what I do off the clock. The text is from the earlier site; the photos are in
// public/personal/<hobby>/thumbs/<n>.jpg. x and y are the position of a photo's top-left corner in %
// of the board, w its width in %, rot its tilt in degrees; `round` makes it a circle.
export const personal = {
 lead: "When I’m not designing or coding, I’m probably trying a new recipe, getting lost in a painting, watching cricket, or going down an anime rabbit hole.",
sub: "There’s usually music playing somewhere, a half-finished travel plan in my notes, and a new idea I’m probably overthinking.",
  photos: [
    { hobby: "Travel", n: 1, x: 2, y: 5, w: 17, rot: -5 },
    { hobby: "Anime", n: 2, x: 21, y: 3, w: 17, rot: 3 },
    { hobby: "Cooking", n: 3, x: 40, y: 7, w: 17, rot: -3 },
    { hobby: "Travel", n: 4, x: 59, y: 4, w: 17, rot: 5 },
    { hobby: "Anime", n: 5, x: 79, y: 6, w: 17, rot: -4 },
    { hobby: "Cooking", n: 1, x: 8, y: 52, w: 17, rot: 4 },
    { hobby: "Painting", n: 1, x: 28, y: 50, w: 17, rot: -4 },
    { hobby: "Sports & Gaming", n: 1, x: 48, y: 54, w: 17, rot: 3 },
    { hobby: "Painting", n: 2, x: 68, y: 51, w: 15, rot: 0, round: true },
  ],
};

// Every personal photo (public/personal/<folder>/<n>.jpg, small copy in .../thumbs/<n>.jpg), mixed so the
// hobbies are mixed together in the album.
const albums = [
  { label: "Travel", folder: "travel", count: 16 },
  { label: "Cooking", folder: "cooking", count: 6 },
  // painting/5.jpg is the same picture as painting/2.jpg, so it is skipped.
  { label: "Painting", folder: "painting", count: 6, skip: [5] },
  { label: "Anime", folder: "anime", count: 17 },
  { label: "Sports & Gaming", folder: "sports-gaming", count: 9 },
];

export const allPhotos = (() => {
  const lists = albums.map(({ label, folder, count, skip = [] }) =>
    Array.from({ length: count }, (_, i) => i + 1)
      .filter((n) => !skip.includes(n))
      .map((n) => ({ label, src: `/personal/${folder}/${n}.jpg`, thumb: `/personal/${folder}/thumbs/${n}.jpg` })),
  );
  const mixed = [];
  for (let i = 0; lists.some((l) => i < l.length); i++) lists.forEach((l) => l[i] && mixed.push(l[i]));
  return mixed;
})();
