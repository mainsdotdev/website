"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FlowStage, layFlow, PlaybookFlow, useFlowRun, type Flow, type FlowChoice, type FlowWave } from "@/components/demo/playbook-flow";
import { FOCUS } from "@/components/feature-card";
import { FlatCard } from "@/components/flat-card";
import { Fork, Sun, Telescope, Webhook } from "@/components/icons";
import Condition from "@/components/icons/condition";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { FADE_IN_UP } from "@/lib/animations";
import { cn } from "@/lib/utils";

/*
 * Five of the app's own templates, each there for one thing a playbook can do.
 * The picked one lays itself out on the canvas and runs.
 */

type Template = Flow & {
  title: string;
  description: string;
  Icon: React.FC<React.SVGProps<SVGSVGElement>>;
  tint: string;
  waves: readonly FlowWave[];
  choice?: FlowChoice;
};

const TEMPLATES: readonly Template[] = [
  {
    title: "Morning brief",
    description: "Get up to five headlines with sources every morning.",
    Icon: Sun,
    tint: "text-[#d9a02f]",
    steps: [
      { id: "entry", kind: "entry", col: 0, row: 0, text: "Every day at 8:00 AM" },
      { id: "mate", kind: "mate", col: 1, row: 0, text: "Find up to five technology and design stories from the past day." },
      { id: "notify", kind: "output", col: 2, row: 0, text: "Notification", detail: "Morning brief" },
    ],
    links: [["entry", "mate"], ["mate", "notify"]],
    waves: [{ ids: ["entry"], ms: 600 }, { ids: ["mate"], ms: 1800 }, { ids: ["notify"], ms: 700 }],
  },
  {
    title: "Research & review",
    description: "Have a second Mate check the evidence and recommend an option.",
    Icon: Telescope,
    tint: "text-[#34b586]",
    steps: [
      { id: "prompt", kind: "prompt", col: 0, row: 0, text: "Compare three approaches to onboarding a new teammate." },
      { id: "research", kind: "mate", col: 1, row: 0, text: "Compare the options by time, cost and trade-offs.", detail: "Scout" },
      { id: "check", kind: "mate", col: 2, row: 0, text: "Check the claims against the linked sources.", detail: "Quill" },
      { id: "page", kind: "output", col: 3, row: 0, text: "Atlas page", detail: "Research notes" },
    ],
    links: [["prompt", "research"], ["research", "check"], ["check", "page"]],
    waves: [{ ids: ["prompt"], ms: 400 }, { ids: ["research"], ms: 1700 }, { ids: ["check"], ms: 1500 }, { ids: ["page"], ms: 700 }],
  },
  {
    title: "Launch review",
    description: "Review customer impact and rollout risks in parallel.",
    Icon: Fork,
    tint: "text-[#5ea0ee]",
    steps: [
      { id: "plan", kind: "prompt", col: 0, row: 0, text: "On Monday we plan to invite 200 customers to try a new dashboard." },
      { id: "reviews", kind: "parallel", col: 1, row: 0, text: "2 branches", detail: "Run together" },
      { id: "impact", kind: "run", col: 2, row: -0.5, text: "List the two biggest points of confusion.", detail: "Claude" },
      { id: "risk", kind: "run", col: 2, row: 0.5, text: "Give two checks to do before launch.", detail: "Codex" },
      { id: "merge", kind: "merge", col: 3, row: 0, text: "Wait for all", detail: "Combine results" },
      { id: "notify", kind: "output", col: 4, row: 0, text: "Notification", detail: "Launch review ready" },
    ],
    links: [["plan", "reviews"], ["reviews", "impact"], ["reviews", "risk"], ["impact", "merge"], ["risk", "merge"], ["merge", "notify"]],
    waves: [{ ids: ["plan"], ms: 400 }, { ids: ["reviews"], ms: 500 }, { ids: ["impact", "risk"], ms: 2000 }, { ids: ["merge"], ms: 600 }, { ids: ["notify"], ms: 700 }],
  },
  {
    title: "Feedback triage",
    description: "Flag urgent feedback and review routine requests for Atlas.",
    Icon: Condition,
    tint: "text-violet-400",
    steps: [
      { id: "feedback", kind: "prompt", col: 0, row: 0, text: "Everyone on my team gets a blank page when opening a project." },
      { id: "summary", kind: "run", col: 1, row: 0, text: "Summarize the feedback in three bullets.", detail: "Claude" },
      { id: "route", kind: "condition", col: 2, row: 0, text: "Is a core task blocked?", detail: "Agent decision", exits: ["Urgent", "Routine"] },
      { id: "alert", kind: "output", col: 3, row: -0.5, text: "Notification", detail: "Urgent customer feedback" },
      { id: "review", kind: "approval", col: 3, row: 0.5, text: "Add this feedback to Atlas?" },
      { id: "page", kind: "output", col: 4, row: 0.5, text: "Atlas page", detail: "Customer feedback" },
    ],
    links: [["feedback", "summary"], ["summary", "route"], ["route", "alert", "Urgent"], ["route", "review", "Routine"], ["review", "page"]],
    waves: [{ ids: ["feedback"], ms: 400 }, { ids: ["summary"], ms: 1500 }, { ids: ["route"], ms: 1100 }, { ids: ["alert"], ms: 700 }],
    choice: { at: "route", exit: "Urgent", skipped: ["review", "page"] },
  },
  {
    title: "Webhook alerts",
    description: "Get notified only when an incoming event includes an error.",
    Icon: Webhook,
    tint: "text-[#34b586]",
    steps: [
      { id: "hook", kind: "entry", col: 0, row: 0, text: "Webhook", detail: "Listening for events" },
      { id: "check", kind: "condition", col: 1, row: 0, text: "data.error exists", detail: "Rule", exits: ["Yes", "No"] },
      { id: "alert", kind: "output", col: 2, row: -0.25, text: "Notification", detail: "Webhook error" },
    ],
    links: [["hook", "check"], ["check", "alert", "Yes"]],
    waves: [{ ids: ["hook"], ms: 900 }, { ids: ["check"], ms: 700 }, { ids: ["alert"], ms: 700 }],
    choice: { at: "check", exit: "Yes", skipped: [] },
  },
];

export function PlaybooksTemplatesSection() {
  const [open, setOpen] = useState(0);
  const [touched, setTouched] = useState(false);
  const { ref, visible } = useInView(0.6, "0px", false);
  const current = TEMPLATES[open];

  return (
    <section aria-labelledby="playbooks-templates-title" className="mx-auto max-w-[73.5rem] px-4 py-20 sm:px-8 sm:py-28">
      <motion.div {...FADE_IN_UP} className="max-w-xl">
        <h2 id="playbooks-templates-title" className="text-3xl leading-[1.1] tracking-tight text-primary-50 sm:text-4xl">
          Start from a template.
          <span className="block text-primary-500">Then make it your own.</span>
        </h2>
        <p className="mt-4 text-base leading-relaxed text-pretty text-primary-400">
          Run a playbook by hand, on a schedule, or from another app. Its steps can be chats with an agent, tasks for your Mates, and choices between them.
        </p>
      </motion.div>

      <motion.div {...FADE_IN_UP} className="mt-10 sm:mt-12">
        <div ref={ref}>
          <FlatCard className="h-80 justify-center bg-[radial-gradient(circle,rgb(242_240_229/0.09)_1px,transparent_1px)] bg-size-[22px_22px] px-5 sm:h-96 sm:px-7">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.14 } }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              >
                <TemplateRun
                  template={current}
                  run={visible}
                  onDone={() => {
                    if (!touched && open < TEMPLATES.length - 1) setOpen(open + 1);
                  }}
                />
              </motion.div>
            </AnimatePresence>
          </FlatCard>
        </div>

        <div role="group" aria-label="Templates" className="-mx-4 mt-3 flex snap-x scroll-px-4 gap-1 overflow-x-auto px-4 noscrollbar sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:mt-5 lg:grid lg:grid-cols-5 lg:gap-2 lg:overflow-visible lg:px-0">
          {TEMPLATES.map(({ title, description, Icon, tint }, index) => (
            <button
              key={title}
              type="button"
              aria-pressed={index === open}
              onClick={() => {
                setTouched(true);
                setOpen(index);
              }}
              className={cn("group flex w-56 shrink-0 cursor-pointer snap-start flex-col rounded-2xl p-4 text-left transition-colors lg:w-auto", FOCUS, index === open ? "bg-primary-50/5" : "hover:bg-primary-50/3")}
            >
              <span className={cn("flex items-center gap-2 text-base transition-colors", index === open ? "text-primary-50" : "text-primary-400 group-hover:text-primary-100")}>
                <Icon aria-hidden className={cn("size-4.5 shrink-0 transition-colors", index === open ? tint : "text-primary-500")} />
                {title}
              </span>
              <span className={cn("mt-1.5 block text-sm leading-snug text-pretty transition-colors", index === open ? "text-primary-400" : "text-primary-600")}>
                {description}
              </span>
            </button>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

function TemplateRun({ template, run, onDone }: { template: Template; run: boolean; onDone: () => void }) {
  const { waves } = template;
  const reducedMotion = usePrefersReducedMotion();
  const { at, status, taken, finished } = useFlowRun(waves, run, template.choice);

  const moveOn = finished && run && !reducedMotion;
  useEffect(() => {
    if (!moveOn) return;
    const timer = setTimeout(onDone, 1600);
    return () => clearTimeout(timer);
  }, [moveOn, onDone]);

  const lay = layFlow(template, "small");
  return (
    <FlowStage width={lay.width} height={lay.height} focus={lay.center(waves[Math.max(0, Math.min(at, waves.length - 1))].ids[0])} minScale={0.86}>
      <PlaybookFlow flow={template} size="small" status={status} taken={taken} />
    </FlowStage>
  );
}
