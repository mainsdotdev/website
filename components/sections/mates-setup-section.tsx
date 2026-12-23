"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CHECKOUT_REVIEW_SKILL } from "@/components/demo/mates-demo-data";
import { FeatureCard as Card, FeatureScreen as Screen, FIELD, FOCUS, PILL, RAISED, Segments } from "@/components/feature-card";
import { ChevronDown, Clock, Figma, Github, Linear, Notes, Plugin, Plus, Slack, Sparkles } from "@/components/icons";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useTyping } from "@/hooks/useTyping";
import { FADE_IN_UP, FADE_IN_UP_DELAY } from "@/lib/animations";
import { cn } from "@/lib/utils";

/*
 * What you set up for a Mate, shown with the app's own screens: a routine, its
 * memory, its skills, and its tools. Each screen fades into its card.
 */

type Icon = React.FC<React.SVGProps<SVGSVGElement>>;

export function MatesSetupSection() {
  return (
    // `/work` links here.
    <section id="mate-skills" aria-labelledby="mates-setup-title" className="mx-auto max-w-[73.5rem] scroll-mt-20 px-4 py-20 sm:px-8 sm:py-28">
      <motion.div {...FADE_IN_UP} className="max-w-xl">
        <h2 id="mates-setup-title" className="text-3xl leading-[1.1] tracking-tight text-primary-50 sm:text-4xl">
          Set it up once.
          <span className="block text-primary-500">It’s ready every time.</span>
        </h2>
        <p className="mt-4 text-base leading-relaxed text-pretty text-primary-400">
          Give a Mate skills, memory, and tools, then put it on a schedule.
        </p>
      </motion.div>

      <div className="mt-10 grid gap-4 sm:mt-12 md:grid-cols-2 lg:grid-cols-5 lg:gap-6">
        <motion.div {...FADE_IN_UP} className="flex lg:col-span-3">
          <Card
            Icon={Clock}
            title="Routines"
            body="Give it a task and a time, or let a webhook start it."
            className="h-134 lg:h-104"
            bodyClassName="lg:max-w-40 xl:max-w-46"
          >
            <Screen className="mask-b-from-80% lg:bottom-0 lg:left-[37%] lg:mask-b-from-82%">
              <RoutineScreen />
            </Screen>
          </Card>
        </motion.div>
        <motion.div {...FADE_IN_UP_DELAY(0.06)} className="flex lg:col-span-2">
          <Card
            Icon={Notes}
            title="Memory"
            body="Save what it should remember, for one Mate or the whole team."
            className="h-96 md:h-134 lg:h-104"
          >
            <Screen aria-hidden>
              <MemoryScreen />
            </Screen>
          </Card>
        </motion.div>
        <motion.div {...FADE_IN_UP} className="flex lg:col-span-2">
          <Card
            Icon={Sparkles}
            title="Skills"
            body="Show it how you work once. It follows the same steps next time."
            className="h-96 lg:h-104"
          >
            <Screen aria-hidden>
              <SkillsScreen />
            </Screen>
          </Card>
        </motion.div>
        <motion.div {...FADE_IN_UP_DELAY(0.06)} className="flex lg:col-span-3">
          <Card
            Icon={Plugin}
            title="Tools"
            body="Choose which tools each Mate can use."
            className="h-96 lg:h-104"
          >
            <Screen>
              <PluginsScreen />
            </Screen>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}

function ScreenHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-3 flex h-8 items-center justify-between gap-3">
      <p>{title}</p>
      {children}
    </div>
  );
}

// ─── Routines ────────────────────────────────────────────────────────────────

const ROUTINE_NAME = "Open PRs before standup";
const ROUTINE_TASK = "List the release PRs that are still open, and tell me what each one is waiting for.";
const TRIGGERS = ["Scheduled", "Webhook"] as const;

function RoutineScreen() {
  const [trigger, setTrigger] = useState<(typeof TRIGGERS)[number]>("Scheduled");
  const { ref, visible } = useInView(0.5);
  const typed = useTyping(ROUTINE_NAME.length + ROUTINE_TASK.length, visible);
  const name = ROUTINE_NAME.slice(0, typed);
  const task = ROUTINE_TASK.slice(0, Math.max(0, typed - ROUTINE_NAME.length));

  return (
    <div ref={ref}>
      <Segments id="mates-routine-trigger" label="What starts the routine" options={TRIGGERS} value={trigger} onChange={setTrigger} />

      <div className={cn("mt-3 space-y-3.5 rounded-2xl p-3.5", RAISED)}>
        <Labeled label="Routine name">
          <Typed text={name} placeholder="Morning release check" caret={typed < ROUTINE_NAME.length} className="h-9 truncate" />
        </Labeled>
        <Labeled label="Task and completion criteria">
          <Typed
            text={task}
            placeholder="What should happen, and what should the mate report?"
            caret={typed >= ROUTINE_NAME.length}
            className="h-17"
          />
        </Labeled>
        {trigger === "Scheduled" ? (
          <Labeled label="Schedule">
            <div className="flex flex-wrap items-center gap-2 text-primary-300">
              Starting <span className={PILL}>04.01.2027</span>
              every <Choice>1</Choice>
              <Choice>day</Choice>
              <span className="inline-flex items-center gap-2">
                at <Choice>9:00 AM</Choice>
              </span>
            </div>
          </Labeled>
        ) : (
          <Labeled label="Webhook">
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2">
              <dt className="text-primary-400">URL</dt>
              <dd className={cn(FIELD, "truncate px-3 py-1.5 font-mono text-xs leading-5 text-primary-300")}>https://hooks.mains.dev/hooks/pulse/open-prs</dd>
              <dt className="text-primary-400">Secret</dt>
              <dd className={cn(FIELD, "truncate px-3 py-1.5 leading-5 tracking-widest text-primary-300")}>
                <span aria-label="Hidden">••••••••••••••••</span>
              </dd>
            </dl>
          </Labeled>
        )}
        <Labeled label="Run in">
          <p className={cn(PILL, "flex justify-between")}>
            Work (no workspace) <ChevronDown aria-hidden className="size-3" />
          </p>
        </Labeled>
      </div>
    </div>
  );
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2">{label}</p>
      {children}
    </div>
  );
}

function Typed({ text, placeholder, caret, className }: { text: string; placeholder: string; caret: boolean; className?: string }) {
  return (
    <p className={cn(FIELD, "px-3 py-2 leading-5", !text && "text-primary-500", className)}>
      {!text && caret && <Caret />}
      {text || placeholder}
      {text && caret && <Caret />}
    </p>
  );
}

const Caret = () => <span aria-hidden className="-mr-px inline-block h-[1.1em] w-px translate-y-[0.2em] animate-pulse bg-primary-50" />;

function Choice({ children }: { children: React.ReactNode }) {
  return (
    <span className={cn(PILL, "text-primary-100")}>
      {children} <ChevronDown aria-hidden className="size-3 text-primary-400" />
    </span>
  );
}

// ─── Memory ──────────────────────────────────────────────────────────────────

const NEW_MEMORY = { title: "Payment retries", note: "Always reuse the first idempotency key." };
const MEMORIES = [
  { title: "Launch copy", note: "Lead with what changed for the user." },
  { title: "Friday recap", note: "Merged PRs first, then open decisions." },
  { title: "Checkout reviews", note: "Keep timeout cases on the checklist." },
];

function MemoryScreen() {
  const [saved, setSaved] = useState(false);
  const { ref, visible } = useInView(0.6);
  const reducedMotion = usePrefersReducedMotion();
  const shown = saved || reducedMotion;

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => setSaved(true), 1100);
    return () => clearTimeout(timer);
  }, [visible]);

  return (
    <div ref={ref}>
      <ScreenHeader title="Saved memories">
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#245ee5] px-3 py-1.5 text-[#fff]">
          <Plus className="size-3" /> Add memory
        </span>
      </ScreenHeader>
      <ul>
        <AnimatePresence initial={false}>
          {shown && (
            <motion.li
              key={NEW_MEMORY.title}
              initial={{ height: 0, opacity: 0, scale: 0.96 }}
              animate={{ height: "auto", opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 240, damping: 28 }}
              className="origin-top"
            >
              <MemoryRow {...NEW_MEMORY} />
            </motion.li>
          )}
        </AnimatePresence>
        {MEMORIES.map((memory) => (
          <li key={memory.title}>
            <MemoryRow {...memory} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function MemoryRow({ title, note }: { title: string; note: string }) {
  return (
    <div className="pb-2">
      <div className={cn("rounded-2xl px-3.5 py-2.5", RAISED)}>
        <p>{title}</p>
        <p className="mt-0.5 truncate text-primary-400">{note}</p>
      </div>
    </div>
  );
}

// ─── Skills ──────────────────────────────────────────────────────────────────

const SKILLS = [
  { name: CHECKOUT_REVIEW_SKILL, description: "Check retries and timeouts first." },
  { name: "Regression Test Planning", description: "Suggest a test for each finding." },
  { name: "Release Note Drafting", description: "Write for the people who use it." },
  { name: "Changelog Formatting", description: "Group changes by what they affect." },
];

function SkillsScreen() {
  return (
    <>
      <ScreenHeader title="Active skills">
        <span className={cn(PILL, "text-primary-300")}>
          Add from library <ChevronDown className="size-3 text-primary-400" />
        </span>
      </ScreenHeader>
      <ul className="space-y-1.5">
        {SKILLS.map(({ name, description }) => (
          <li key={name} className={cn("flex h-14 items-center gap-2.5 rounded-xl px-3", RAISED)}>
            <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-primary-50/8 text-primary-300">
              <Sparkles className="size-4" />
            </span>
            <span className="min-w-0">
              <span className="block truncate">{name}</span>
              <span className="block truncate text-xs text-primary-400">{description}</span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

// ─── Plugins ─────────────────────────────────────────────────────────────────

const PLUGINS: readonly { name: string; Icon: Icon }[] = [
  { name: "GitHub", Icon: Github },
  { name: "Linear", Icon: Linear },
  { name: "Slack", Icon: Slack },
  { name: "Figma", Icon: Figma },
];

function PluginsScreen() {
  const [assigned, setAssigned] = useState<readonly string[]>(["GitHub", "Linear"]);
  return (
    <>
      <ScreenHeader title="Plugins">
        <span aria-hidden className={cn(PILL, "text-primary-300")}>Manage plugins</span>
      </ScreenHeader>
      <ul className={cn("divide-y divide-primary-50/5 rounded-2xl px-3.5", RAISED)}>
        {PLUGINS.map(({ name, Icon }) => {
          const on = assigned.includes(name);
          return (
            <li key={name} className="flex h-14 items-center gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-primary-50/8">
                <Icon aria-hidden className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate">{name}</span>
                <span className="block truncate text-xs text-primary-400">Connected</span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-label={`Let this Mate use ${name}`}
                onClick={() => setAssigned(on ? assigned.filter((id) => id !== name) : [...assigned, name])}
                className={cn(
                  "relative inline-flex h-5 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 after:absolute after:-inset-3 motion-reduce:transition-none",
                  FOCUS,
                  on ? "bg-[#245ee5]" : "bg-primary-50/12"
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "h-4 w-6.5 rounded-full bg-primary-50 transition-transform duration-200 motion-reduce:transition-none",
                    on ? "translate-x-5" : "translate-x-0.5"
                  )}
                />
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
