"use client";

import { useEffect, useState } from "react";
import { CLAUDE_ICON, CODEX_ICON, DevSidebar, sidebarProjects } from "@/components/demo/dev-window-chrome";
import type { IconComponent } from "@/components/demo/navigation-rail";
import { ScaleToFit } from "@/components/demo/scale-to-fit";
import { Shine, SquareSpinner } from "@/components/demo/spinners";
import { AntigravityColor, ChevronDown, ClaudeMark, Cursor, Gpt, Plus } from "@/components/icons";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

/**
 * The bottom-left corner of the Mains window: the 1.2 sidebar with its
 * background-runs dock, after the app's `BackgroundRunsDock` — four runs, one
 * per agent, working in workspaces other than the one on screen. The deck
 * stacks and fans on its own, three seconds each way, using the app's own
 * geometry and 200ms transitions.
 */

type Run = {
  title: string;
  provider: string;
  Icon: IconComponent;
  /** The app's provider colors (`--color-claude` and friends), for the spinner. */
  color: string;
  /** Claude's mark is tinted, as in the app. Antigravity's has its own colors; the rest take the text's. */
  iconTint?: string;
  workspace: string;
  /** Seconds the run had been going when the page opened. */
  startedSecondsAgo: number;
  /** The latest line it streamed. */
  activity: string;
};

/** Oldest first, as the app orders them: the newest is the face of the deck. */
const RUNS: Run[] = [
  {
    title: "Fix race in sidebar-order e2e spec",
    provider: "Claude",
    Icon: ClaudeMark,
    color: "#d97757",
    iconTint: "#d97757",
    workspace: "fix/sidebar-flake",
    startedSecondsAgo: 728,
    activity: "Running npx playwright test sidebar-order --repeat-each=50",
  },
  {
    title: "Move run queue to SQLite WAL mode",
    provider: "Codex",
    Icon: Gpt,
    color: "#0169cc",
    workspace: "feat/run-queue",
    startedSecondsAgo: 461,
    activity: "Editing packages/backend/src/db/schema.ts",
  },
  {
    title: "Add webhook triggers to Playbooks",
    provider: "Antigravity",
    Icon: AntigravityColor,
    // The app's `--color-gemini`.
    color: "#4285f4",
    workspace: "feat/playbook-webhooks",
    startedSecondsAgo: 242,
    activity: "Editing playbooks/webhook-entry.ts",
  },
  {
    title: "Virtualize the transcript list",
    provider: "Cursor",
    Icon: Cursor,
    color: "#727272",
    workspace: "perf/transcript",
    startedSecondsAgo: 79,
    activity: "Searching the code for useTranscriptValue",
  },
];

/** The app's `formatRunElapsed`. */
function formatElapsed(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours}h ${String(minutes).padStart(2, "0")}m`;
  if (minutes > 0) return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
  return `${seconds}s`;
}

/** How long the deck stays stacked, then fanned. */
const TOGGLE_MS = 3000;
/** The app's stack geometry: each card behind peeks by this much, and narrows by as much. */
const STACK_PEEK_PX = 5;
const STACK_INSET_PX = 5;
const MAX_STACK_LAYERS = 2;

function RunCard({ run, tick }: { run: Run; tick: number }) {
  const { Icon } = run;
  return (
    <div className="rounded-2xl bg-primary-950 px-2.5 py-2 pr-6 glass-outline">
      <span className="flex min-w-0 items-center gap-1.5">
        <span className="flex size-3 shrink-0 items-center justify-center" style={{ color: run.color }}>
          <SquareSpinner className="size-2.5" />
        </span>
        <span className="truncate text-[11px] text-primary-50">{run.title}</span>
      </span>
      <span className="mt-1 flex min-w-0 items-center gap-1.5">
        <Icon
          className={cn("size-3 shrink-0", !run.iconTint && "text-primary-100")}
          style={run.iconTint ? { color: run.iconTint } : undefined}
        />
        <span className="truncate text-[9px] text-primary-300">
          {run.provider} · {run.workspace} · {formatElapsed(run.startedSecondsAgo + tick)}
        </span>
      </span>
      <Shine className="mt-0.5 text-[8.5px]">{run.activity}</Shine>
    </div>
  );
}

/**
 * The dock, after the app's: the newest run face-up with the next two as
 * edges peeking above it; fanned, every card shows, growing upward from the
 * face card, which stays put. One tree for both states, as in the app.
 */
function RunsDock({ fanned, tick }: { fanned: boolean; tick: number }) {
  const layers = Math.min(RUNS.length - 1, MAX_STACK_LAYERS);
  const face = RUNS[RUNS.length - 1];
  const behind = RUNS.slice(0, -1);

  return (
    <div role="region" aria-label="Runs working in the background" className="px-0.5 pb-1">
      <div
        className="relative transition-[padding] duration-200 ease-out"
        style={{ paddingTop: fanned ? 0 : layers * STACK_PEEK_PX }}
      >
        {Array.from({ length: layers }, (_, index) => {
          const depth = layers - index;
          return (
            <div
              key={depth}
              aria-hidden
              className="absolute h-10 rounded-2xl bg-primary-900 transition-opacity duration-200 ease-out glass-outline"
              style={{
                top: (layers - depth) * STACK_PEEK_PX,
                left: depth * STACK_INSET_PX,
                right: depth * STACK_INSET_PX,
                opacity: fanned ? 0 : 1 - depth * 0.25,
              }}
            />
          );
        })}

        {behind.map((run) => (
          <div
            key={run.title}
            className="grid transition-[grid-template-rows,opacity] duration-200 ease-out"
            style={{ gridTemplateRows: fanned ? "1fr" : "0fr", opacity: fanned ? 1 : 0 }}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="pb-1.5">
                <RunCard run={run} tick={tick} />
              </div>
            </div>
          </div>
        ))}
        <div className="relative">
          <RunCard run={face} tick={tick} />
        </div>
      </div>
    </div>
  );
}

const CURSOR_ICON = <Cursor className="size-3 shrink-0 text-primary-100" />;
const ANTIGRAVITY_ICON = <AntigravityColor className="size-3 shrink-0" />;

/**
 * Runs are chats, so the sidebar lists them under their projects, spinning
 * while they work; the open chat is the one that isn't running.
 */
const PROJECTS = sidebarProjects("mains", [
  { title: "Confirm Full Access modal", icon: CODEX_ICON, age: "6m", active: true },
  { title: "Fix race in sidebar-order e2e spec", icon: CLAUDE_ICON, running: true },
  { title: "Move run queue to SQLite WAL mode", icon: CODEX_ICON, running: true },
  { title: "Add webhook triggers to Playbooks", icon: ANTIGRAVITY_ICON, running: true },
  { title: "Compact from the context meter", icon: CODEX_ICON, age: "2h" },
]).map((project) =>
  project.name === "website"
    ? { ...project, chats: [{ title: "Virtualize the transcript list", icon: CURSOR_ICON, running: true }] }
    : project
);

/** The chat on screen meanwhile: the tail of its last turn and the composer. */
function ChatTail() {
  return (
    <div className="mr-1 mb-1 flex min-w-0 flex-1 flex-col justify-end rounded-2xl bg-(--demo-content) px-8 pb-4">
      <p className="text-[10px] leading-5 text-primary-200">
        All four runs are going in their own workspaces. This chat stays on screen, so keep
        working; each one shows up in the dock until it finishes.
      </p>
      <div className="mt-4 rounded-[18px] bg-primary-900/20 pb-1.5 glass-card">
        <div className="px-3.5 pt-1 pb-0.5 text-[10px] text-primary-400">
          Ask a follow-up, @ to mention, / for commands
        </div>
        <div className="flex items-center gap-2.5 px-3 pt-3 text-[10px] text-primary-200">
          <Plus className="size-3" />
          <span className="flex items-center gap-1">
            <ClaudeMark className="size-3 text-[#d97757]" />
            <span className="text-primary-50">
              Sonnet 5.5 <span className="text-primary-400">Medium</span>
            </span>
            <ChevronDown className="size-2.5 text-primary-400" fill="currentColor" />
          </span>
        </div>
      </div>
    </div>
  );
}

/** The size the view is drawn at; ScaleToFit fits it to the container. */
const DESIGN_WIDTH = 640;
const DESIGN_HEIGHT = 360;

export function RunsDockDemo({ className }: { className?: string }) {
  const reducedMotion = usePrefersReducedMotion();
  const [fanned, setFanned] = useState(false);
  const [tick, setTick] = useState(0);

  // Elapsed labels advance on one shared clock, as in the app.
  useEffect(() => {
    const clock = setInterval(() => setTick((value) => value + 1), 1000);
    return () => clearInterval(clock);
  }, []);

  // Stacked, then fanned, three seconds each. With reduced motion the deck
  // stays fanned, so every run can be read without anything moving.
  useEffect(() => {
    if (reducedMotion) return;
    const toggle = setInterval(() => setFanned((value) => !value), TOGGLE_MS);
    return () => clearInterval(toggle);
  }, [reducedMotion]);

  const shownFanned = reducedMotion ? true : fanned;

  return (
    <ScaleToFit designWidth={DESIGN_WIDTH} designHeight={DESIGN_HEIGHT} className={cn("pointer-events-none", className)}>
      <div
        role="img"
        aria-label="The Mains sidebar with four runs, one per agent, working in the background dock"
        className="relative h-full w-full overflow-hidden text-left select-none"
      >
        {/* The window runs off the top and right: only its bottom-left corner shows. */}
        <div className="absolute bottom-6 left-6 h-148 w-215 overflow-hidden rounded-xl bg-(--demo-chrome) text-primary-200 shadow-[0_24px_60px_-20px_var(--demo-shadow)] glass-outline">
          <div className="flex h-full flex-col">
            <div className="flex h-9 shrink-0 items-center gap-1.5 px-3">
              <span className="size-2.5 rounded-full bg-[#ff5f57]" />
              <span className="size-2.5 rounded-full bg-[#febc2e]" />
              <span className="size-2.5 rounded-full bg-[#28c840]" />
            </div>
            <div className="flex min-h-0 flex-1">
              {/* The list gives way as the dock fans up over it. */}
              <DevSidebar
                projects={PROJECTS}
                className="w-76"
                footer={<RunsDock fanned={shownFanned} tick={tick} />}
              />
              <ChatTail />
            </div>
          </div>
        </div>
      </div>
    </ScaleToFit>
  );
}
