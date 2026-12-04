export type ResumeRoleId = "sde" | "fde";

export type ResumeRole = {
  id: ResumeRoleId;
  label: string;
  headline: string;
  pdf: { href: string; filename: string };
  /** Role-specific lines. The jobs, education, and skills below are shared. */
  focus: string[];
};

/** Two framings of one record. The jobs and skills live in the other content files. */
export const resumeRoles: Record<ResumeRoleId, ResumeRole> = {
  sde: {
    id: "sde",
    label: "SDE",
    headline: "I build full-stack products and ship them to production.",
    pdf: { href: "/nitish-kushwaha-sde-resume.pdf", filename: "nitish-kushwaha-sde-resume.pdf" },
    focus: [
      "1,000+ commits across about 7 months on the production apps, on a 6-person team.",
      "Shipped features on Haziram, used by 4,000+ workers across 200+ companies.",
      "AlgoNote: 33 REST endpoints across 3 services, behind one API gateway.",
      "LeetCode: 430+ problems solved, 1,799 rating, 40+ contests.",
    ],
  },
  fde: {
    id: "fde",
    label: "FDE",
    headline: "I turn client requirements into shipped integrations and AI workflows.",
    pdf: { href: "/nitish-kushwaha-fde-resume.pdf", filename: "nitish-kushwaha-fde-resume.pdf" },
    focus: [
      "₹10L+ processed through Razorpay and Cashfree, with the price resolved on the server.",
      "Shipped Cashfree in one day. The fault was the gateway, so no application code changed.",
      "The marketing site produced its first corporate lead within 3 days of launch.",
      "A chat-based video editor cut internal editing from 6–8 hours to 2–3 hours.",
      "Evaluated ElevenLabs against OpenAI transcription for a voice food-ordering client.",
    ],
  },
};
