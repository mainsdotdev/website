import { Clock, Document, Mitts, Passport, Pr } from "@/components/icons";

export const CHECKOUT_REVIEW_SKILL = "Checkout PR Review";

const RELEASE_TEAM = "Release team";
const NO_TEAM = "No team";

export const RELEASE_MATES = [
  {
    name: "Scout",
    role: "Pull request review",
    team: RELEASE_TEAM,
    avatar: "/mates/terminal-amber.webp",
    robot: "terminal-amber",
    accent: "#d58d51",
    ink: "light-dark(#85420f, #e6ad75)",
    instructions: "Review checkout changes. Flag retry and timeout cases, and suggest a test for each finding.",
    skills: [CHECKOUT_REVIEW_SKILL, "Regression Test Planning"],
    turns: [
      {
        request: "Review Checkout PR #184 before we merge. Can a payment retry charge someone twice?",
        lead: "I found one merge blocker.",
        reply: "If the first request succeeds but checkout times out, the retry uses a new idempotency key. The payment provider can treat it as a second charge.",
      },
      {
        request: "What should the regression test cover?",
        lead: "Simulate a timeout after the provider accepts the payment.",
        reply: "Retry the same checkout and verify that it reuses the original key and creates exactly one charge.",
      },
    ],
    result: "Checkout PR #184",
    details: "1 finding · Payment retries",
    status: "Ready to review",
    ResultIcon: Pr,
    chats: { title: "Checkout PR #184 review", subtitle: "Payment retries and timeouts", status: "Today" },
    memory: { title: "Checkout reviews", subtitle: "Keep retry and timeout cases in the review checklist.", status: "Private" },
    assignments: { title: "Review checkout changes", subtitle: "Flag merge blockers on PR #184.", status: "Ready to review" },
    routines: { title: "Review open pull requests", subtitle: "Mondays at 9 AM", status: "Active" },
  },
  {
    name: "Quill",
    role: "Launch writing",
    team: RELEASE_TEAM,
    avatar: "/mates/specialist-writer.webp",
    robot: "specialist-writer",
    accent: "#718dcc",
    ink: "light-dark(#395288, #a7bef3)",
    instructions: "Write for the people who use the product. Link each launch claim to the change that shipped.",
    skills: ["Release Note Drafting", "Changelog Formatting"],
    turns: [
      {
        request: "Draft a release note for Checkout PR #184 once the payment retry fix is ready.",
        lead: "Here’s the draft.",
        reply: "If checkout times out, you can retry the same payment without creating a duplicate charge.",
      },
      {
        request: "Keep it in the draft until the PR merges.",
        lead: "I linked the draft to PR #184.",
        reply: "The release note is ready to publish after the regression test passes and the PR merges.",
      },
    ],
    result: "Checkout release note.md",
    details: "Draft · PR #184",
    status: "Awaiting merge",
    ResultIcon: Document,
    chats: { title: "Release note for PR #184", subtitle: "Checkout retry fix", status: "Today" },
    memory: { title: "Launch copy", subtitle: "Lead with the user-facing change and link to the changelog.", status: "Team" },
    assignments: { title: "Draft the checkout release note", subtitle: "Link the draft to PR #184.", status: "Awaiting merge" },
    routines: { title: "Refresh the launch checklist", subtitle: "Thursdays at 10 AM", status: "Paused" },
  },
  {
    name: "Orbit",
    role: "Weekly reporting",
    team: RELEASE_TEAM,
    avatar: "/mates/metal-moss.webp",
    robot: "metal-moss",
    accent: "#91ac55",
    ink: "light-dark(#4a6326, #b4ca80)",
    instructions: "Summarize the week’s releases. Link the pull requests and call out anything still waiting for a decision.",
    skills: ["Weekly Release Recap", "Open PR Tracking"],
    turns: [
      {
        request: "Add Checkout PR #184 to the Friday recap. Where does it stand?",
        lead: "I added it under Open pull requests.",
        reply: "Scout flagged a duplicate-charge risk. The checkout change is waiting on a retry regression test.",
      },
      {
        request: "Check the merge status again before sending the recap.",
        lead: "I’ll check PR #184 at 4 PM on Friday.",
        reply: "The recap will show whether the fix shipped or what still needs review.",
      },
    ],
    result: "Weekly release recap",
    details: "Fridays at 4 PM · Includes PR #184",
    status: "Scheduled",
    ResultIcon: Clock,
    chats: { title: "Friday release recap", subtitle: "Checkout PR #184 status", status: "Today" },
    memory: { title: "Weekly recap format", subtitle: "List merged changes, open PRs, and decisions still needed.", status: "Team" },
    assignments: { title: "Track checkout for the recap", subtitle: "Verify the merge status of PR #184.", status: "In progress" },
    routines: { title: "Weekly release recap", subtitle: "Fridays at 4 PM", status: "Active" },
  },
] as const;

const INDEPENDENT_MATES = [
  {
    name: "Roam",
    role: "Travel planning",
    team: NO_TEAM,
    avatar: "/mates/specialist-travel.webp",
    robot: "specialist-travel",
    accent: "#37927d",
    ink: "light-dark(#217660, #77bea6)",
    instructions: "Plan trips around the traveler’s pace and interests. Group nearby stops and leave time for breaks and transfers.",
    skills: ["Weekend Itineraries", "Car-Free Routes"],
    turns: [
      {
        request: "Plan a car-free weekend in Lisbon with a museum and plenty of time outdoors.",
        lead: "I’d start with Belém on Saturday.",
        reply: "Pick one museum, then leave the afternoon for a walk along the waterfront. Spend Sunday morning in Alfama.",
      },
      {
        request: "Can you keep Sunday light? My flight leaves in the afternoon.",
        lead: "Breakfast and one viewpoint are enough for Sunday.",
        reply: "I’ll leave the late morning free so you can head to the airport without rushing.",
      },
    ],
    result: "Lisbon weekend plan",
    details: "2 days · Car-free",
    status: "Draft ready",
    ResultIcon: Passport,
    chats: { title: "A weekend in Lisbon", subtitle: "Belém, Alfama, and time for the airport", status: "Today" },
    memory: { title: "Travel pace", subtitle: "Plan one main stop a day and leave time to explore on foot.", status: "Private" },
    assignments: { title: "Plan a car-free Lisbon weekend", subtitle: "Include a museum and an easy departure day.", status: "Draft ready" },
    routines: { title: "Review upcoming trip plans", subtitle: "Wednesdays at 6 PM", status: "Active" },
  },
  {
    name: "Basil",
    role: "Recipes & meal planning",
    team: NO_TEAM,
    avatar: "/mates/specialist-kitchen.webp",
    robot: "specialist-kitchen",
    accent: "#c86257",
    ink: "light-dark(#a8493e, #e19384)",
    instructions: "Start with the ingredients on hand. Give clear quantities, practical substitutions, and cooking times.",
    skills: ["Pantry Recipes", "Scale a Recipe"],
    turns: [
      {
        request: "I have chickpeas, spinach, and canned tomatoes. What can I cook in 25 minutes?",
        lead: "Make a one-pot chickpea and spinach stew.",
        reply: "Soften garlic in olive oil, simmer the chickpeas and tomatoes for 15 minutes, then stir in the spinach until it wilts.",
      },
      {
        request: "Make it for two. What spices should I use?",
        lead: "Use a can each of chickpeas and chopped tomatoes.",
        reply: "Add half a teaspoon each of cumin and smoked paprika with the garlic. Finish with a squeeze of lemon.",
      },
    ],
    result: "Chickpea & spinach stew",
    details: "2 servings · 25 min",
    status: "Ready to cook",
    ResultIcon: Mitts,
    chats: { title: "Dinner from the pantry", subtitle: "One-pot chickpea and spinach stew", status: "Today" },
    memory: { title: "Weeknight dinners", subtitle: "Prefer vegetarian meals for two that take 30 minutes or less.", status: "Private" },
    assignments: { title: "Make a quick dinner for two", subtitle: "Use the chickpeas, spinach, and tomatoes on hand.", status: "Ready to cook" },
    routines: { title: "Plan three weeknight dinners", subtitle: "Sundays at 5 PM", status: "Active" },
  },
  {
    name: "Nova",
    role: "Science research",
    team: NO_TEAM,
    avatar: "/mates/specialist-research.webp",
    robot: "specialist-research",
    accent: "#7d9f44",
    ink: "light-dark(#557621, #b1cc7a)",
    instructions: "Explain science in everyday language. Use a simple diagram or demonstration when it helps make the idea clear.",
    skills: ["Plain-Language Explainers", "Science Reading Lists"],
    turns: [
      {
        request: "Explain why the Moon has phases. How does a crescent turn into a full Moon?",
        lead: "The Sun lights half the Moon throughout its orbit.",
        reply: "From Earth we see a sliver of that lit half at crescent and nearly all of it at full Moon. The angle changes as the Moon orbits us.",
      },
      {
        request: "Can I demonstrate that with things I have at home?",
        lead: "Use a lamp as the Sun and a ball as the Moon.",
        reply: "Hold the ball at arm’s length and turn slowly. Watch how much of its lit side you can see from each position.",
      },
    ],
    result: "Moon phases explainer",
    details: "Research note · At-home demonstration",
    status: "Ready to read",
    ResultIcon: Document,
    chats: { title: "Why the Moon changes shape", subtitle: "Lunar phases and a lamp-and-ball model", status: "Today" },
    memory: { title: "Science explanations", subtitle: "Start with the everyday explanation, then add a diagram or demonstration.", status: "Private" },
    assignments: { title: "Explain the phases of the Moon", subtitle: "Include a simple demonstration with household objects.", status: "Ready to read" },
    routines: { title: "Make a weekly astronomy reading list", subtitle: "Mondays at 8 AM", status: "Active" },
  },
] as const;

export const MATE_GROUPS = [
  { label: RELEASE_TEAM, mates: RELEASE_MATES },
  { label: NO_TEAM, mates: INDEPENDENT_MATES },
] as const;

export type Mate = (typeof MATE_GROUPS)[number]["mates"][number];

const [scout, quill, orbit] = RELEASE_MATES;

/** The release team's work on Checkout PR #184, one assignment per Mate. */
export const ASSIGNMENTS = [
  { mate: scout, title: "Flag the duplicate-charge risk", detail: "1 finding with a suggested regression test" },
  { mate: quill, title: "Draft the checkout release note", detail: "Linked to the payment retry fix" },
  { mate: orbit, title: "Check the merge status for Friday’s recap", detail: "Fridays at 4 PM" },
] as const;

/** The steps in Scout's checkout review skill. */
export const REVIEW_STEPS = [
  "Check payment retries and timeouts.",
  "Link each finding to the relevant file in the PR diff.",
  "Suggest a regression test for each finding.",
];

export const ROUTINES = [
  { title: "Weekly release recap", trigger: "Fridays at 4 PM", mode: "Work", state: "Active" },
  { title: "Review open pull requests", trigger: "Mondays at 9 AM", mode: "Code", state: "Active" },
  { title: "Draft checkout release notes", trigger: "Webhook on successful deployment", mode: "Work", state: "Dev build" },
];
