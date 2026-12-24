"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FOCUS } from "@/components/feature-card";
import { Bridge, ClaudeMark, Gpt, Lock } from "@/components/icons";
import { useInView } from "@/hooks/useInView";
import { FADE_IN_UP } from "@/lib/animations";
import { cn } from "@/lib/utils";

/*
 * Bridge's project list, with each project as the folder it is in the app. A
 * synced one stands open with its chats reaching out; one that stays put keeps
 * them in, shut and locked.
 */

type Agent = "claude" | "codex";
type Project = { name: string; detail: string; synced: boolean; chats: readonly { title: string; agent: Agent }[] };

const PROJECTS: readonly Project[] = [
  {
    name: "website",
    detail: "3 workspaces, 18 chats",
    synced: true,
    chats: [
      { title: "Fix the footer links", agent: "claude" },
      { title: "Speed up the home page", agent: "codex" },
      { title: "Write the changelog", agent: "claude" },
    ],
  },
  {
    name: "research",
    detail: "1 workspace, 9 chats",
    synced: true,
    chats: [
      { title: "Compare the two papers", agent: "codex" },
      { title: "Chart the survey", agent: "claude" },
      { title: "Check the sources", agent: "codex" },
    ],
  },
  {
    name: "client-portal",
    detail: "2 workspaces, 12 chats",
    synced: false,
    chats: [
      { title: "Draft the invoice page", agent: "claude" },
      { title: "Test the sign-in", agent: "codex" },
      { title: "Rename the reports", agent: "claude" },
    ],
  },
  {
    name: "recipes",
    detail: "1 workspace, 4 chats",
    synced: true,
    chats: [
      { title: "Plan dinner for six", agent: "claude" },
      { title: "Halve the bread recipe", agent: "codex" },
      { title: "Sort the desserts", agent: "claude" },
    ],
  },
];

export function BridgeProjectsSection() {
  const [synced, setSynced] = useState(() => PROJECTS.map((project) => project.synced));
  const [touched, setTouched] = useState(false);
  const { ref, visible } = useInView(0.4);
  const toggle = (index: number) => {
    setTouched(true);
    setSynced((current) => current.map((on, at) => (at === index ? !on : on)));
  };

  return (
    <section aria-labelledby="bridge-projects-title" className="mx-auto max-w-[73.5rem] px-4 py-20 sm:px-8 sm:py-28">
      <motion.div {...FADE_IN_UP} className="max-w-xl">
        <h2 id="bridge-projects-title" className="text-3xl leading-[1.1] tracking-tight text-primary-50 sm:text-4xl">
          Some work stays put.
          <span className="block text-primary-500">You choose which.</span>
        </h2>
        <p className="mt-4 text-base leading-relaxed text-pretty text-primary-400">
          Turn a project off, and its new chats and changes stay on this Mac. Agent sign-ins, connections, and tokens never leave it at all.
        </p>
      </motion.div>

      <div ref={ref} role="group" aria-label="Projects that sync" className="mt-14 grid grid-cols-[repeat(2,minmax(0,9rem))] items-start justify-between gap-x-6 gap-y-12 sm:mt-16 sm:grid-cols-[repeat(4,minmax(0,11rem))]">
        {PROJECTS.map((project, index) => {
          const on = synced[index];
          return (
            <button
              key={project.name}
              type="button"
              role="switch"
              aria-checked={on}
              aria-label={`Sync ${project.name}`}
              onClick={() => toggle(index)}
              className={cn("group min-w-0 cursor-pointer rounded-2xl text-left focus-visible:outline-offset-8", FOCUS)}
            >
              <Folder chats={project.chats} open={visible && on} locked={!on} delay={touched ? 0 : index * 110} />
              <span className="mt-4 flex items-center justify-between gap-2">
                <span className={cn("min-w-0 truncate text-sm transition-colors duration-300 md:text-base", on ? "text-primary-50" : "text-primary-400")}>{project.name}</span>
                <span className={cn("flex h-4.5 w-7.5 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200", on ? "bg-[#245ee5]" : "bg-primary-50/12")}>
                  <span className={cn("size-3.5 rounded-full transition-[translate,background-color] duration-300 ease-(--ease-spring-critical) motion-reduce:transition-none", on ? "translate-x-3 bg-[#fff]" : "bg-primary-400")} />
                </span>
              </span>
              <span className="mt-0.5 block text-xs text-primary-500 md:text-sm">{on ? project.detail : "Stays on this Mac"}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

// ─── The folder ──────────────────────────────────────────────────────────────

/** Front to back: where each chat rests once the folder is open, in the folder's own widths. */
const SHEETS = [
  { rest: "inset-x-[7%] top-[35.5cqw]", open: "rotate-[-1deg]", paper: "bg-[#f2f0e5]", lift: "group-hover:-translate-y-[3cqw]" },
  { rest: "inset-x-[9%] top-[25cqw]", open: "rotate-[1.4deg]", paper: "bg-[#dad8ce]", lift: "group-hover:-translate-y-[5cqw]" },
  { rest: "inset-x-[11%] top-[14.5cqw]", open: "rotate-[-1.8deg]", paper: "bg-[#b7b5ac]", lift: "group-hover:-translate-y-[7cqw]" },
] as const;

const AGENT_ICONS = {
  claude: <ClaudeMark className="size-[1em] shrink-0 text-[#d97757]" />,
  codex: <Gpt className="size-[1em] shrink-0" />,
};

/** Drawn in fractions of its own width, so it looks the same at any size. */
function Folder({ chats, open, locked, delay }: { chats: Project["chats"]; open: boolean; locked: boolean; delay: number }) {
  return (
    <span aria-hidden className="@container block">
      <span className="relative block aspect-6/5" style={{ "--delay": `${delay}ms` } as React.CSSProperties}>
        <svg viewBox="0 0 240 172" className="absolute inset-x-0 bottom-0 w-full text-[color-mix(in_oklab,var(--color-primary-50)_11%,var(--color-primary-950))]">
          <path
            fill="currentColor"
            d="M18 0h58c6.5 0 10.5 2.2 14.5 6.5l6 6.5c4 4.3 8 6 14.5 6h111a18 18 0 0 1 18 18v117a18 18 0 0 1-18 18H18a18 18 0 0 1-18-18V18A18 18 0 0 1 18 0Z"
          />
        </svg>

        {/* Holds the chats to the folder below, and lets them out at the top. */}
        <span className="absolute inset-x-0 -top-[17cqw] bottom-[4cqw] overflow-clip">
          {SHEETS.map(({ rest, open: tilt, paper, lift }, index) => (
            <span
              key={chats[index].title}
              style={{ zIndex: SHEETS.length - index }}
              className={cn(
                "absolute flex h-[56cqw] items-start gap-[2cqw] rounded-[3.5cqw] px-[4.5cqw] pt-[3.75cqw] text-[5.5cqw] leading-none font-medium whitespace-nowrap text-[#282726] shadow-[0_-0.5cqw_3cqw_rgb(0_0_0/0.18)]",
                "transition-[translate,rotate] delay-(--delay) duration-600 ease-(--ease-spring) group-hover:delay-0 motion-reduce:transition-none",
                rest,
                paper,
                open ? cn(tilt, lift) : "translate-y-[42cqw]"
              )}
            >
              {AGENT_ICONS[chats[index].agent]}
              {chats[index].title}
            </span>
          ))}
        </span>

        <span
          style={{ transform: `perspective(260cqw) rotateX(${open ? -24 : 0}deg)` }}
          className="absolute inset-x-0 bottom-0 z-10 block h-[59%] origin-bottom overflow-hidden rounded-[7.5cqw] bg-linear-to-b from-[color-mix(in_oklab,var(--color-primary-50)_19%,var(--color-primary-950))] to-[color-mix(in_oklab,var(--color-primary-50)_12%,var(--color-primary-950))] shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_-1cqw_5cqw_rgb(0_0_0/0.28)] transition-transform delay-(--delay) duration-600 ease-(--ease-spring) motion-reduce:transition-none"
        >
          <span className="absolute bottom-[7cqw] left-[7cqw] grid size-[9cqw] text-primary-200">
            <Bridge className={cn("size-full transition-opacity duration-300 [grid-area:1/1]", locked && "opacity-0")} />
            <Lock className={cn("size-full text-primary-400 transition-opacity duration-300 [grid-area:1/1]", !locked && "opacity-0")} />
          </span>
        </span>
      </span>
    </span>
  );
}
