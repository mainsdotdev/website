"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { PULSE_TEMPLATES } from "@/components/demo/pulse-data";
import { SquareSpinner } from "@/components/demo/spinners";
import { ScrollRevealText, type RevealRun } from "@/components/scroll-reveal-text";
import {
  ArrowRight,
  AssistantSteps,
  Chat,
  Check,
  Clock,
  Github,
  Globe,
  Linear,
  Page,
  Playbooks,
  Pr,
  StatusInProgress,
  StatusInReview,
  StatusTodo,
  Task,
} from "@/components/icons";
import ClockPlay from "@/components/icons/clock-play";
import Condition from "@/components/icons/condition";
import DocumentSparkle from "@/components/icons/document-sparkle";
import { Surface } from "@/components/surface";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { FADE_IN_UP, FADE_IN_UP_DELAY } from "@/lib/animations";
import { cn } from "@/lib/utils";

/*
 * "Don't repeat yourself", after Raycast's section of the same name: the
 * parts of Mains that run work without being asked again. Playbooks across
 * the top, then Pulse and Tasks side by side, a paragraph that lights up as
 * it scrolls for everything else, and Atlas, where the results end up.
 */

type IconComponent = React.FC<React.SVGProps<SVGSVGElement>>;

export function AutomateSection() {
  return (
    <section aria-labelledby="automate-title" className="mx-auto max-w-[84rem] px-4 py-24 sm:px-8 sm:py-32">
      <motion.h2
        {...FADE_IN_UP}
        id="automate-title"
        className="text-3xl leading-[1.1] tracking-tight sm:text-5xl"
      >
        <span className="text-primary-50">Don&apos;t repeat yourself.</span>
        <br />
        <span className="text-primary-400">Set it up once. Mains runs it from there.</span>
      </motion.h2>

      <div className="mt-12 grid grid-cols-1 gap-4 sm:mt-16 md:grid-cols-2">
        <motion.div {...FADE_IN_UP_DELAY(0.05)} className="md:col-span-2">
          <Card
            Icon={Playbooks}
            title="Playbooks"
            tint="#8b5cf6"
            body="Build a workflow once: when it starts, which Mates take part, what decides the next step, and where the result goes. Run it on demand or on a schedule."
            href="/playbooks"
            className="lg:grid lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:items-center lg:gap-12"
          >
            <PlaybookFlow />
          </Card>
        </motion.div>

        <motion.div {...FADE_IN_UP_DELAY(0.1)}>
          <Card
            Icon={Clock}
            title="Pulse"
            tint="#10b981"
            body="Schedule document digests, weekly reports, and plans. Start with a template, choose when it runs, and let your agents take care of the rest."
            href="/work"
          >
            <PulseList />
          </Card>
        </motion.div>

        <motion.div {...FADE_IN_UP_DELAY(0.15)}>
          <Card
            Icon={Task}
            title="Tasks"
            tint="#6366f1"
            body="Issues from GitHub, Linear, Jira, and more in one inbox with your pull requests, right beside the chats that work on them."
          >
            <TaskInbox />
          </Card>
        </motion.div>
      </div>

      <ScrollRevealText
        runs={MORE}
        className="mx-auto mt-28 max-w-4xl text-3xl leading-[1.25] tracking-tight text-primary-50 sm:mt-40 sm:text-5xl sm:leading-[1.2]"
      />

      <motion.div {...FADE_IN_UP} className="mt-28 sm:mt-40">
        <AtlasCard />
      </motion.div>
    </section>
  );
}

const MORE: readonly RevealRun[] = [
  { text: "What else can Mains do? " },
  { text: "Preview a live page and annotate it. Review a diff in context. Let an agent use your desktop. " },
  { text: "Talk it through", href: "/work" },
  { text: " by voice. Turn a question into " },
  { text: "something you can explore", href: "/work" },
  { text: ". " },
  { text: "Make images", href: "/atlas" },
  { text: " and keep them. Check on a run " },
  { text: "from your iPhone", href: "#devices-title" },
  { text: ". And a lot more." },
];

function Card({
  Icon,
  title,
  body,
  href,
  tint,
  className,
  children,
}: {
  Icon: IconComponent;
  title: string;
  body: string;
  href?: string;
  /** A color for the light at the top of the card. */
  tint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Surface
      as="article"
      tint={tint}
      className={cn("flex h-full flex-col gap-8 overflow-hidden rounded-[1.75rem] p-6 sm:p-9", className)}
    >
      <div>
        <h3 className="flex items-center gap-2 text-lg text-primary-50">
          <Icon aria-hidden className="size-4.5 text-primary-400" />
          {title}
        </h3>
        <p className="mt-2.5 max-w-md text-sm leading-relaxed text-primary-400">{body}</p>
        {href && (
          <Link
            href={href}
            className="group mt-4 inline-flex items-center gap-1.5 text-sm text-primary-300 transition-colors hover:text-primary-50"
          >
            Learn more
            <ArrowRight aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
      {children}
    </Surface>
  );
}

/*
 * Playbooks: the Team handoff template from the app, cut down to one run
 * through its steps. While the card is on screen the steps light up in turn,
 * hold when they're all done, and start over.
 */

const FLOW = [
  { kind: "Entry", Icon: ClockPlay, color: "text-sky-400", label: "Weekdays at 9:00 AM" },
  { kind: "Mate", Icon: AssistantSteps, color: "text-emerald-400", label: "Morning Mate checks blockers" },
  { kind: "Condition", Icon: Condition, color: "text-violet-400", label: "Blocked · Update · Quiet" },
  { kind: "Run", Icon: Chat, color: "text-sky-400", label: "Codex writes the handoff" },
  { kind: "Output", Icon: DocumentSparkle, color: "text-rose-400", label: "Atlas page: Team handoff" },
] as const;

const STEP_MS = 1100;
const HOLD_MS = 2600;

function PlaybookFlow() {
  const reducedMotion = usePrefersReducedMotion();
  const { ref, visible } = useInView(0.4, "0px", false);
  // How many steps have finished; the next one is running.
  const [done, setDone] = useState(0);
  const finished = reducedMotion ? FLOW.length : done;

  useEffect(() => {
    if (!visible || reducedMotion) return;
    const all = done >= FLOW.length;
    const timer = setTimeout(() => setDone(all ? 0 : done + 1), all ? HOLD_MS : STEP_MS);
    return () => clearTimeout(timer);
  }, [visible, reducedMotion, done]);

  return (
    <div ref={ref} className="min-w-0">
      <ol className="flex flex-col items-stretch lg:flex-row lg:items-center">
        {FLOW.map(({ kind, Icon, color, label }, index) => {
          const state = index < finished ? "done" : index === finished && visible ? "running" : "idle";
          return (
            <li key={kind} className="flex flex-col items-center lg:flex-1 lg:flex-row">
              {index > 0 && <Connector lit={index <= finished} />}
              <div
                className={cn(
                  "w-full rounded-xl px-3 py-2.5 transition-[background-color,box-shadow] duration-500 lg:w-auto lg:min-w-0 lg:flex-1",
                  state === "running"
                    ? "bg-primary-50/8 shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_0_32px_-6px_rgb(255_255_255/0.18)]"
                    : "bg-primary-50/4 shadow-[inset_0_1px_0_rgb(255_255_255/0.05)]"
                )}
              >
                <span className="flex items-center gap-1.5 text-[11px] text-primary-100">
                  <Icon aria-hidden className={cn("size-3.5 shrink-0", color)} />
                  {kind}
                  <span className="ml-auto flex size-3 items-center justify-center">
                    {state === "running" && <SquareSpinner className="size-2.5" />}
                    {state === "done" && <Check aria-label="Done" className="size-3 text-emerald-300" />}
                  </span>
                </span>
                <span className="mt-1.5 block text-xs leading-snug text-primary-400">{label}</span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Connector({ lit }: { lit: boolean }) {
  return (
    <span aria-hidden className="relative h-5 w-px shrink-0 bg-primary-50/8 lg:h-px lg:w-5">
      <span
        className={cn(
          "absolute inset-0 origin-top bg-primary-50/70 shadow-[0_0_6px_rgb(255_255_255/0.7)] transition-transform duration-500 lg:origin-left",
          lit ? "scale-100" : "scale-y-0 lg:scale-x-0 lg:scale-y-100"
        )}
      />
    </span>
  );
}

/** Pulse: three of the app's Work templates, scheduled and switched on. */
function PulseList() {
  const pulses = [PULSE_TEMPLATES[0], PULSE_TEMPLATES[1], PULSE_TEMPLATES[4]];
  return (
    <ul className="mt-auto divide-y divide-primary-50/6">
      {pulses.map(({ id, title, schedule, icon: Icon, tint }, index) => (
        <li key={id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-50/6">
            <Icon aria-hidden className={cn("size-4", tint)} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] text-primary-100">{title}</span>
            <span className="block truncate text-[11px] text-primary-400">{schedule}</span>
          </span>
          {/* The template's switch: the last one is left off. */}
          <span
            aria-hidden
            className={cn(
              "flex h-4.5 w-8 shrink-0 items-center rounded-full p-0.5",
              index < 2 ? "justify-end bg-emerald-500/80" : "bg-primary-50/15"
            )}
          >
            <span className="size-3.5 rounded-full bg-white shadow-sm" />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Tasks: the checkout fix the Mates section follows, as it shows up in the inbox. */
const TASKS: readonly {
  source: IconComponent;
  id: string;
  title: string;
  Status: IconComponent;
  status: string;
}[] = [
  { source: Linear, id: "MAI-212", title: "Duplicate charge on checkout retry", Status: StatusInProgress, status: "In progress" },
  { source: Github, id: "#184", title: "Reuse the idempotency key on retry", Status: Pr, status: "Review requested" },
  { source: Linear, id: "MAI-208", title: "Release note for the checkout fix", Status: StatusInReview, status: "In review" },
  { source: Github, id: "#179", title: "Flaky timeout in payment tests", Status: StatusTodo, status: "Todo" },
];

function TaskInbox() {
  return (
    <div className="mt-auto">
      <div aria-hidden className="mb-3 flex gap-1 text-[11px]">
        <span className="rounded-full bg-primary-50/8 px-2.5 py-1 text-primary-100">Issues</span>
        <span className="rounded-full px-2.5 py-1 text-primary-400">Pull requests</span>
      </div>
      <ul className="divide-y divide-primary-50/6">
        {TASKS.map(({ source: Source, id, title, Status, status }) => (
          <li key={id} className="flex items-center gap-2.5 py-2.5 last:pb-0">
            <Status aria-label={status} className="size-3.5 shrink-0 text-primary-300" />
            <span className="w-14 shrink-0 text-[11px] text-primary-400 tabular-nums">{id}</span>
            <span className="min-w-0 flex-1 truncate text-[13px] text-primary-100">{title}</span>
            <Source aria-hidden className="size-3.5 shrink-0 text-primary-400" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/*
 * Atlas, in the spot Raycast gives Notes: where pages, images, and links from
 * every chat end up. The Team handoff page the playbook above writes is here.
 */

const ATLAS_ITEMS: readonly { title: string; kind: string; image?: string; Icon?: IconComponent }[] = [
  { title: "Earth from the Moon", kind: "Image", image: "/demos/earth-from-moon.webp" },
  { title: "Team handoff", kind: "Page", Icon: Page },
  { title: "Generative UI", kind: "Image", image: "/demos/generative-ui-cover.webp" },
  { title: "Project brief", kind: "Page", Icon: Page },
  { title: "Fuji stamp", kind: "Image", image: "/demos/fuji-stamp.png" },
  { title: "Changelog | Mains", kind: "Link", Icon: Globe },
];

function AtlasCard() {
  return (
    <Surface
      as="article"
      tint="#38bdf8"
      className="grid grid-cols-1 items-center gap-10 overflow-hidden rounded-[1.75rem] p-6 sm:p-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-14"
    >
      <div>
        <p className="flex items-center gap-2 text-sm text-primary-400">
          <Globe aria-hidden className="size-4" />
          Atlas
        </p>
        <h3 className="mt-3 text-2xl leading-tight tracking-tight text-primary-50 sm:text-3xl">
          Everything you make, in one place.
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-primary-400">
          Pages, images, and links from every chat land in Atlas, organized by project. Open one to keep
          working on it, or hand it to an agent.
        </p>
        <Link
          href="/atlas"
          className="group mt-5 inline-flex items-center gap-1.5 text-sm text-primary-300 transition-colors hover:text-primary-50"
        >
          Learn more about Atlas
          <ArrowRight aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      <ul aria-label="Atlas library" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {ATLAS_ITEMS.map(({ title, kind, image, Icon }) => (
          <li key={title} className="min-w-0">
            <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-primary-50/4 shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]">
              {image ? (
                <Image src={image} alt="" fill sizes="(min-width: 1024px) 240px, 45vw" className="object-cover" />
              ) : (
                Icon && (
                  <span className="flex size-full flex-col gap-1.5 p-3">
                    <Icon aria-hidden className="size-4 text-primary-300" />
                    <span className="mt-1 h-1.5 w-3/4 rounded-full bg-primary-50/10" />
                    <span className="h-1.5 w-1/2 rounded-full bg-primary-50/8" />
                    <span className="h-1.5 w-2/3 rounded-full bg-primary-50/8" />
                  </span>
                )
              )}
            </div>
            <p className="mt-2 truncate text-[13px] text-primary-100">{title}</p>
            <p className="text-[11px] text-primary-400">{kind}</p>
          </li>
        ))}
      </ul>
    </Surface>
  );
}
