export const INTEGRATIONS = [
  { name: "GitHub", logo: "/github.png" },
  { name: "Linear", logo: "/linear.png" },
  { name: "Notion", logo: "/notion.png" },
  { name: "GitLab", logo: "/gitlab.png" },
  { name: "Jira", logo: "/jira.png" },
  { name: "Trello", logo: "/trello.png" },
  { name: "Slack", logo: "/slack.png" },
  { name: "Figma", logo: "/figma.png" },
  { name: "Sentry", logo: "/sentry.png" },
  { name: "Asana", logo: "/asana.png" },
] as const;

export const USE_CASES = [
  {
    title: "Keep everyday work moving with Pulse",
    description:
      "Schedule document digests, weekly reports, and plans with Pulse. Start with a template, choose when it runs, and let your agents take care of the recurring work.",
  },
  {
    title: "Learn by doing with Visualize",
    description:
      "Turn a question into something you can explore. Visualize brings interactive lessons, diagrams, and tools into your chat, so you can try an idea, see what changes, and learn as you go.",
  },
  {
    title: "Work with interactive apps alongside your agents",
    description:
      "Open MCP apps directly in Mains and interact with their interfaces alongside your chat. Let agents create a first draft, and keep working together in one place.",
  },
] as const;

/** Latest macOS .dmg builds from GitHub releases (update both when shipping a new version). */
export const MAINS_VERSION = "1.1.0";

export const MAINS_DOWNLOAD_DMG_URL =
  `https://github.com/mainsdotdev/mains/releases/download/v${MAINS_VERSION}/Mains-${MAINS_VERSION}-arm64.dmg`;
/** Intel (x64) build — offered as a secondary text link under the main download button. */
export const MAINS_DOWNLOAD_DMG_X64_URL =
  `https://github.com/mainsdotdev/mains/releases/download/v${MAINS_VERSION}/Mains-${MAINS_VERSION}-x64.dmg`;

/**
 * App Store listing for the iPhone companion app.
 *
 * `null` until the app is released: every App Store link and badge on the site
 * hides itself (or shows "Coming Soon") while this is unset. On release, set it
 * to the real listing, e.g. "https://apps.apple.com/app/id0000000000".
 */
export const MAINS_APP_STORE_URL: string | null = null;

/** Public beta for the iPhone companion app. */
export const MAINS_TESTFLIGHT_URL = "https://testflight.apple.com/join/2Q8HzGzu";

export const MAINS_GITHUB_REPO_URL = "https://github.com/mainsdotdev/mains";

/** The docs are their own site, not a route on this one. */
export const MAINS_DOCS_URL = "https://docs.mains.dev";

/**
 * The pill above the home page headline that points at what's new.
 *
 * `shortText` replaces `text` on narrow screens. Set the whole value to `null`
 * to hide the pill; point it at the next feature when there is one.
 */
export const HERO_ANNOUNCEMENT: {
  label: string;
  text: string;
  shortText: string;
  href: string;
} | null = {
  label: "New",
  text: "Bridge is in beta: sync across devices",
  shortText: "Bridge is in beta",
  href: "/bridge",
};

export type BridgeBillingInterval = "monthly" | "yearly";

/**
 * The Bridge plan as the hub defines it (`apps/bridge/src/plans.ts`): one tier,
 * billed monthly or yearly with the same limits.
 *
 * `prices` are USD per month for each billing interval. While a price is
 * `null` the pricing section says pricing is announced at launch, and while
 * `checkoutUrl` is `null` its button reads "Coming soon". Point `checkoutUrl`
 * at the account page once purchasing is live.
 */
export const BRIDGE_PLAN = {
  name: "Bridge",
  storage: "1 GB",
  maxFileSize: "50 MB",
  prices: { monthly: null, yearly: null } as Record<BridgeBillingInterval, number | null>,
  checkoutUrl: null as string | null,
};
