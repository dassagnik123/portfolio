// My Design Lab: side projects I made with AI, all listed on playground.html. Previews are screenshots in
// public/playground/<image>.jpg. The home page's rolling row keeps its own copy (PLAYGROUND in index.html):
// change both.
const artifact = (id) => `https://claude.ai/artifact/${id}`;

export const playground = [
  { title: "Aurel", image: "aurel", href: artifact("9ockijuKJziKdz9VviHCTQ"), tags: ["3D Library", "Three.js", "Editorial"] },
  { title: "Trip Architect", image: "trip-architect", href: artifact("C6HvGEXeqY88yJ7G9acT8B"), tags: ["AI Travel Agent", "Trip Planning"] },
  { title: "NOVA — Your portfolio, explained", image: "nova", href: artifact("CgvRsFLDahnLBdgHqQB1pM"), tags: ["Dashboard", "AI Companion"] },
  { title: "ATMOS", image: "atmos", href: artifact("AARWQh3fUPpsKvk1diDEue"), tags: ["Weather", "Ambient Sound"] },
  { title: "Liquid Glass Player", image: "liquid-glass-player", href: artifact("YL77bRnj2mEcmfcCDbQGQ6"), tags: ["Music Player", "Mobile UI"] },
  { title: "AI Presence — Chaos → Formation → Clarity", image: "ai-presence", href: `${artifact("BEViEm4wJivNwFQMt96q3T")}#play-15dd8cd198dd`, tags: ["Motion", "Prototype"] },
  { title: "404 · The Little Companion", image: "little-companion", href: artifact("1qsoNENR3RCYznz3JJcY75"), tags: ["404 Page", "Illustration"] },
  { title: "ARES-01 — Mars Exploration Mission", image: "ares-01", href: "https://ares-01.vercel.app/", tags: ["Scroll Story", "Space"] },
  { title: "CALC-ADE", image: "calc-ade", href: "https://calc-ade.vercel.app/", tags: ["Game", "8-bit", "Maths"] },
  { title: "Into the unknown", image: "into-the-unknown", href: artifact("43Y3bWBSnbAn2aF9iPNBWb"), tags: ["Cinematic Intro", "Scroll-driven"] },
  { title: "The Awakening", image: "the-awakening", href: "https://nightline-mu.vercel.app/", tags: ["Interactive 3D", "Scroll Story"] },
  // Decision Log is left out for now; uncomment to show it again.
  // { title: "Decision Log", image: "decision-log", href: artifact("NDJpKniSsq2cE5Zroin3gN"), tags: ["Team Tool", "Projects"] },
  // { title: "Decision Log (with editing)", image: "decision-log-editing", href: artifact("5M1RiKjPRD5uDXp4pZYkFM"), tags: ["Team Tool", "Editing"] },
  // { title: "Decision Log — web app", image: "decision-log-app", href: "https://my-decision-log.vercel.app/", tags: ["Web App", "Sign-up needed"] },
];
