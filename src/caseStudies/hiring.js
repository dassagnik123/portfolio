// Case study 02: Keross, a recruitment and onboarding product, still a prototype. Same shape as customerSupport.js.
// Blocks: q, a, list, quote, image, flow, problem. **bold** is supported in a, list and quote. heading: the slide's label;
// title: its headline; anchor: the section's address, when it must stay as it was after a rename.
export const recruitmentCaseStudy = {
  title: "Helping hiring teams check the evidence behind an AI score",
  duration: "2 months",
  tags: ["Working prototype", "Design & frontend"],
  // Beside the duration, under the title: the prototype, which runs on demo data
  live: { text: "Try live prototype ↗", href: "https://recruitment-onboarding-alpha.vercel.app/hr" },
  story:
    "HR tracked applications across spreadsheets, email and documents. I designed and built a prototype that connects HR, interviewers and candidates through one shared record. AI helps reviewers find evidence in a résumé. People decide who moves forward and record why.",
  // Under the walkthrough: where to start in the prototype
  demoCaption:
    "In the prototype, open Applicants and select a candidate. Compare the match score with the evidence behind it.",
  overview: [
    { label: "Company", text: "Keross R&D" },
    { label: "Product", text: "Recruitment and onboarding" },
    { label: "Platform", text: "Three web portals for HR, interviewers and candidates" },
    { label: "Role", text: "UI design and frontend development" },
    { label: "Tools", text: "Figma and shadcn/ui" },
    { label: "Status", text: "Working prototype under development" },
  ],
  sections: [
    {
      heading: "The problem",
      title: "Where does this application stand?",
      blocks: [
        {
          type: "problem",
          text: "HR struggles to see where each application stands because a candidate’s progress is spread across a spreadsheet, an email thread and interview notes, resulting in candidates left waiting for updates about the next step.",
        },
        {
          type: "a",
          text: "HR had to piece together a candidate’s progress from a spreadsheet, an email thread and interview notes. Interviewers lacked a shared set of criteria. Candidates were left waiting for updates about the next step.",
        },
        {
          type: "a",
          text: "An AI match score alone couldn’t show HR what the system had found in a résumé. If a résumé left out a skill, how would a reviewer know whether to ask about it?",
        },
        // The story in six panels. The alt text reads out each panel's caption.
        {
          type: "image",
          src: "/case-studies/rec-story.webp",
          alt: "A six-panel comic of the recruitment and onboarding story. 1: Applications got lost in email and spreadsheets. 2: Three portals now share one candidate record. 3: AI highlights evidence and flags missing details. 4: A gap in the résumé becomes an interview question. 5: HR makes the decision and records why. 6: The new hire sees each step up to day one.",
          caption: "Follow one application from scattered records to an interview question, a decision and the first day.",
          wide: true, // the full width of the slide, so the panels' words can be read
        },
      ],
    },
    {
      heading: "The goal",
      title: "One record, a different view for each person",
      blocks: [
        {
          type: "a",
          text: "HR needed to see who was waiting for a decision. Interviewers needed to assess candidates independently. Candidates needed a clear next step, from application to onboarding, while internal notes stayed private.",
        },
      ],
    },
    {
      heading: "Research",
      title: "Who actually did the recruiting?",
      blocks: [
        {
          type: "a",
          text: "I spoke with HR and a recruiter about how the team hired people. I reviewed what interviewers received before a round and how they shared feedback afterwards. I also compared how other hiring products presented AI recommendations.",
        },
      ],
    },
    {
      heading: "Key insights",
      title: "Three findings shaped the workflow",
      blocks: [
        {
          type: "list",
          items: [
            "HR already handled recruiting. A separate recruiter portal would add a hand-off between tasks the same person performed.",
            "A missing detail on a résumé could mean the candidate simply hadn’t mentioned it. Reviewers needed to see where the evidence ended.",
            "Seeing a colleague’s assessment too early could influence an interviewer’s judgement. Each person needed space to score their own round first.",
          ],
        },
      ],
    },
    {
      heading: "The process",
      title: "How four planned portals became three",
      blocks: [
        {
          type: "a",
          text: "I initially gave recruiters a separate workspace. Mapping the hiring journey with HR and interviewers showed me that HR already owned those tasks. I moved them into the HR portal, removing a hand-off and an entire set of screens.",
        },
        {
          type: "flow",
          steps: [
            { title: "Map the journey", text: "Trace the steps from creating a job to the new hire’s first day." },
            { title: "Refine requirements", text: "Agree on who owns each step and what they need to see." },
            { title: "Review in Figma", text: "Walk through the screens with stakeholders and revise the flow." },
            { title: "Test the prototype", text: "Check navigation and spacing in the working interface." },
          ],
        },
      ],
    },
    {
      heading: "The design",
      title: "Three portals share one candidate record",
      blocks: [
        {
          type: "a",
          text: "HR manages jobs, reviews applications and tracks pending decisions. Interviewers see their assigned rounds and submit scorecards. Candidates can follow their application, read feedback HR has released and complete onboarding tasks.",
        },
        {
          type: "image",
          src: "/case-studies/rec-dashboard.png",
          alt: "The HR dashboard showing open jobs, applications, decisions pending and what needs action",
          caption: "Open roles, applications and pending decisions help HR see what needs attention next.",
        },
        {
          type: "a",
          text: "I used shadcn/ui components across all three portals. After building the interface, I brought 42 screens back into Figma so the design file reflected the working prototype.",
        },
        {
          type: "image",
          src: "/case-studies/rec-application.png",
          alt: "A candidate's application page with the interview details, what they submitted and a progress timeline",
          caption: "The timeline shows what the candidate submitted and what happens next. Internal notes stay private.",
        },
        {
          type: "image",
          src: "/case-studies/rec-onboarding.png",
          alt: "An onboarding page with a six-step progress bar, a task list with due dates and statuses, and the joining documents",
          caption: "After accepting an offer, the new hire can check due dates, task status and joining documents in one place.",
        },
      ],
    },
    {
      heading: "Key decisions",
      title: "How much should a reviewer trust a score?",
      blocks: [
        {
          type: "a",
          text: "**Use the same criteria throughout hiring** HR defines the requirements for each role and experience level, then decides which ones to check on the résumé and which to discuss in an interview. The job description, résumé review and interview scorecards all use that same set of criteria.",
        },
        {
          type: "image",
          src: "/case-studies/rec-criteria.png",
          alt: "The job setup screen for Senior Product Designer, listing eight points to look for and the interview rounds",
          caption: "Each requirement has a review stage, so interviewers know what to ask about.",
        },
        {
          type: "image",
          src: "/case-studies/rec-criteria-empty.png",
          alt: "The criteria step of a job configuration with no criteria yet, offering Add manually or Generate criteria with AI",
          caption: "HR can write criteria manually or ask AI for a first draft.",
        },
        {
          type: "image",
          src: "/case-studies/rec-criteria-ai.png",
          alt: "Nine criteria drafted by AI, each tagged AI draft, Required or Preferred and a stage, with a banner asking HR to review each one before saving",
          caption: "HR can edit each suggestion before approving and saving it.",
        },
        {
          type: "a",
          text: "**Show what the score leaves out** In the demo, one applicant scores 92 out of 100. That score covers five of six criteria. The résumé doesn’t mention HR technology experience, so the sixth criterion is marked Unknown and left out of the calculation. The interviewer can ask about it directly.",
        },
        {
          type: "a",
          text: "For each criterion, reviewers can inspect the status — Found, Partial or Unknown — and check the supporting quote and page number where available. If the system can’t calculate a score, the application stays visible for manual review.",
        },
        {
          type: "image",
          src: "/case-studies/rec-evidence.png",
          alt: "A candidate's résumé check showing each point as Found, Partial or Unknown with quotes, and a match score of 92 out of 100",
          caption: "A reviewer can trace the score back to the résumé and see which question still needs an answer.",
        },
        {
          type: "a",
          text: "**Keep the final decision with people** Interviewers submit their own scorecards before seeing colleagues’ feedback. HR reviews the assessments and records a reason for each decision. Candidates see only the feedback HR releases.",
        },
        {
          type: "image",
          src: "/case-studies/rec-decision.png",
          alt: "A candidate record showing three interviewers' scores side by side, their written feedback and a final decision panel",
          caption: "HR can compare submitted assessments side by side and document the reason for the final decision.",
        },
      ],
    },
    {
      heading: "Constraints & trade-offs",
      title: "Which decisions could HR make in bulk?",
      blocks: [
        {
          type: "a",
          text: "The project spanned two months, with roughly five days for design and AI-assisted testing. I used AI to speed up early drafts, reviewed the flows with stakeholders in Figma and continued checking the interactions as I built the prototype.",
        },
        {
          type: "a",
          text: "During screening, HR can apply one written reason to several applicants who share the same outcome. Interviews and offers stay individual so each candidate gets a separate review at those stages.",
        },
        {
          type: "a",
          text: "I locked job requirements after publication. HR loses the flexibility to edit criteria mid-process, but applicants are assessed against the requirements they saw when they applied.",
        },
      ],
    },
    {
      heading: "Validation & next steps",
      anchor: "impact", // the section was called Impact; links to #impact still land here
      title: "What the prototype let us check",
      blocks: [
        {
          type: "a",
          text: "Stakeholders reviewed the hiring flows during development. The prototype now supports a walkthrough from job setup to onboarding. Testing the working interface exposed navigation and spacing issues I’d missed in Figma.",
        },
        {
          type: "a",
          text: "The product hasn’t launched. My next test would be to give a reviewer a high match score with one unknown criterion and ask them to explain what the score covers and what they’d ask in the interview.",
        },
        {
          type: "a",
          text: "After launch, I’d track time to publish a job, review a résumé, reach a decision after an interview and complete onboarding after offer acceptance.",
        },
      ],
    },
    {
      heading: "What I learned",
      title: "A job title doesn’t always need its own portal",
      blocks: [
        {
          type: "a",
          text: "I initially mapped each role to a separate workspace. Once I followed the work, I could see where one person would have to switch portals just to finish the same task. I’d start the next project by mapping those hand-offs before drawing screens.",
        },
      ],
    },
  ],
  format: "page",
};
