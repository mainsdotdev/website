"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FeatureCard, FIELD, FOCUS, PILL, RAISED } from "@/components/feature-card";
import { Bridge, Check, DeviceDesktop, DeviceLaptop, Lock, Page } from "@/components/icons";
import { useInView } from "@/hooks/useInView";
import { useSteps } from "@/hooks/useSteps";
import { FADE_IN_UP, FADE_IN_UP_DELAY } from "@/lib/animations";
import { cn } from "@/lib/utils";

/*
 * Two moments between Macs, in the app's own words: a page both of them
 * changed, and the codes that let a new one in.
 */

export function BridgePairSection() {
  return (
    <section aria-labelledby="bridge-pair-title" className="mx-auto max-w-[73.5rem] px-4 py-20 sm:px-8 sm:py-28">
      <motion.div {...FADE_IN_UP} className="max-w-xl">
        <h2 id="bridge-pair-title" className="text-3xl leading-[1.1] tracking-tight text-primary-50 sm:text-4xl">
          Works offline.
          <span className="block text-primary-500">Stays between your Macs.</span>
        </h2>
        <p className="mt-4 text-base leading-relaxed text-pretty text-primary-400">
          Each Mac keeps its own copy, and changes catch up when you’re back online. Everything is encrypted before it leaves, with a key only your devices hold.
        </p>
      </motion.div>

      <div className="mt-10 grid gap-4 sm:mt-12 lg:grid-cols-2 lg:gap-6">
        <motion.div {...FADE_IN_UP} className="flex">
          <FeatureCard
            Icon={Page}
            title="Both edits are kept"
            body="If two Macs change a page at the same time, you pick a version. The other stays in its history."
            className="h-120 sm:h-112"
            bodyClassName="max-w-96"
          >
            <VersionsScreen />
          </FeatureCard>
        </motion.div>
        <motion.div {...FADE_IN_UP_DELAY(0.06)} className="flex">
          <FeatureCard
            Icon={Lock}
            title="A new Mac needs your OK"
            body="Your two Macs trade codes before the new one can read anything. You can remove it at any time."
            className="h-120 sm:h-112"
            bodyClassName="max-w-96"
          >
            <CodesScreen />
          </FeatureCard>
        </motion.div>
      </div>
    </section>
  );
}

// ─── A page both Macs changed ────────────────────────────────────────────────

const VERSIONS = [
  {
    device: "MacBook Pro",
    time: "9:41 AM",
    Icon: DeviceLaptop,
    lines: [
      { text: "The van comes at nine.", changed: true },
      { text: "Plants go in the car, not the van." },
      { text: "Keys to Selin before six." },
    ],
  },
  {
    device: "Mac mini",
    time: "9:43 AM",
    Icon: DeviceDesktop,
    lines: [
      { text: "The van comes at ten.", changed: true },
      { text: "Plants go in the car, not the van." },
      { text: "Pizza for everyone who helps.", changed: true },
    ],
  },
];

const VERSIONS_MS = [900] as const;
const SHEET = { type: "spring", stiffness: 260, damping: 30 } as const;

function VersionsScreen() {
  const { ref, visible } = useInView(0.6);
  const arrived = useSteps(VERSIONS_MS, visible) > 0;
  const [front, setFront] = useState(0);

  return (
    <div ref={ref} className="absolute inset-x-5 top-5 bottom-40 text-[13px] text-primary-100 sm:inset-x-7 sm:top-7">
      <motion.div
        initial={false}
        animate={arrived ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
        transition={{ duration: 0.4, delay: arrived ? 0.35 : 0 }}
        className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2"
      >
        <p role="status">Edited on two devices at the same time.</p>
        <button type="button" onClick={() => setFront(1 - front)} className={cn(PILL, FOCUS, "cursor-pointer text-xs transition-colors hover:text-primary-50")}>
          View the other version
        </button>
      </motion.div>

      <div className="relative mt-9 h-52">
        {VERSIONS.map(({ device, time, Icon, lines }, index) => {
          const isFront = index === front;
          return (
            <motion.div
              key={device}
              aria-hidden={!isFront}
              initial={false}
              animate={isFront ? { y: 0, scale: 1, opacity: 1 } : { y: arrived ? -18 : 0, scale: 0.94, opacity: arrived ? 1 : 0 }}
              transition={SHEET}
              style={{ zIndex: isFront ? 1 : 0, transformOrigin: "50% 0%" }}
              className={cn("absolute inset-0 overflow-hidden rounded-xl px-5 py-4 transition-colors duration-300", isFront ? "bg-primary-950" : "bg-[color-mix(in_oklab,var(--color-primary-50)_7%,var(--panel))]")}
            >
              <motion.div initial={false} animate={{ opacity: isFront ? 1 : 0 }} transition={{ duration: 0.2 }}>
                <p className="flex items-center gap-1.5 text-xs text-primary-500">
                  <Icon aria-hidden className="size-3.5" />
                  {device} · {time}
                </p>
                <p className="mt-3 mb-2.5 text-lg font-semibold tracking-tight text-primary-50">Moving day</p>
                {lines.map(({ text, changed }) => (
                  <p key={text} className="py-1 leading-snug text-primary-200">
                    <span className={cn(changed && "-mx-1 rounded-[0.3em] bg-[#245ee5]/28 box-decoration-clone px-1 py-0.5")}>{text}</span>
                  </p>
                ))}
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Letting a new Mac in ────────────────────────────────────────────────────

const CODE = "K7QF-4PMX-2HTD";
const JOIN_CODE = "9RWC-VB3N-J6GE";
const LETTERS = CODE.length;
/** Shown on one Mac, typed on the other, then the same the other way around. */
const CODES_MS = [700, ...Array<number>(LETTERS).fill(70), 800, ...Array<number>(LETTERS).fill(70), 600];

function CodesScreen() {
  const { ref, visible } = useInView(0.6);
  const step = useSteps(CODES_MS, visible);
  const typed = Math.min(LETTERS, Math.max(0, step - 1));
  const approved = step > LETTERS + 1;
  const joined = Math.min(LETTERS, Math.max(0, step - LETTERS - 2));
  const ready = step >= CODES_MS.length;

  return (
    <div ref={ref} aria-hidden className="absolute inset-x-5 top-5 bottom-40 flex flex-col text-[13px] sm:inset-x-7 sm:top-7">
      <div className="grid flex-1 content-start gap-x-3 gap-y-2.5 [grid-template-columns:1fr_1fr] sm:gap-x-4">
        <p className="flex items-center gap-1.5 pb-1 text-primary-100">
          <DeviceDesktop className="size-4 text-primary-400" />
          Mac mini
          <span className="text-primary-500">New</span>
        </p>
        <p className="flex items-center gap-1.5 pb-1 text-primary-100">
          <DeviceLaptop className="size-4 text-primary-400" />
          MacBook Pro
        </p>
        <Code label="Its code" value={CODE} shown />
        <Code label="Type it here" value={CODE.slice(0, typed)} done={typed === LETTERS} />
        <Code label="Type it here" value={JOIN_CODE.slice(0, joined)} done={joined === LETTERS} />
        <Code label="Join code" value={approved ? JOIN_CODE : ""} shown />
      </div>
      <motion.p
        initial={false}
        animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 6 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-center gap-2 text-primary-300"
      >
        <Bridge className="size-4 text-[#7da2f5]" />
        Mac mini is syncing
      </motion.p>
    </div>
  );
}

/** One Mac's side of a code: shown to be read, or a field it's typed into. */
function Code({ label, value, shown, done }: { label: string; value: string; shown?: boolean; done?: boolean }) {
  return (
    <div className={cn("rounded-xl px-3 pt-3 pb-3.5 sm:px-4 sm:pt-3.5 sm:pb-4", shown ? RAISED : FIELD)}>
      <p className="flex h-4 items-center justify-between text-xs text-primary-500">
        {label}
        <motion.span initial={false} animate={{ opacity: done ? 1 : 0, scale: done ? 1 : 0.5 }} transition={{ type: "spring", stiffness: 420, damping: 24 }} className="grid size-4 place-items-center rounded-full bg-[#245ee5] text-[#fff]">
          <Check className="size-2.5" />
        </motion.span>
      </p>
      <p className="mt-2.5 h-6 font-mono text-[11px] whitespace-nowrap text-primary-50 sm:text-base">
        {value}
        {!shown && !done && <span className="ml-px inline-block h-[1.1em] w-px translate-y-[0.2em] animate-pulse bg-primary-300" />}
      </p>
    </div>
  );
}
