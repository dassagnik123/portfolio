// Case study 01: the customer support portal at Keross. Blocks: q (a decision worth asking about), a (a paragraph),
// list (items), quote, image, flow (steps). **bold** is supported in a, list and quote.
// Each section is a slide: its heading is the slide's label (and its name in the list of sections), its title the headline.
export const ticketDashboardCaseStudy = {
  title: "Helping developers spot tickets approaching their SLA deadlines",
  created: "16 February 2026",
  duration: "2 weeks",
  tags: ["Shipped", "Design & development"],
  story:
    "Developers handled customer tickets alongside their regular work. I first added a column showing how close each ticket was to its service-level agreement (SLA) deadline. They still had to hunt for urgent tickets. In two weeks, I designed and built a dashboard that put those tickets in front of them at login.",
  overview: [
    { label: "Company", text: "Keross R&D" },
    { label: "Platform", text: "Internal B2B web application" },
    { label: "Timeline", text: "One week for design and one for development" },
    { label: "Team", text: "Manager, team lead and me" },
    { label: "Tools", text: "Figma, HTML, CSS, JavaScript and jQuery, on existing company APIs" },
    { label: "Status", text: "In use by the development team" },
  ],
  sections: [
    {
      heading: "The problem",
      title: "Finding urgent tickets meant searching every page",
      blocks: [
        {
          type: "a",
          text: "A low-priority ticket could be minutes from its deadline. The portal showed priority and status, but developers had to search across pages and reapply filters to see what needed attention. Updating several tickets meant opening each one separately.",
        },
        // The story in six panels. The alt text reads out each panel's caption.
        {
          type: "image",
          src: "/case-studies/cs-story.webp",
          alt: "A six-panel comic of a developer using the support portal. 1: I opened tickets one by one to check deadlines. 2: SLA flags made urgent tickets easier to spot. 3: But every shift, I had to reset the filters. 4: Now I see my five most urgent tickets at login. 5: Unclaimed tickets have their own list. 6: I can update several tickets in one go.",
          caption: "The story in six panels.",
          wide: true, // the full width of the slide, so the panels' words can be read
        },
      ],
    },
    {
      heading: "The goal",
      title: "Know what to open next, as soon as they sign in",
      blocks: [
        {
          type: "a",
          text: "Help developers decide what to work on next as soon as they sign in, then let them update several tickets together.",
        },
        {
          type: "flow",
          steps: [
            { title: "Sign in", text: "The dashboard is the first screen." },
            { title: "See what’s next", text: "The most urgent tickets, at the top." },
            { title: "Update together", text: "Change several tickets at once." },
          ],
        },
      ],
    },
    {
      heading: "Research",
      title: "Starting with the developers who handled the tickets",
      blocks: [
        {
          type: "a",
          text: "I spoke informally with three developers who handled support tickets and reviewed the requirements with my team lead. I also drew on my own experience using internal tools.",
        },
      ],
    },
    {
      heading: "Key insights",
      title: "Three things slowed developers down",
      blocks: [
        {
          type: "list",
          items: [
            "**Priority alone** couldn’t tell developers how much time was left.",
            "Filters **disappeared on refresh**, so finding urgent tickets became a recurring task.",
            "Routine status and assignment changes took repeated trips into individual tickets.",
          ],
        },
      ],
    },
    {
      heading: "The process",
      title: "An SLA column helped, once they found the row",
      blocks: [
        { type: "q", text: "Why wasn’t an SLA column enough?" },
        {
          type: "a",
          text: "I added an SLA status to each row so developers could assess urgency without opening a ticket: Safe, Warning, Danger, About to breach or Breached. That helped once they found the right row. They still had to search the table, and refreshing the page erased their filters.",
        },
        {
          type: "image",
          src: "/case-studies/cs-ticket-list.png",
          alt: "Redesigned ticket list with an SLA Status column as the leftmost field",
          caption: "First iteration: developers could read urgency once they found the ticket.",
        },
        {
          type: "a",
          text: "I moved the most time-sensitive tickets to the dashboard. For routine updates, I added checkboxes and a shared action menu so developers could change status or assignment in bulk.",
        },
        {
          type: "image",
          src: "/case-studies/cs-bulk-actions.png",
          alt: "Ticket list with a Take Action menu open, showing Change Status and Assign as bulk actions applied to several selected rows",
          caption: "Bulk actions: select several tickets, then change their status or assignment together.",
        },
      ],
    },
    {
      heading: "The solution",
      title: "A dashboard that opens with the most urgent tickets",
      blocks: [
        {
          type: "a",
          text: "The dashboard opens with two queues. Each shows up to five tickets and links to the full list.",
        },
        {
          type: "image",
          src: "/case-studies/cs-dashboard.png",
          alt: "Dashboard showing SLA-at-risk and unassigned ticket tables, workload stat tiles, and a ticket status breakdown, all visible at login",
          caption: "Shipped dashboard: the most urgent tickets appear at login.",
        },
        {
          type: "list",
          items: [
            "**SLA at risk** shows the signed-in developer’s most urgent tickets.",
            "**Unassigned tickets** surfaces tickets across projects that still need an owner.",
          ],
        },
        {
          type: "image",
          src: "/case-studies/cs-sla-at-risk.png",
          alt: "SLA At Risk queue listing five tickets ordered by SLA status, from About to breach to Warning",
          caption: "SLA at risk: the signed-in developer’s five most urgent tickets, ordered by SLA status.",
        },
        {
          type: "image",
          src: "/case-studies/cs-unassigned.png",
          alt: "Unassigned Ticket queue listing five unassigned tickets with SLA status and priority",
          caption: "Unassigned tickets: tickets across projects that still need an owner, with their SLA status and priority.",
        },
        {
          type: "a",
          text: "Workload summaries and charts sit below the queues so developers can act before reviewing the wider picture.",
        },
      ],
    },
    {
      heading: "Key decisions",
      title: "Five tickets, ranked by deadline risk",
      blocks: [
        {
          type: "a",
          text: "**Why five tickets?** A short list keeps the next few actions visible. The full table remains available for a wider review.",
        },
        {
          type: "a",
          text: "**Why rank by deadline risk?** A low-priority ticket can still be close to a breach. I used SLA status first, then priority within the Warning and Safe groups.",
        },
      ],
    },
    {
      heading: "Constraints & trade-offs",
      title: "No SLA API, and a two-week window",
      blocks: [
        {
          type: "a",
          text: "There was **no dedicated SLA API**. I used the ticket creation time, configured SLA duration and current time to calculate status in the application. The queues update when dashboard data refreshes.",
        },
        {
          type: "a",
          text: "I also considered saving individual filters. That approach could add data requests and still leave developers responsible for setting up their own view. The dashboard gave everyone a useful starting point within the two-week window.",
        },
      ],
    },
    {
      heading: "Impact",
      title: "In use by the development team",
      blocks: [
        {
          type: "a",
          text: "The development team uses the redesigned portal. Developers reported that urgent tickets were easier to find and track.",
        },
        { type: "quote", text: "“Right now, it’s easy to track the ticket.”" },
        {
          type: "a",
          text: "We didn’t have analytics to determine whether breach rates or resolution times changed.",
        },
      ],
    },
    {
      heading: "What I learned",
      title: "From “How urgent?” to “Which one first?”",
      blocks: [
        {
          type: "a",
          text: "My first version answered “How urgent is this ticket?” The dashboard answered “Which ticket should I open first?”",
        },
      ],
    },
  ],
  format: "page",
};
