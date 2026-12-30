// Case study 01: the customer support portal at Keross. Blocks: q (a sub-heading), a (a paragraph),
// list (items), quote, image, flow (steps), problem (the problem in one sentence, on a card). **bold** is supported in a, list and quote; an a that starts with
// **bold** sets it as a sub-heading over the rest. Each section is a slide: its heading is the slide's label
// (and its name in the list of sections), its title the headline.
export const ticketDashboardCaseStudy = {
  title: "Helping developers decide which ticket to open first",
  created: "16 February 2026",
  duration: "2 weeks",
  tags: ["Shipped", "Design & development"],
  story:
    "A low-priority ticket could be minutes from missing its deadline. My first design showed deadlines, but urgent tickets could still hide deep in the queue. I designed and built a dashboard that shows developers their five most urgent tickets at sign-in.",
  // Under the walkthrough
  demoCaption: "See how a developer spots a ticket at risk and finds work that still needs an owner.",
  overview: [
    { label: "Company", text: "Keross R&D" },
    { label: "Platform", text: "Internal B2B web application" },
    { label: "Timeline", text: "One week for design and one for development" },
    { label: "Team", text: "My manager, my team lead and I" },
    { label: "Tools", text: "Figma, HTML, CSS, JavaScript, jQuery and existing company APIs" },
    { label: "Status", text: "In use by the development team" },
  ],
  sections: [
    {
      heading: "The problem",
      title: "Which ticket was closest to its deadline?",
      blocks: [
        {
          type: "problem",
          text: "Developers struggle to find the ticket closest to its SLA deadline because the queue shows only priority and status, not time left on the SLA, resulting in urgent tickets hiding deep in the queue, sometimes minutes from an SLA breach.",
        },
        {
          type: "a",
          text: "At Keross, developers handled support tickets alongside their development work. Each ticket had a deadline under its service-level agreement (SLA). The queue showed priority and status, but neither told developers which deadline was closest.",
        },
        {
          type: "a",
          text: "Finding that ticket meant paging through the list, applying filters and opening individual records. A refresh cleared the filters. Even a routine change, like reassigning several tickets, meant opening each one.",
        },
        // The story in six panels. The alt text reads out each panel's caption.
        {
          type: "image",
          src: "/case-studies/cs-story.webp",
          alt: "A six-panel comic of a developer using the support portal. 1: I opened tickets one by one to check deadlines. 2: SLA flags made urgent tickets easier to spot. 3: But every shift, I had to reset the filters. 4: Now I see my five most urgent tickets at login. 5: Unclaimed tickets have their own list. 6: I can update several tickets in one go.",
          caption: "A developer’s shift, from checking individual deadlines to acting on a short list.",
          wide: true, // the full width of the slide, so the panels' words can be read
        },
      ],
    },
    {
      heading: "The goal",
      title: "Make the next action clear at login",
      blocks: [
        {
          type: "a",
          text: "Developers should be able to start work without rebuilding their queue every time they sign in.",
        },
        {
          type: "flow",
          steps: [
            { title: "Sign in", text: "Open directly on the dashboard." },
            { title: "Choose a ticket", text: "See which deadlines need attention first." },
            { title: "Update several tickets", text: "Change a status or assignment once for the whole selection." },
          ],
        },
      ],
    },
    {
      heading: "Research",
      title: "How developers worked through the queue",
      blocks: [
        {
          type: "a",
          text: "I spoke informally with three developers who handled support tickets and reviewed the requirements with my team lead. I focused on two parts of their routine — how they picked the first ticket and what they had to repeat for the next one.",
        },
      ],
    },
    {
      heading: "Key insights",
      title: "Three things slowed them down",
      blocks: [
        {
          type: "list",
          items: [
            "A ticket’s priority could stay the same while its deadline drew closer.",
            "A page refresh erased the work developers had done to narrow the list.",
            "Applying the same change to several tickets meant repeating the same steps.",
          ],
        },
      ],
    },
    {
      heading: "The process",
      title: "The first fix depended on finding the right row",
      blocks: [
        { type: "q", text: "Making urgency visible" },
        {
          type: "a",
          text: "I added an SLA status column to the ticket list. Each row showed one of five states — Safe, Warning, Danger, About to breach or Breached. Developers could now check urgency without opening a ticket.",
        },
        {
          type: "image",
          src: "/case-studies/cs-ticket-list.png",
          alt: "Redesigned ticket list with an SLA Status column as the leftmost field",
          caption: "The first column shows how close each ticket is to its SLA deadline.",
        },
        {
          type: "a",
          text: "The column helped with the ticket in front of you. It couldn’t tell you that a ticket on another page was about to breach. I kept the column for detailed review and moved the most urgent work to the login screen.",
        },
        {
          type: "a",
          text: "I also added checkboxes and a shared action menu so developers could select several tickets and update them together.",
        },
        {
          type: "image",
          src: "/case-studies/cs-bulk-actions.png",
          alt: "Ticket list with a Take Action menu open, showing Change Status and Assign as bulk actions applied to several selected rows",
          caption: "Select tickets, then use Take Action to change their status or assign them together.",
        },
      ],
    },
    {
      heading: "The solution",
      title: "Two queues give developers a place to start",
      blocks: [
        {
          type: "a",
          text: "The dashboard separates a developer’s own tickets from work that still needs an owner. Each queue shows up to five items and links to the full list.",
        },
        {
          type: "image",
          src: "/case-studies/cs-dashboard.png",
          alt: "Dashboard showing SLA-at-risk and unassigned ticket tables, workload stat tiles, and a ticket status breakdown, all visible at login",
          caption: "The two queues appear above the workload summaries and status charts.",
        },
        {
          type: "list",
          items: [
            "SLA at risk shows the signed-in developer’s tickets with the most pressing deadlines.",
            "The Unassigned tickets queue collects work that still needs an owner across projects.",
          ],
        },
        {
          type: "image",
          src: "/case-studies/cs-sla-at-risk.png",
          alt: "SLA At Risk queue listing five tickets ordered by SLA status, from About to breach to Warning",
          caption: "Tickets at the greatest risk of missing their deadlines rise to the top of the list.",
        },
        {
          type: "image",
          src: "/case-studies/cs-unassigned.png",
          alt: "Unassigned Ticket queue listing five unassigned tickets with SLA status and priority",
          caption: "SLA status and priority appear together so developers can judge which ticket to claim.",
        },
        {
          type: "a",
          text: "I placed the charts below the queues. Developers can act on a deadline first and review the wider workload afterwards.",
        },
      ],
    },
    {
      heading: "Key decisions",
      title: "What earned a place at the top?",
      blocks: [
        {
          type: "a",
          text: "**Why stop at five tickets?** A filtered list could still fill several pages. I chose five per queue to keep the next few actions in view. The trade-off is that developers need the full list to see everything at risk. Five was a starting assumption I’d test with a busier queue.",
        },
        {
          type: "a",
          text: "**Why rank by deadline risk?** A low-priority ticket due in minutes may need attention before a high-priority one due later. I sorted by SLA status first and used priority within the Warning and Safe groups.",
        },
      ],
    },
    {
      heading: "Constraints & trade-offs",
      title: "Working with the data we had",
      blocks: [
        {
          type: "a",
          text: "We had two weeks and no dedicated SLA API. I calculated each ticket’s status in the application using its creation time, the configured SLA duration and the current time. The queues update when the dashboard data refreshes.",
        },
        {
          type: "a",
          text: "I considered saving each developer’s filters. That could add data requests and would still require everyone to set up a view. A shared dashboard gave the team a useful starting point on the first visit.",
        },
      ],
    },
    {
      heading: "Impact",
      title: "Developers found urgent tickets easier to track",
      blocks: [
        {
          type: "a",
          text: "The team uses the redesigned portal. Developers told us it was easier to find and track time-sensitive tickets.",
        },
        { type: "quote", text: "“Right now, it’s easy to track the ticket.”" },
        {
          type: "a",
          text: "We didn’t have analytics to measure changes in breach rates or resolution times. I’d start by measuring how long it takes to identify the most urgent ticket after signing in, then track missed deadlines and the time spent on repeat updates.",
        },
      ],
    },
    {
      heading: "What I learned",
      title: "From “How urgent?” to “Which one first?”",
      blocks: [
        {
          type: "a",
          text: "I started by improving a single row in a table. The bigger opportunity was deciding which rows developers should see first. Next time, I’d ask someone to pick their first task from a full queue before I designed the controls.",
        },
      ],
    },
  ],
  format: "page",
};
