import type { Profile } from "./schema";

export const profile = {
  isSample: false,
  name: "Nitish Kumar Kushwaha",
  initials: "NK",
  role: "SDE + AI · Forward Deployed Engineer · Product",
  tagline:
    "I take a product from the requirement to production: full-stack engineering, applied AI, and the integrations customers actually use.",
  location: "India · open to relocation",
  availability: "Open to full-time SDE, FDE, and product roles",
  email: "nitish.kumar.cse2026@gmail.com",
  phone: "+91 8318153677",
  resume: { href: "/nitish-kushwaha-sde-resume.pdf", filename: "nitish-kushwaha-sde-resume.pdf" },
  links: [
    { id: "github", label: "GitHub", href: "https://github.com/nitishkumarkushwaha21", icon: "github", handle: "github.com/nitishkumarkushwaha21" },
    { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/nitishkumar2026/", icon: "linkedin", handle: "in/nitishkumar2026" },
    { id: "leetcode", label: "LeetCode", href: "https://leetcode.com/u/nitishkumarkushwaha/", icon: "trophy", handle: "leetcode/nitishkumarkushwaha" },
    { id: "resume-sde", label: "SDE + AI résumé", href: "/nitish-kushwaha-sde-resume.pdf", icon: "file", handle: "PDF" },
    { id: "resume-fde", label: "FDE résumé", href: "/nitish-kushwaha-fde-resume.pdf", icon: "file", handle: "PDF" },
    { id: "email", label: "Email", href: "mailto:nitish.kumar.cse2026@gmail.com", icon: "mail", handle: "nitish.kumar.cse2026@gmail.com" },
  ],
  integrations: {
    leetcode: { username: "nitishkumarkushwaha" },
    github: { username: "nitishkumarkushwaha21" },
  },
  hero: {
    eyebrow: "Software Developer 1 · Bigintsolutions",
    diagramProject: "payments",
    traceLabel: "Checkout · INR or USD",
  },
  seo: {
    title: "Nitish Kumar Kushwaha — SDE, AI, FDE",
    description:
      "Software developer shipping full-stack products, applied AI, and forward-deployed integrations. Based in India, open to relocation.",
    keywords: [
      "Nitish Kumar Kushwaha",
      "software developer",
      "SDE",
      "applied AI",
      "forward deployed engineer",
      "FDE",
      "full-stack",
      "product engineer",
    ],
  },
  about: [
    "Software Developer 1 at Bigintsolutions. I scope client requirements, build the full stack, wire payments and AI into the product, and own the deploy and the production debug.",
    "B.Tech in Computer Science and Engineering at IIIT Ranchi (2022–2026, CGPA 7.83). CBSE Class XII 93% and Class X 93.8% at Army Public School, Prayagraj.",
  ],
} satisfies Profile;
