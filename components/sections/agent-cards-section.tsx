"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LayoutGroup, motion } from "framer-motion";
import {
  AntigravityColor,
  ArrowRight,
  BrowserCursor,
  Check,
  ChevronLeft,
  ChevronRight,
  ClaudeMark,
  Cursor,
  Document,
  Figma,
  Gallery,
  Github,
  Gpt,
  Layers,
  Linear,
  Mains,
  OpenCode,
  Pi,
  Pr,
  ProjectFolder,
  Review,
  Slack,
} from "@/components/icons";
import { IsometricArt, type IsometricArtName } from "@/components/isometric-art";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { FADE_IN_UP } from "@/lib/animations";
import { MAINS_DOCS_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

/*
 * "There's an agent for that", after Raycast's extension store: tabs for the
 * agents Mains runs and the tools they can reach, over a row of tinted cards
 * that runs off the right edge of the page. Each card shows a glimpse of the
 * agent or tool at work. The tints are the brand colors the app uses
 * (`--color-claude`, `--color-codex`, …).
 */

type IconComponent = React.FC<React.SVGProps<SVGSVGElement>>;

type Card = {
  name: string;
  description: string;
  Icon: IconComponent;
  iconClassName?: string;
  /** The brand color the card is washed with. */
  tint: string;
  preview: React.ReactNode;
};

type Shelf = {
  id: string;
  label: string;
  cards: readonly Card[];
  more: { label: string; href: string; art: IsometricArtName };
};

function PreviewRow({
  Icon,
  iconClassName,
  className,
  children,
}: {
  Icon: IconComponent;
  iconClassName?: string;
  className?: string;
  children: string;
}) {
  return (
    <div className={cn("flex items-center gap-2 text-xs text-primary-300", className)}>
      <Icon className={cn("size-3.5 shrink-0 text-primary-200", iconClassName)} />
      <span className="truncate">{children}</span>
    </div>
  );
}

/** A prompt, what came of it, and the model it ran on, as the composer shows them. */
function RunPreview({
  prompt,
  result,
  model,
  Icon,
  iconClassName,
}: {
  prompt: string;
  result: string;
  model: string;
  Icon: IconComponent;
  iconClassName?: string;
}) {
  return (
    <>
      <div className="ml-auto w-fit max-w-full rounded-xl bg-primary-50/7 px-2.5 py-1.5 text-xs leading-snug text-primary-100">
        {prompt}
      </div>
      <PreviewRow Icon={Check} className="mt-3">
        {result}
      </PreviewRow>
      <PreviewRow Icon={Icon} iconClassName={iconClassName} className="mt-2">
        {model}
      </PreviewRow>
    </>
  );
}

/** Tool calls the way a chat lists them: the tool's mark, then what it did. */
function ToolPreview({ Icon, rows }: { Icon: IconComponent; rows: readonly string[] }) {
  return (
    <div className="space-y-2">
      {rows.map((row) => (
        <PreviewRow key={row} Icon={Icon}>
          {row}
        </PreviewRow>
      ))}
    </div>
  );
}

function SkillPreview({ name, prompt }: { name: string; prompt: string }) {
  return (
    <p className="text-xs leading-relaxed text-primary-300">
      <span className="text-primary-50">${name}</span> {prompt}
    </p>
  );
}

const SHELVES: readonly Shelf[] = [
  {
    id: "agents",
    label: "Agents",
    more: { label: "Set up your agents", href: MAINS_DOCS_URL, art: "terminal" },
    cards: [
      {
        name: "Claude Code",
        description: "Anthropic's coding agent, with your Claude plan.",
        Icon: ClaudeMark,
        iconClassName: "text-[#d97757]",
        tint: "#d97757",
        preview: (
          <RunPreview
            prompt="Fix the flaky checkout test"
            result="Ran 48 tests, all passing"
            model="Sonnet 5.5"
            Icon={ClaudeMark}
            iconClassName="text-[#d97757]"
          />
        ),
      },
      {
        name: "Codex",
        description: "OpenAI's coding agent. Sign in with ChatGPT and go.",
        Icon: Gpt,
        tint: "#0169cc",
        preview: (
          <RunPreview
            prompt="Add a confirmation modal"
            result="Edited 6 files  +219 −3"
            model="GPT 6.3 Astra"
            Icon={Gpt}
          />
        ),
      },
      {
        name: "Cursor",
        description: "Cursor's agent, outside the editor, in its own pane.",
        Icon: Cursor,
        tint: "#8a8a8a",
        preview: (
          <RunPreview prompt="Rename the billing hooks" result="Edited 12 files" model="Cursor" Icon={Cursor} />
        ),
      },
      {
        name: "OpenCode",
        description: "The open-source agent, with any model you point it at.",
        Icon: OpenCode,
        iconClassName: "text-[#8b97ff]",
        tint: "#5b6cff",
        preview: (
          <RunPreview
            prompt="Explain the sync queue"
            result="Read 9 files"
            model="OpenCode"
            Icon={OpenCode}
            iconClassName="text-[#8b97ff]"
          />
        ),
      },
      {
        name: "Antigravity",
        description: "Google's agent, for the work that spans the browser too.",
        Icon: AntigravityColor,
        tint: "#4285f4",
        preview: (
          <RunPreview
            prompt="Check the landing page on mobile"
            result="Captured 4 screenshots"
            model="Antigravity"
            Icon={AntigravityColor}
          />
        ),
      },
      {
        name: "Pi",
        description: "A minimal agent, with your own login or a local model.",
        Icon: Pi,
        tint: "#0d9488",
        preview: (
          <RunPreview prompt="Retry failed uploads" result="Edited 3 files  +64 −12" model="Pi" Icon={Pi} />
        ),
      },
    ],
  },
  {
    id: "plugins",
    label: "Plugins",
    more: { label: "Hundreds more plugins", href: `${MAINS_DOCS_URL}/plugins`, art: "tiles" },
    cards: [
      {
        name: "GitHub",
        description: "Issues, pull requests, and repos.",
        Icon: Github,
        tint: "#6e7681",
        preview: <ToolPreview Icon={Github} rows={["Opened PR #184", "Read 3 review comments"]} />,
      },
      {
        name: "Linear",
        description: "Issues and projects.",
        Icon: Linear,
        tint: "#5e6ad2",
        preview: <ToolPreview Icon={Linear} rows={["Created MAI-212", "Moved MAI-208 to In Review"]} />,
      },
      {
        name: "Slack",
        description: "Channels and messages.",
        Icon: Slack,
        tint: "#e01e5a",
        preview: <ToolPreview Icon={Slack} rows={["Read #launch", "Posted the release note"]} />,
      },
      {
        name: "Figma",
        description: "Bring designs into the chat.",
        Icon: Figma,
        tint: "#a259ff",
        preview: <ToolPreview Icon={Figma} rows={["Read the Checkout v3 frame", "Exported 2 assets"]} />,
      },
      {
        name: "Computer Use",
        description: "Let Codex drive a virtual computer.",
        Icon: BrowserCursor,
        tint: "#38bdf8",
        preview: <ToolPreview Icon={BrowserCursor} rows={["Opened Settings", "Clicked Publish"]} />,
      },
      {
        name: "Image Generation",
        description: "Create and edit images in a run.",
        Icon: Gallery,
        tint: "#f59e0b",
        preview: <ToolPreview Icon={Gallery} rows={["Created hero.webp", "Edited og-image.png"]} />,
      },
    ],
  },
  {
    id: "mcp",
    label: "MCP",
    more: { label: "If it speaks MCP, it works", href: `${MAINS_DOCS_URL}/mcp-servers`, art: "hub" },
    cards: [
      {
        name: "Mains tools",
        description: "Reviews, findings, and package checks. Included.",
        Icon: Mains,
        tint: "#d4d4d4",
        preview: <ToolPreview Icon={Mains} rows={["review_diff", "list_findings"]} />,
      },
      {
        name: "GitHub",
        description: "Issues, PRs, and repos.",
        Icon: Github,
        tint: "#6e7681",
        preview: <ToolPreview Icon={Github} rows={["search_issues", "create_pull_request"]} />,
      },
      {
        name: "Linear",
        description: "Issues and projects.",
        Icon: Linear,
        tint: "#5e6ad2",
        preview: <ToolPreview Icon={Linear} rows={["list_issues", "update_issue"]} />,
      },
      {
        name: "Filesystem",
        description: "Local file access.",
        Icon: ProjectFolder,
        tint: "#a3a38a",
        preview: <ToolPreview Icon={ProjectFolder} rows={["read_file", "list_directory"]} />,
      },
      {
        name: "Postgres",
        description: "Database queries.",
        Icon: Layers,
        tint: "#336791",
        preview: <ToolPreview Icon={Layers} rows={["query", "describe_table"]} />,
      },
    ],
  },
  {
    id: "skills",
    label: "Skills",
    more: { label: "Hundreds more skills", href: `${MAINS_DOCS_URL}/skills`, art: "pages" },
    cards: [
      {
        name: "Code review",
        description: "Check a diff for security issues and best practices.",
        Icon: Review,
        tint: "#22c55e",
        preview: <SkillPreview name="code-review" prompt="the checkout branch before I merge" />,
      },
      {
        name: "Address PR comments",
        description: "Work through a pull request's review comments.",
        Icon: Pr,
        tint: "#a855f7",
        preview: <SkillPreview name="address-comments" prompt="on #184" />,
      },
      {
        name: "Image Gen",
        description: "Generate and edit images, picked with $.",
        Icon: Gallery,
        tint: "#f59e0b",
        preview: <SkillPreview name="imagegen" prompt="a night desert for the hero" />,
      },
      {
        name: "Your own skill",
        description: "A SKILL.md your whole team shares through git.",
        Icon: Document,
        tint: "#94a3b8",
        preview: <SkillPreview name="release-notes" prompt="for this week's merges" />,
      },
    ],
  },
];

export function AgentCardsSection() {
  const [shelfId, setShelfId] = useState(SHELVES[0].id);
  const reducedMotion = usePrefersReducedMotion();
  const shelf = SHELVES.find(({ id }) => id === shelfId) ?? SHELVES[0];
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft < 4,
      end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    track.current?.scrollTo({ left: 0 });
    measure();
  }, [shelfId, measure]);

  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const page = (direction: 1 | -1) => {
    const el = track.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    el.scrollBy({
      left: direction * (card.getBoundingClientRect().width + 16) * 2,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section aria-labelledby="agents-title" className="py-16 sm:py-24">
      <div className="mx-auto flex max-w-[84rem] flex-col gap-8 px-4 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
        <motion.div {...FADE_IN_UP}>
          <h2 id="agents-title" className="text-3xl leading-[1.1] tracking-tight text-balance text-primary-50 sm:text-4xl">
            There&apos;s an agent for that.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-pretty text-primary-400">
            Bring the ones you already use.
          </p>
        </motion.div>

        <LayoutGroup id="agent-shelves">
          <div role="tablist" aria-label="Agents and tools" className="flex flex-wrap gap-1">
            {SHELVES.map(({ id, label }) => {
              const active = id === shelfId;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="agent-shelf"
                  onClick={() => setShelfId(id)}
                  className="relative cursor-pointer rounded-full px-4 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                >
                  {active && (
                    <motion.span
                      layoutId="agent-shelf-pill"
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-primary-50/8"
                      transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                    />
                  )}
                  <span className={cn("relative transition-colors", active ? "text-primary-50" : "text-primary-400 hover:text-primary-200")}>
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </div>

      <div
        id="agent-shelf"
        role="tabpanel"
        aria-label={shelf.label}
        ref={track}
        onScroll={measure}
        className="noscrollbar mt-10 snap-x snap-mandatory overflow-x-auto scroll-pl-4 sm:mt-14 sm:scroll-pl-[max(2rem,calc((100%-84rem)/2+2rem))]"
      >
        <motion.ul
          key={shelf.id}
          initial={reducedMotion ? false : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          className="flex w-max gap-4 px-4 sm:px-[max(2rem,calc((100vw-84rem)/2+2rem))]"
        >
          {shelf.cards.map((card) => (
            <li key={card.name} className="snap-start">
              <AgentCard card={card} />
            </li>
          ))}
          <li className="snap-start">
            <Link
              href={shelf.more.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-70 w-60 flex-col rounded-[1.25rem] bg-primary-50/3 p-5 text-primary-300 transition-colors hover:bg-primary-50/5 hover:text-primary-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-500 sm:w-64"
            >
              <IsometricArt name={shelf.more.art} className="mb-4 min-h-0 w-full flex-1" />
              <span className="text-base leading-snug">{shelf.more.label}</span>
              <span className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-primary-400 group-hover:text-primary-200">
                In the docs
                <ArrowRight aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        </motion.ul>
      </div>

      <div className="mx-auto mt-6 flex max-w-[84rem] justify-end gap-2 px-4 sm:px-8">
        <button
          type="button"
          aria-label="Previous"
          disabled={edges.start}
          onClick={() => page(-1)}
          className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-primary-50/6 text-primary-200 transition-colors hover:bg-primary-50/10 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-primary-50/6"
        >
          <ChevronLeft className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Next"
          disabled={edges.end}
          onClick={() => page(1)}
          className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-primary-50/6 text-primary-200 transition-colors hover:bg-primary-50/10 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-primary-50/6"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </section>
  );
}

/**
 * A card on the shelf: a flat, matte panel with a muted wash of the brand
 * color in its top corner, and no edge or glow. The mark sits in a tile, then
 * the name and a line about it, and at the foot a glimpse of it at work.
 */
function AgentCard({ card }: { card: Card }) {
  const { name, description, Icon, iconClassName, tint, preview } = card;
  return (
    <article
      style={{ "--tint": tint } as React.CSSProperties}
      className={cn(
        "relative flex h-70 w-60 flex-col overflow-hidden rounded-[1.25rem] p-5 sm:w-64",
        "[--panel:color-mix(in_oklab,var(--color-primary-900)_55%,var(--color-primary-950))]",
        "bg-[radial-gradient(130%_100%_at_0%_0%,color-mix(in_oklab,var(--tint)_20%,var(--panel)),color-mix(in_oklab,var(--tint)_5%,var(--panel)))]",
        // Hovering only lifts the tone a little.
        "before:pointer-events-none before:absolute before:inset-0 before:bg-primary-50/3 before:opacity-0 before:transition-opacity before:duration-500 hover:before:opacity-100"
      )}
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary-50/7">
        <Icon aria-hidden className={cn("size-5 text-primary-50", iconClassName)} />
      </span>
      <h3 className="mt-4 text-base text-primary-50">{name}</h3>
      <p className="mt-1 text-sm leading-snug text-primary-300">{description}</p>
      <div aria-hidden className="mt-auto">
        {preview}
      </div>
    </article>
  );
}
