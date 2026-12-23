import { Armchair, BlackHole, Plan, Rocket, Suitcase, Sun } from "@/components/icons";
import { cn } from "@/lib/utils";

/*
 * The example pages on /atlas, and how a page's text is drawn. The covers are
 * the ones that come with the app, from public-domain collections.
 */

export type Icon = React.FC<React.SVGProps<SVGSVGElement>>;

export type AtlasPage = {
  id: string;
  title: string;
  Icon: Icon;
  tint: string;
  cover: string;
  /** Where the cover is cropped, from its top, in percent. */
  coverY: number;
  project: string;
  /** Markdown, line by line: `## `, `- `, `- [ ] `, `- [x] ` and `| a | b |`. */
  lines: readonly string[];
};

export const coverSrc = (id: string) => `/atlas/covers/${id}.webp`;
export const coverThumb = (id: string) => `/atlas/thumbs/${id}.webp`;

export const ATLAS_PAGES = {
  garden: {
    id: "garden",
    title: "Balcony garden",
    Icon: Sun,
    tint: "text-lime-400",
    cover: "nutmeg",
    coverY: 26,
    project: "Living Room",
    lines: [
      "Two planters get sun until about noon. Everything here has survived a forgotten weekend before.",
      "## What goes where",
      "| Planter | Plants | Water |",
      "| By the door | Basil, parsley, mint | Every morning |",
      "| Along the rail | Cherry tomatoes | Twice a day in July |",
      "| In the shade | Lettuce, chives | Every other day |",
      "## Before April",
      "- [x] Wash last year’s pots",
      "- [x] Start the tomatoes indoors",
      "- [ ] Order 40 liters of soil",
      "## Worth remembering",
      "Mint takes over, so it gets a pot of its own. The tomatoes did better once they were tied to the rail.",
    ],
  },
  kyoto: {
    id: "kyoto",
    title: "Kyoto in four days",
    Icon: Suitcase,
    tint: "text-sky-400",
    cover: "bridge-travelers",
    coverY: 62,
    project: "Trips & Things",
    lines: [
      "One neighborhood at a time, with the busy places early in the morning.",
      "## The plan",
      "| Day | Morning | Afternoon |",
      "| 1 | Fushimi Inari, before eight | Tofuku-ji |",
      "| 2 | Arashiyama bamboo grove | Tenryu-ji and the river |",
      "| 3 | Kiyomizu-dera | Gion on foot |",
      "| 4 | Nishiki Market | Philosopher’s Path |",
      "## Book ahead",
      "- [x] Room near Kyoto Station",
      "- [ ] Tea ceremony on day three",
      "- [ ] Seats on the train to Tokyo",
      "## Getting around",
      "Trains reach Inari and Arashiyama. The eastern temples are close enough to walk between.",
    ],
  },
  launch: {
    id: "launch",
    title: "Launch checklist",
    Icon: Rocket,
    tint: "text-orange-400",
    cover: "orbit-horizon",
    coverY: 48,
    project: "Work Stuff",
    lines: [
      "Release day is Thursday. Anything still open on Wednesday evening moves to the next one.",
      "## Before release",
      "- [x] Freeze new changes",
      "- [x] Upgrade from the last two versions",
      "- [ ] Read the release notes out loud",
      "- [ ] Check the download on a clean Mac",
      "## On the day",
      "| When | What | Who |",
      "| 9:00 | Publish the build | Release |",
      "| 9:30 | Update the site | Docs |",
      "| 11:00 | First look at crash reports | Support |",
      "## After",
      "- Keep the release channel open until Friday",
      "- Write down what surprised us",
    ],
  },
  retries: {
    id: "retries",
    title: "Why we retry once",
    Icon: Plan,
    tint: "text-blue-400",
    cover: "great-wave",
    coverY: 50,
    project: "Work Stuff",
    lines: [
      "Checkout retries a failed payment once, with the same idempotency key. This page keeps the reasons.",
      "## What we compared",
      "| Option | For | Against |",
      "| No retry | Simple | Lost orders on short outages |",
      "| One retry | Covers most timeouts | Up to four seconds longer |",
      "| Three retries | Covers longer outages | More load when things are down |",
      "## What we decided",
      "One retry after two seconds. The key stays the same, so nobody is charged twice.",
      "## Look again when",
      "- Timeouts go above one percent",
      "- The provider changes how long it keeps keys",
    ],
  },
  apartment: {
    id: "apartment",
    title: "The new apartment",
    Icon: Armchair,
    tint: "text-rose-400",
    cover: "sunlit-courtyard",
    coverY: 14,
    project: "Living Room",
    lines: [
      "Keys on the 3rd. The kitchen is the only room that needs work before the move.",
      "## Rooms",
      "| Room | Needs | By |",
      "| Kitchen | Paint, new shelves | Before the move |",
      "| Living room | Curtains, one good lamp | First month |",
      "| Bedroom | Nothing yet | No rush |",
      "## Measurements",
      "- Window wall: 3.4 m",
      "- Fridge space: 60 cm wide, 178 cm high",
      "- Stairwell: the sofa fits, standing up",
      "## To do",
      "- [x] Change the address with the bank",
      "- [ ] Ask about the parking space",
    ],
  },
  hubble: {
    id: "hubble",
    title: "How Hubble was fixed",
    Icon: BlackHole,
    tint: "text-violet-400",
    cover: "spacewalk",
    coverY: 40,
    project: "Rabbit Hole",
    lines: [
      "The first pictures came back blurred. Three years later, astronauts fixed the telescope in orbit.",
      "## What went wrong",
      "The main mirror was ground very precisely to slightly the wrong shape. Its edge was too flat by about a fiftieth of a hair’s width.",
      "## The repair",
      "| What | Detail |",
      "| When | December 1993 |",
      "| Spacewalks | Five |",
      "| Result | Sharp pictures by January |",
      "## Read next",
      "- The Deep Field, from 1995",
      "- What Webb sees that Hubble can’t",
    ],
  },
} satisfies Record<string, AtlasPage>;

const cells = (line: string) => line.split("|").slice(1, -1).map((cell) => cell.trim());

/** A page's text, sized from its own font size, so it works at any scale. */
export function PageBody({ lines, className }: { lines: readonly string[]; className?: string }) {
  const blocks: React.ReactNode[] = [];
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (line.startsWith("|")) {
      const rows = [];
      while (lines[index]?.startsWith("|")) rows.push(cells(lines[index++]));
      index -= 1;
      blocks.push(<PageTable key={index} rows={rows} />);
    } else if (line.startsWith("## ")) {
      blocks.push(
        <p key={index} className="mt-[1.3em] mb-[0.5em] text-[1.2em] leading-[1.4] font-semibold tracking-tight text-primary-50 first:mt-0">
          {line.slice(3)}
        </p>
      );
    } else if (line.startsWith("- [")) {
      const done = line[3] === "x";
      blocks.push(
        <p key={index} className={cn("mb-[0.35em] flex items-center gap-[0.7em]", done && "text-primary-400")}>
          <span
            className={cn(
              "grid size-[1.2em] shrink-0 place-items-center rounded-[0.3em]",
              done ? "bg-[#245ee5]" : "inset-ring inset-ring-primary-600"
            )}
          >
            {done && (
              <svg aria-hidden viewBox="0 0 12 12" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-[0.85em]">
                <path d="m2.5 6.3 2.4 2.4 4.6-5.2" />
              </svg>
            )}
          </span>
          {line.slice(6)}
        </p>
      );
    } else if (line.startsWith("- ")) {
      blocks.push(
        <p key={index} className="mb-[0.35em] flex gap-[0.8em] pl-[0.3em]">
          <span aria-hidden className="mt-[0.72em] size-[0.35em] shrink-0 rounded-full bg-primary-400" />
          {line.slice(2)}
        </p>
      );
    } else {
      blocks.push(<p key={index} className="mb-[0.6em]">{line}</p>);
    }
  }
  return <div className={cn("leading-[1.75] text-primary-200", className)}>{blocks}</div>;
}

function PageTable({ rows }: { rows: string[][] }) {
  return (
    <div
      style={{ gridTemplateColumns: `repeat(${rows[0].length}, minmax(0, auto))` }}
      className="my-[0.8em] grid overflow-hidden rounded-[0.7em] bg-primary-50/4"
    >
      {rows.flatMap((row, y) =>
        row.map((cell, x) => (
          <span
            key={`${y}-${x}`}
            className={cn(
              "px-[1em] py-[0.45em]",
              y === 0 ? "bg-primary-50/5 font-medium text-primary-50" : "border-t border-primary-50/6"
            )}
          >
            {cell}
          </span>
        ))
      )}
    </div>
  );
}
