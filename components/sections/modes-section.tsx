"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { LayoutGroup, motion } from "framer-motion";
import { MockupSoundContext } from "@/components/demo/mockup-sound";
import { MockupActiveContext } from "@/components/demo/pr-flow";
import { LazyMount } from "@/components/lazy-mount";
import { NoOrbFlight } from "@/components/orb-flight";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useTakingTurns } from "@/hooks/useTakingTurns";
import { FADE_IN_UP } from "@/lib/animations";
import { cn } from "@/lib/utils";

/*
 * "For code, and everything else": the app's two modes, Code and Work, over one
 * window. Under it are the mode's three steps, which take turns on the screen;
 * the line over each fills for as long as its turn lasts.
 *
 * Not on a page for now: it is kept for a use cases page.
 */

const DevBrowserDemo = dynamic(() => import("@/components/demo/browser-demo").then((m) => m.DevBrowserDemo), { ssr: false });
const ReviewDemo = dynamic(() => import("@/components/demo/review-demo").then((m) => m.ReviewDemo), { ssr: false });
const ComputerUseDemo = dynamic(() => import("@/components/demo/computer-use-demo").then((m) => m.ComputerUseDemo), { ssr: false });
const VoiceChatDemo = dynamic(() => import("@/components/demo/voice-chat-demo").then((m) => m.VoiceChatDemo), { ssr: false });
const VisualizeDemo = dynamic(() => import("@/components/demo/visualize-demo").then((m) => m.VisualizeDemo), { ssr: false });

/** The call, as tall as the other windows and without the page's own orb switch. */
function VoiceChat({ className }: { className?: string }) {
  return <VoiceChatDemo className={className} designHeight={648} styleSwitch={false} />;
}

type Step = {
  title: string;
  description: string;
  /** Null for the pull request flow, which the page draws on the server. */
  Mockup: React.ComponentType<{ className?: string }> | null;
  /** How long its turn lasts: long enough for what it plays. */
  ms: number;
  /** On a phone the window is cropped; how far across it the crop sits, 0 to 1. */
  focus: number;
};

type Mode = { id: string; label: string; steps: readonly Step[] };

const MODES: readonly Mode[] = [
  {
    id: "code",
    label: "Code",
    steps: [
      {
        title: "Preview the change",
        description: "Watch it land in the built-in browser and point at what to fix.",
        Mockup: DevBrowserDemo,
        ms: 6000,
        focus: 1,
      },
      {
        title: "Comment on the diff",
        description: "Pick any line, say what’s off, and send it straight to the agent.",
        Mockup: ReviewDemo,
        ms: 6000,
        focus: 0.08,
      },
      {
        title: "Open the pull request",
        description: "Commit and push from the same window, with the title and description drafted.",
        Mockup: null,
        ms: 11_500,
        focus: 0.5,
      },
    ],
  },
  {
    id: "work",
    label: "Work",
    steps: [
      {
        title: "Let it use your desktop",
        description: "Ask in plain words. Codex opens your apps and clicks through them for you.",
        Mockup: ComputerUseDemo,
        ms: 20_000,
        focus: 0.54,
      },
      {
        title: "Talk it through",
        description: "Think out loud in a voice chat. Bigger jobs move to a chat of their own.",
        Mockup: VoiceChat,
        ms: 16_000,
        focus: 0.54,
      },
      {
        title: "Explore the answer",
        description: "Visualize turns a question into something you can try, like a game of Go.",
        Mockup: VisualizeDemo,
        ms: 9000,
        focus: 0.62,
      },
    ],
  },
];

export function ModesSection({ pullRequest }: { pullRequest: React.ReactNode }) {
  const [modeId, setModeId] = useState(MODES[0].id);
  const reducedMotion = usePrefersReducedMotion();
  const mode = MODES.find(({ id }) => id === modeId) ?? MODES[0];

  return (
    <section aria-labelledby="modes-title" className="mx-auto max-w-[73.5rem] px-4 py-20 sm:px-8 sm:py-28">
      <motion.div {...FADE_IN_UP} className="mx-auto flex max-w-xl flex-col items-center text-center">
        <h2 id="modes-title" className="text-3xl leading-[1.1] tracking-tight text-balance text-primary-50 sm:text-4xl">
          For code, and everything else
        </h2>
        <p className="mt-4 text-base leading-relaxed text-pretty text-primary-400">
          Code works in your repositories. Work takes on the rest.
        </p>

        <LayoutGroup id="modes">
          <div role="tablist" aria-label="Mode" className="mt-7 flex rounded-full bg-primary-50/4 p-1">
            {MODES.map(({ id, label }) => {
              const active = id === mode.id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="mode-panel"
                  onClick={() => setModeId(id)}
                  className="relative cursor-pointer rounded-full px-5 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                >
                  {active && (
                    <motion.span
                      layoutId="mode-pill"
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-primary-50/10"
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
      </motion.div>

      <motion.div {...FADE_IN_UP} id="mode-panel" role="tabpanel" aria-label={mode.label} className="mt-10 sm:mt-12">
        {/* Keyed, so a mode starts at its first step and only its own windows are mounted. */}
        <ModeSteps key={mode.id} steps={mode.steps} pullRequest={pullRequest} />
      </motion.div>
    </section>
  );
}

function ModeSteps({ steps, pullRequest }: { steps: readonly Step[]; pullRequest: React.ReactNode }) {
  const [turns] = useState(() => steps.map(({ ms }) => ms));
  const { active, playing, visible, groupProps, itemProps } = useTakingTurns(steps.length, turns, 0.35);

  // A run starts over each time its step comes up.
  const [starts, setStarts] = useState({ active, counts: steps.map(() => 0) });
  if (starts.active !== active) {
    setStarts({ active, counts: starts.counts.map((count, index) => (index === active ? count + 1 : count)) });
  }

  return (
    <div {...groupProps}>
      {/* Pointing at the window holds its turn too, so it can be used in peace. */}
      <div
        onPointerEnter={itemProps(active).onPointerEnter}
        className="relative aspect-4/5 overflow-hidden rounded-xl bg-(--demo-chrome) sm:aspect-video sm:rounded-2xl"
      >
        <LazyMount className="absolute inset-0">
          <NoOrbFlight>
            {steps.map(({ title, Mockup, focus }, index) => {
              const current = index === active;
              return (
                <div
                  key={title}
                  aria-hidden={!current}
                  inert={!current}
                  className={cn(
                    "absolute inset-0 transition-opacity duration-500 ease-out motion-reduce:transition-none",
                    current ? "opacity-100" : "opacity-0"
                  )}
                >
                  {/* As tall as the frame and as wide as a window: a phone sees the part that matters. */}
                  <div
                    style={{ "--focus": focus } as React.CSSProperties}
                    className="absolute inset-y-0 left-[calc(var(--focus)*100%)] aspect-video h-full min-w-0 translate-x-[calc(var(--focus)*-100%)]"
                  >
                    <MockupActiveContext value={current && visible}>
                      <MockupSoundContext value={{ audio: null, replay: starts.counts[index] }}>
                        {Mockup ? <Mockup className="absolute inset-0" /> : pullRequest}
                      </MockupSoundContext>
                    </MockupActiveContext>
                  </div>
                </div>
              );
            })}
          </NoOrbFlight>
        </LazyMount>
      </div>

      <ul className="mt-6 grid gap-x-7 gap-y-1 sm:mt-8 md:grid-cols-3">
        {steps.map(({ title, description, ms }, index) => {
          const current = index === active;
          return (
            <li key={title}>
              <button
                type="button"
                {...itemProps(index)}
                aria-pressed={current}
                className="group w-full cursor-pointer rounded-lg py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-500"
              >
                {/* Fills with the turn, and stays full while the turn is held. */}
                <span aria-hidden className="block h-px overflow-hidden bg-primary-50/10">
                  {current && (
                    <motion.span
                      key={playing ? "playing" : "held"}
                      initial={{ scaleX: playing ? 0 : 1 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: playing ? ms / 1000 : 0, ease: "linear" }}
                      className="block h-full origin-left bg-primary-50/60"
                    />
                  )}
                </span>
                <span className={cn("mt-4 block text-lg transition-colors", current ? "text-primary-50" : "text-primary-400 group-hover:text-primary-200")}>
                  {title}
                </span>
                <span className={cn("mt-1 block text-base leading-snug text-pretty transition-colors", current ? "text-primary-400" : "text-primary-500")}>
                  {description}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
