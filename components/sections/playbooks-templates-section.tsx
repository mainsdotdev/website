"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { RELEASE_MATES } from "@/components/demo/mates-demo-data";
import { FlowLine, FlowStage, Port, STEP_SURFACE, StepName, USED } from "@/components/demo/playbook-flow";
import { FeatureCard } from "@/components/feature-card";
import { Bell, Check, ClaudeMark, Fork, Gpt, Merge, Sun, Telescope, Webhook } from "@/components/icons";
import Condition from "@/components/icons/condition";
import { useInView } from "@/hooks/useInView";
import { useSteps } from "@/hooks/useSteps";
import { FADE_IN_UP, FADE_IN_UP_DELAY } from "@/lib/animations";
import { cn } from "@/lib/utils";

/*
 * Five of the app's own templates. Each card looks at one part of the
 * template's canvas, close enough to see what passes along its lines.
 */

const SPRING = { type: "spring", stiffness: 260, damping: 28 } as const;

export function PlaybooksTemplatesSection() {
  return (
    <section aria-labelledby="playbooks-templates-title" className="mx-auto max-w-[73.5rem] px-4 py-20 sm:px-8 sm:py-28">
      <motion.div {...FADE_IN_UP} className="max-w-xl">
        <h2 id="playbooks-templates-title" className="text-3xl leading-[1.1] tracking-tight text-primary-50 sm:text-4xl">
          Start from a template.
          <span className="block text-primary-500">Then make it your own.</span>
        </h2>
        <p className="mt-4 text-base leading-relaxed text-pretty text-primary-400">
          Run a playbook by hand, on a schedule, or from another app.
        </p>
      </motion.div>

      <div className="mt-10 grid gap-4 sm:mt-12 lg:grid-cols-5 lg:gap-6">
        <motion.div {...FADE_IN_UP} className="flex lg:col-span-3">
          <FeatureCard Icon={Sun} title="Morning brief" body="Up to five headlines with sources, every morning." className="h-96 lg:h-104" bodyClassName="max-w-none">
            <MorningScene />
          </FeatureCard>
        </motion.div>
        <motion.div {...FADE_IN_UP_DELAY(0.06)} className="flex lg:col-span-2">
          <FeatureCard Icon={Telescope} title="Research & review" body="A second Mate checks the evidence and recommends an option." className="h-96 lg:h-104">
            <ReviewScene />
          </FeatureCard>
        </motion.div>
      </div>

      <div className="mt-4 grid gap-4 lg:mt-6 lg:grid-cols-3 lg:gap-6">
        <motion.div {...FADE_IN_UP} className="flex">
          <FeatureCard Icon={Fork} title="Launch review" body="Two agents look at the plan at the same time." className="h-88">
            <LaunchScene />
          </FeatureCard>
        </motion.div>
        <motion.div {...FADE_IN_UP_DELAY(0.06)} className="flex">
          <FeatureCard Icon={Condition} title="Feedback triage" body="Urgent feedback reaches you first. The rest can wait." className="h-88">
            <TriageScene />
          </FeatureCard>
        </motion.div>
        <motion.div {...FADE_IN_UP_DELAY(0.12)} className="flex">
          <FeatureCard Icon={Webhook} title="Webhook alerts" body="Hear about an event only when it has an error." className="h-88">
            <WebhookScene />
          </FeatureCard>
        </motion.div>
      </div>
    </section>
  );
}

/** How far a line goes on past its drawing, to leave even the widest card. */
const REACH = 260;

/** A part of a canvas behind the card's words, with its lines free to run out of the card. */
function CanvasPart({ ref, width, height, focus = width / 2, lines, className, children }: {
  ref: React.Ref<HTMLDivElement>;
  width: number;
  height: number;
  /** The x to look at when it doesn't all fit. */
  focus?: number;
  lines: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div ref={ref} aria-hidden className={cn("absolute inset-x-0 top-0 bottom-32", className)}>
      <div className="absolute inset-0 bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-primary-500)_34%,transparent)_1px,transparent_1px)] bg-size-[24px_24px] bg-top mask-b-from-70%" />
      <div className="absolute inset-x-5 top-4 bottom-0 flex items-center sm:inset-x-7">
        <FlowStage width={width} height={height} focus={focus}>
          <div className="relative size-full text-left">
            <svg className="absolute inset-0 size-full overflow-visible">{lines}</svg>
            {children}
          </div>
        </FlowStage>
      </div>
    </div>
  );
}

/** A step from far away, as in the app's own template previews. */
function SmallStep({ x, y, size = 44, on, className, children }: {
  /** Its middle. */
  x: number;
  y: number;
  size?: number;
  on?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      style={{ left: x - size / 2, top: y - size / 2, width: size, height: size }}
      className={cn("absolute grid place-items-center rounded-[30%] outline-1 transition-[background-color,outline-color] duration-300", STEP_SURFACE, on ? "outline-primary-50/30" : "outline-transparent", className)}
    >
      {children}
    </span>
  );
}

// ─── Morning brief ───────────────────────────────────────────────────────────

const scout = RELEASE_MATES[0];
const MORNING_MS = [1100, 2200] as const;

/** It turns eight, Scout goes to work, and the brief is there. */
function MorningScene() {
  const { ref, visible } = useInView(0.6);
  const step = useSteps(MORNING_MS, visible);
  const eight = step > 0;
  const working = step === 1;
  const arrived = step > 1;

  return (
    <CanvasPart
      ref={ref}
      width={620}
      height={252}
      focus={arrived ? 520 : working ? 350 : 126}
      className="bottom-26"
      lines={
        <>
          <FlowLine from={[256, 139]} to={[302, 139]} used={eight} />
          <FlowLine from={[398, 139]} to={[432, 139]} used={arrived} />
        </>
      }
    >
      <div className="absolute top-0 left-0 w-63 text-xs">
        <StepName kind="entry" status={eight ? "done" : undefined} className="h-6.5" />
        <div className={cn("relative h-56.5 rounded-2xl p-2 text-[#fff]", STEP_SURFACE)}>
          <div className="relative size-full overflow-hidden rounded-[10px]">
            <Image src="/atlas/covers/twilight-loch.webp" alt="" fill sizes="480px" className="object-cover" />
            <p className="absolute inset-x-0 top-6 text-center text-[13px] font-medium text-[#fff]/85">Every day</p>
            <p className="absolute inset-x-0 top-12 h-[1em] text-center text-[4rem] leading-none font-medium tracking-tight">
              {["7:59", "8:00"].map((time, index) => (
                <motion.span
                  key={time}
                  initial={false}
                  animate={index === Number(eight) ? { opacity: 1, y: 0 } : { opacity: 0, y: index ? 10 : -10 }}
                  transition={{ duration: 0.4 }}
                  className="absolute inset-0"
                >
                  {time}
                </motion.span>
              ))}
            </p>
          </div>
          <Port className="left-full" />
        </div>
      </div>

      <div className="absolute top-16.25 left-76.5 w-22 text-xs">
        <StepName kind="mate" status={working ? "running" : arrived ? "done" : undefined} className="h-6.5" />
        <div className={cn("relative grid h-24 place-items-center rounded-2xl outline-1 transition-[outline-color] duration-300", STEP_SURFACE, working ? "outline-primary-50/30" : "outline-transparent")}>
          <motion.div animate={working ? { y: [0, -5, 0] } : { y: 0 }} transition={working ? { duration: 0.7, repeat: Infinity, ease: "easeInOut" } : SPRING}>
            <Image src={scout.avatar} alt="" width={128} height={128} unoptimized className="size-15 object-contain" />
          </motion.div>
          <Port className="left-0" />
          <Port className="left-full" />
        </div>
      </div>

      <div className="absolute top-19.75 left-109 w-46 text-xs">
        <StepName kind="output" status={arrived ? "done" : undefined} className="h-6.5" />
        <div className={cn("relative h-17 rounded-2xl", STEP_SURFACE)}>
          <motion.div
            initial={false}
            animate={arrived ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
            transition={SPRING}
            className="flex h-full items-center gap-2.5 px-3 leading-snug"
          >
            <Image src="/app-icons/mains.webp" alt="" width={36} height={36} className="size-9 shrink-0" />
            <span className="min-w-0">
              <span className="block text-[13px] font-medium text-primary-50">Morning brief</span>
              <span className="block truncate text-primary-400">Four new stories</span>
            </span>
          </motion.div>
          <Port className="left-0" />
        </div>
      </div>
    </CanvasPart>
  );
}

// ─── Research & review ───────────────────────────────────────────────────────

const quill = RELEASE_MATES[1];
const CLAIMS = [
  { text: "A buddy answers most questions", ok: true },
  { text: "Group calls suit every time zone", ok: false },
  { text: "A guide takes two days to write", ok: true },
];
const REVIEW_MS = [900, 1000, 1000, 1000] as const;
const ROW = 32;

/** Quill goes down the page, and takes out what has no source. */
function ReviewScene() {
  const { ref, visible } = useInView(0.6);
  const step = useSteps(REVIEW_MS, visible);
  const at = Math.min(step, CLAIMS.length) - 1;
  const done = step > CLAIMS.length;

  return (
    <CanvasPart
      ref={ref}
      width={380}
      height={232}
      className="bottom-34"
      lines={
        <>
          <FlowLine from={[-REACH, 129]} to={[14, 129]} used={step > 0} />
          <FlowLine from={[366, 129]} to={[380 + REACH, 129]} used={done} />
        </>
      }
    >
      <div className="absolute top-0 left-4.5 w-86 text-xs">
        <StepName kind="mate" status={done ? "done" : step ? "running" : undefined} className="h-6.5" />
        <div className={cn("relative h-51.5 rounded-2xl p-2 outline-1 transition-[outline-color] duration-300", STEP_SURFACE, step && !done ? "outline-primary-50/30" : "outline-transparent")}>
          <div className="size-full overflow-hidden rounded-[10px] bg-primary-950/55 text-[13px]">
            <div className="relative h-14">
              <Image src="/atlas/covers/nutmeg.webp" alt="" fill sizes="400px" className="object-cover object-[50%_38%]" />
            </div>
            <p className="px-3.5 pt-2.5 text-[15px] leading-tight font-semibold tracking-tight text-primary-50">Research notes</p>
            <div className="relative mt-0.5 pr-3.5 pl-12">
              <motion.div
                initial={false}
                animate={{ y: Math.max(0, at) * ROW, opacity: step ? 1 : 0, scale: step ? 1 : 0.6 }}
                transition={SPRING}
                className="absolute top-0 left-2.5 grid place-items-center"
                style={{ height: ROW }}
              >
                <Image src={quill.avatar} alt="" width={64} height={64} unoptimized className="size-7.5 object-contain" />
              </motion.div>
              {CLAIMS.map(({ text, ok }, index) => {
                const read = index < at || done;
                return (
                  <p key={text} style={{ height: ROW }} className="flex items-center justify-between gap-3">
                    <span className={cn("relative truncate transition-colors duration-500", read && !ok ? "text-primary-600" : read ? "text-primary-50" : "text-primary-400")}>
                      {text}
                      {!ok && (
                        <motion.span
                          initial={false}
                          animate={{ scaleX: read ? 1 : 0 }}
                          transition={{ duration: 0.45, ease: "easeOut" }}
                          className="absolute inset-x-0 top-1/2 h-px origin-left bg-primary-400"
                        />
                      )}
                    </span>
                    <motion.span initial={false} animate={read ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }} transition={SPRING} className="shrink-0 text-xs text-primary-500">
                      {ok ? <Check className="size-3.5" style={{ color: USED }} /> : "No source"}
                    </motion.span>
                  </p>
                );
              })}
            </div>
          </div>
          <Port className="left-0" />
          <Port className="left-full" />
        </div>
      </div>
    </CanvasPart>
  );
}

// ─── Launch review ───────────────────────────────────────────────────────────

const REVIEWERS = [
  { title: "Customer impact", Icon: ClaudeMark, tint: "text-[#d97757]", lines: [92, 74, 58], top: 0 },
  { title: "Rollout risks", Icon: Gpt, tint: "text-primary-50", lines: [80, 94, 42], top: 98 },
];
const LAUNCH_MS = [500, 2300, 700] as const;

/** One plan goes to two agents at once, and comes back together. */
function LaunchScene() {
  const { ref, visible } = useInView(0.6);
  const step = useSteps(LAUNCH_MS, visible);
  const working = step === 1;
  const written = step > 1;
  const together = step > 2;

  return (
    <CanvasPart
      ref={ref}
      width={300}
      height={182}
      lines={
        <>
          <FlowLine from={[-REACH, 91]} to={[0, 91]} used={step > 0} />
          {REVIEWERS.map(({ title, top }) => <FlowLine key={title} from={[44, 91]} to={[74, top + 42]} used={step > 0} />)}
          {REVIEWERS.map(({ title, top }) => <FlowLine key={title + "back"} from={[226, top + 42]} to={[256, 91]} used={written} />)}
          <FlowLine from={[300, 91]} to={[300 + REACH, 91]} used={together} />
        </>
      }
    >
      <SmallStep x={22} y={91}><Fork className="size-5 rotate-90 text-[#5ea0ee]" /></SmallStep>
      {REVIEWERS.map(({ title, Icon, tint, lines, top }, index) => (
        <div
          key={title}
          style={{ top }}
          className={cn("absolute left-19.5 h-21 w-36 rounded-2xl p-3 outline-1 transition-[outline-color] duration-300", STEP_SURFACE, working ? "outline-primary-50/30" : "outline-transparent")}
        >
          <p className="flex items-center gap-1.5 text-xs text-primary-100">
            <Icon className={cn("size-3.5 shrink-0", tint)} />
            {title}
          </p>
          <div className="mt-3 space-y-2">
            {lines.map((width, line) => (
              <motion.span
                key={line}
                initial={false}
                animate={{ scaleX: step ? 1 : 0 }}
                transition={{ duration: 0.5, delay: step ? 0.3 + line * 0.5 + index * 0.18 : 0, ease: "easeOut" }}
                style={{ width: `${width}%` }}
                className="block h-1.5 origin-left rounded-full bg-primary-50/16"
              />
            ))}
          </div>
          <Port className="left-0" />
          <Port className="left-full" />
        </div>
      ))}
      <SmallStep x={278} y={91}>
        {[<Merge key="merge" className="size-5 text-[#5ea0ee]" />, <Check key="check" className="size-4.5" style={{ color: USED }} />].map((icon, index) => (
          <motion.span
            key={index}
            initial={false}
            animate={index === Number(together) ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
            transition={SPRING}
            className="col-start-1 row-start-1"
          >
            {icon}
          </motion.span>
        ))}
      </SmallStep>
    </CanvasPart>
  );
}

// ─── Feedback triage ─────────────────────────────────────────────────────────

const FEEDBACK = [
  { text: "Can I sort this list?", urgent: false },
  { text: "Every project opens blank", urgent: true },
  { text: "Love the new icons", urgent: false },
  { text: "A darker theme, please", urgent: false },
];
/** The urgent one last, so its line is drawn over the others. */
const BY_URGENCY = [...FEEDBACK].sort((a, b) => Number(a.urgent) - Number(b.urgent));
const TRIAGE_MS = [600, 550, 550, 550, 600] as const;
const EXITS = [
  { name: "Urgent", y: 42 },
  { name: "Routine", y: 128 },
];

/** Each message takes one of the two ways out. */
function TriageScene() {
  const { ref, visible } = useInView(0.6);
  const step = useSteps(TRIAGE_MS, visible);
  const sorted = step > FEEDBACK.length;

  return (
    <CanvasPart
      ref={ref}
      width={300}
      height={174}
      lines={BY_URGENCY.map((item) => {
        const index = FEEDBACK.indexOf(item);
        return (
          <FlowLine
            key={item.text}
            from={[188, index * 46 + 18]}
            to={[230, EXITS[item.urgent ? 0 : 1].y]}
            used={step > index}
            color={item.urgent ? "#e8703c" : "var(--color-primary-500)"}
          />
        );
      })}
    >
      {FEEDBACK.map(({ text, urgent }, index) => (
        <p
          key={text}
          style={{ top: index * 46 }}
          className={cn("absolute left-0 flex h-9 w-46 items-center rounded-xl px-3 text-xs transition-colors duration-500", STEP_SURFACE, step > index && !urgent ? "text-primary-500" : "text-primary-100")}
        >
          {text}
          <Port className="left-full" />
        </p>
      ))}
      {EXITS.map(({ name, y }, index) => (
        <p
          key={name}
          style={{ top: y - 17 }}
          className={cn(
            "absolute right-0 grid h-8.5 w-17 place-items-center rounded-xl text-xs transition-colors duration-500", STEP_SURFACE,
            index ? "text-primary-300" : sorted ? "bg-[#c74e1e] text-[#fff]" : "text-[#f0906a]"
          )}
        >
          {name}
          <Port className="left-0" />
        </p>
      ))}
    </CanvasPart>
  );
}

// ─── Webhook alerts ──────────────────────────────────────────────────────────

const EVENTS = [
  { name: "deploy", result: "ok" },
  { name: "backup", result: "ok" },
  { name: "build", result: "failed", error: true },
];
// Each event comes up to the check, then goes in.
const WEBHOOK_MS = [400, 800, 350, 800, 350, 900] as const;

/** Events come in, and only the one with an error gets through to the bell. */
function WebhookScene() {
  const { ref, visible } = useInView(0.6);
  const step = useSteps(WEBHOOK_MS, visible);
  const rings = step >= WEBHOOK_MS.length;

  return (
    <CanvasPart
      ref={ref}
      width={300}
      height={76}
      lines={
        <>
          <FlowLine from={[-REACH, 38]} to={[130, 38]} used={false} />
          <FlowLine from={[186, 38]} to={[230, 38]} used={rings} color="#e5575d" />
        </>
      }
    >
      <SmallStep x={158} y={38} size={52} on={step % 2 === 1}><Condition className="size-6 text-violet-400" /></SmallStep>
      <SmallStep x={267} y={38} size={66} className={rings ? "bg-[#d9444a]" : undefined}>
        <motion.span initial={false} animate={rings ? { rotate: [0, 18, -16, 12, -8, 0] } : { rotate: 0 }} transition={{ duration: 0.8, delay: 0.4 }} className="origin-top">
          <Bell className={cn("size-7 transition-colors duration-300", rings ? "text-[#fff]" : "text-primary-500")} />
        </motion.span>
      </SmallStep>
      {EVENTS.map(({ name, result, error }, index) => {
        const here = step > index * 2;
        const gone = !error && step > index * 2 + 1;
        return (
          <motion.span
            key={name}
            initial={false}
            animate={gone ? { x: 34, opacity: 0, scale: 0.5 } : here ? { x: 0, opacity: 1, scale: 1 } : { x: -170, opacity: 1, scale: 1 }}
            transition={gone ? { duration: 0.3, ease: "easeIn" } : { type: "spring", stiffness: 150, damping: 22 }}
            className={cn("absolute top-5.5 right-46 flex h-8 items-center gap-1.5 rounded-full px-3 font-mono text-[11px] whitespace-nowrap", error ? "bg-[color-mix(in_oklab,#d9444a_26%,var(--panel))] text-[color-mix(in_oklab,#d9444a_45%,var(--color-primary-50))]" : cn(STEP_SURFACE, "text-primary-300"))}
          >
            <span className={cn("size-1.5 rounded-full", error ? "bg-[#f0646a]" : "bg-primary-500")} />
            {name} {result}
          </motion.span>
        );
      })}
    </CanvasPart>
  );
}
