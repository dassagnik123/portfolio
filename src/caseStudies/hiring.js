// Case study 02: Keross, a recruitment and onboarding product, still a prototype. Same shape as customerSupport.js.
// Blocks: q, a, list, quote, image, flow. **bold** is supported in a, list and quote. heading: the slide's label; title: its headline.
export const recruitmentCaseStudy = {
  title: "Designing a hiring workflow where people make the final call",
  duration: "2 months",
  tags: ["Working prototype", "Design & frontend"],
  // Beside the duration, under the title: the prototype, which runs on demo data
  live: { text: "Try live prototype ↗", href: "https://recruitment-onboarding-alpha.vercel.app/hr" },
  story:
    "HR tracked candidates across spreadsheets, emails and documents. I designed and built a working prototype connecting HR, interviewers and candidates. AI can draft criteria and surface résumé evidence. People review that evidence and decide who moves forward.",
  // Under the walkthrough: where to start in the prototype
  demoCaption: "Open Applicants and review the evidence for one candidate.",
  overview: [
    { label: "Company", text: "Keross R&D" },
    { label: "Product", text: "Recruitment and onboarding" },
    { label: "Platform", text: "Three web portals: HR, interviewers and candidates" },
    { label: "Role", text: "UI design and frontend development" },
    { label: "Tools", text: "Figma and shadcn/ui" },
    { label: "Status", text: "Prototype under development" },
  ],
  sections: [
    {
      heading: "The problem",
      title: "Every candidate’s progress had to be pieced together",
      blocks: [
        {
          type: "a",
          text: "HR had to piece together each candidate’s progress. Interviewers lacked a shared way to assess applicants, and candidates had little visibility into what happened next. Introducing AI raised another question. How could a reviewer verify a recommendation?",
        },
        // The story in six panels. The alt text reads out each panel's caption.
        {
          type: "image",
          src: "/case-studies/rec-story.webp",
          alt: "A six-panel comic of the recruitment and onboarding story. 1: Applications got lost in email and spreadsheets. 2: Three portals now share one candidate record. 3: AI highlights evidence and flags missing details. 4: A gap in the résumé becomes an interview question. 5: HR makes the decision and records why. 6: The new hire sees each step up to day one.",
          caption: "The story in six panels.",
          wide: true, // the full width of the slide, so the panels' words can be read
        },
      ],
    },
    {
      heading: "The goal",
      title: "One clear view for HR, interviewers and candidates",
      blocks: [
        {
          type: "a",
          text: "Give HR a clear view of the pipeline, help interviewers evaluate candidates independently and let candidates follow their application from submission through onboarding.",
        },
      ],
    },
    {
      heading: "Research",
      title: "Learning from HR, interviewers and other hiring products",
      blocks: [
        {
          type: "a",
          text: "I spoke with HR and a recruiter, reviewed what interviewers received and how they shared feedback, and looked at how other hiring products handled evaluation and AI assistance.",
        },
      ],
    },
    {
      heading: "Key insights",
      title: "Three findings that shaped the product",
      blocks: [
        {
          type: "list",
          items: [
            "HR already handled recruiting in this team. I removed a separate recruiter portal and its extra hand-offs.",
            "A résumé can leave a skill unmentioned. Reviewers needed a way to distinguish missing evidence from a failed requirement.",
            "Interviewers needed to record their own assessment before seeing colleagues’ feedback.",
          ],
        },
      ],
    },
    {
      heading: "The process",
      title: "From the hiring journey to a working prototype",
      blocks: [
        {
          type: "a",
          text: "I mapped the hiring journey with HR and interviewers, refined the product requirements and used AI to speed up early design drafts. I reviewed the Figma screens with stakeholders, revised the flows and continued testing in the working prototype.",
        },
        {
          type: "flow",
          steps: [
            { title: "Map the journey", text: "With HR and interviewers." },
            { title: "Refine requirements", text: "AI sped up the early drafts." },
            { title: "Review in Figma", text: "With stakeholders, then revise the flows." },
            { title: "Test the prototype", text: "In the working interface." },
          ],
        },
      ],
    },
    {
      heading: "The design",
      title: "Three portals, one candidate record",
      blocks: [
        {
          type: "a",
          text: "HR can manage jobs, review applicants and track pending decisions. Interviewers submit scorecards for their rounds. Candidates see their application timeline, released feedback and onboarding tasks. Internal notes stay private.",
        },
        {
          type: "image",
          src: "/case-studies/rec-dashboard.png",
          alt: "The HR dashboard showing open jobs, applications, decisions pending and what needs action",
          caption: "HR dashboard: where every candidate is, and what needs action next.",
        },
        {
          type: "a",
          text: "I used shadcn/ui components across the portals. After implementation, I brought 42 screens back into Figma to keep the design file aligned with the working interface.",
        },
        {
          type: "image",
          src: "/case-studies/rec-application.png",
          alt: "A candidate's application page with the interview details, what they submitted and a progress timeline",
          caption: "Candidate portal: the application timeline and what was sent. Internal notes stay private.",
        },
        {
          type: "image",
          src: "/case-studies/rec-onboarding.png",
          alt: "An onboarding page with a six-step progress bar, a task list with due dates and statuses, and the joining documents",
          caption: "Onboarding: from offer to first day in the same place, each step with a due date and a status.",
        },
      ],
    },
    {
      heading: "Key decisions",
      title: "AI drafts and finds evidence. People decide.",
      blocks: [
        {
          type: "a",
          text: "**Define criteria once.** HR sets requirements for each role and experience level, then specifies whether to check them during résumé review or an interview. Job descriptions, résumé checks and scorecards reuse those criteria. HR reviews AI drafts before saving them.",
        },
        {
          type: "image",
          src: "/case-studies/rec-criteria.png",
          alt: "The job setup screen for Senior Product Designer, listing eight points to look for and the interview rounds",
          caption: "Criteria setup: one setup per role and level. Each point says where it’s checked.",
        },
        {
          type: "image",
          src: "/case-studies/rec-criteria-empty.png",
          alt: "The criteria step of a job configuration with no criteria yet, offering Add manually or Generate criteria with AI",
          caption: "Starting empty: HR can add criteria manually or ask AI to draft them.",
        },
        {
          type: "image",
          src: "/case-studies/rec-criteria-ai.png",
          alt: "Nine criteria drafted by AI, each tagged AI draft, Required or Preferred and a stage, with a banner asking HR to review each one before saving",
          caption: "AI drafts: nothing is saved until HR reviews, edits and approves each criterion.",
        },
        {
          type: "a",
          text: "**Make AI evidence easy to question.** Reviewers can inspect a supporting quote and page reference where evidence exists. Each criterion is marked Found, Partial or Unknown. Missing evidence prompts follow-up. If scoring is unavailable, the application stays visible for manual review.",
        },
        {
          type: "image",
          src: "/case-studies/rec-evidence.png",
          alt: "A candidate's résumé check showing each point as Found, Partial or Unknown with quotes, and a match score of 92 out of 100",
          caption: "Résumé evidence: each point shows a quote from the résumé. Missing information is Unknown, never a fail.",
        },
        {
          type: "a",
          text: "**Protect independent feedback.** Interviewers submit their own scorecards before seeing other assessments. HR records a reason for each decision. Candidates see feedback only after HR releases it.",
        },
        {
          type: "image",
          src: "/case-studies/rec-decision.png",
          alt: "A candidate record showing three interviewers' scores side by side, their written feedback and a final decision panel",
          caption: "Independent scorecards, then one decision, with a reason.",
        },
      ],
    },
    {
      heading: "Constraints & trade-offs",
      title: "About five days for design, in a two-month project",
      blocks: [
        {
          type: "a",
          text: "The project lasted about two months, with **roughly five days** for design and AI-assisted testing. I focused on the decisions that needed the most care.",
        },
        {
          type: "a",
          text: "HR can apply a shared reason to several screening decisions. Interviews and offers remain individual decisions. Once a job is published, its requirements are **locked** so candidates are assessed against the role they applied for.",
        },
      ],
    },
    {
      heading: "Impact",
      title: "A complete walkthrough, not yet launched",
      blocks: [
        {
          type: "a",
          text: "The prototype supports a complete walkthrough from job setup to onboarding. Stakeholders reviewed the flows during development. The product is still in development, so there are no launch results yet.",
        },
        {
          type: "a",
          text: "After launch, I’d measure time to publish a job, review a résumé, reach a decision after an interview and complete the steps between offer acceptance and joining.",
        },
      ],
    },
    {
      heading: "What I learned",
      title: "Knowing who did the recruiting removed a whole portal",
      blocks: [
        {
          type: "a",
          text: "Understanding who actually did the recruiting let me remove an entire portal. Testing the working interface also exposed navigation and spacing issues I’d missed in Figma.",
        },
      ],
    },
  ],
  format: "page",
};
