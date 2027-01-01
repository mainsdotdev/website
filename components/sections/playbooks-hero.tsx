"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { FlowStage, layFlow, PlaybookFlow, type Flow, type FlowStatus } from "@/components/demo/playbook-flow";
import { FOCUS } from "@/components/feature-card";
import { CheckCircle, Refresh } from "@/components/icons";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { FADE_IN_BLUR_UP_DELAY } from "@/lib/animations";
import { cn } from "@/lib/utils";

/*
 * A playbook on the page itself, with no window around it. It runs up to its
 * approval, then waits there for the visitor.
 */

const FLOW: Flow = {
  steps: [
    { id: "entry", kind: "entry", col: 0, row: 0, text: "Fridays at 5:00 PM", detail: "Starts by itself" },
    { id: "mate", kind: "mate", col: 1, row: 0, text: "Go through the past seven days. Group what’s done, what’s blocked, and what’s next.", detail: "Quill" },
    { id: "approval", kind: "approval", col: 2, row: 0, text: "Save this weekly report to Atlas and notify me?" },
    { id: "page", kind: "output", col: 3, row: -0.5, text: "Atlas page", detail: "Weekly report" },
    { id: "notify", kind: "output", col: 3, row: 0.5, text: "Notification", detail: "Weekly report is ready" },
  ],
  links: [["entry", "mate"], ["mate", "approval"], ["approval", "page"], ["approval", "notify"]],
};
const LAY = layFlow(FLOW, "large");
const HEIGHT = 512;

const REPORT = [
  { title: "Done", items: ["Search finds playbooks", "Two bugs in the exporter"] },
  { title: "Blocked", items: ["Billing test needs a key"] },
  { title: "Next", items: ["Shorter setup screen"] },
];

type Phase = "idle" | "working" | "waiting" | "saving" | "saved" | "rejected";
/** The phases that move on by themselves. */
const NEXT: Partial<Record<Phase, readonly [Phase, number]>> = {
  idle: ["working", 900],
  working: ["waiting", 2400],
  saving: ["saved", 1100],
};

function statuses(phase: Phase): Record<string, FlowStatus | undefined> {
  if (phase === "idle") return {};
  if (phase === "working") return { entry: "done", mate: "running" };
  const before = { entry: "done", mate: "done" } as const;
  if (phase === "waiting") return { ...before, approval: "waiting" };
  if (phase === "rejected") return { ...before, approval: "rejected", page: "skipped", notify: "skipped" };
  const outputs = phase === "saving" ? "running" : "done";
  return { ...before, approval: "done", page: outputs, notify: outputs };
}

export function PlaybooksHero() {
  const [state, setPhase] = useState<Phase>("idle");
  const reducedMotion = usePrefersReducedMotion();
  const { ref, visible } = useInView(0.5);
  // Without motion it is already at the part that needs you.
  const next = NEXT[state];
  const phase = reducedMotion && (state === "idle" || state === "working") ? "waiting" : state;

  useEffect(() => {
    if (!visible || !next) return;
    const timer = setTimeout(() => setPhase(next[0]), next[1]);
    return () => clearTimeout(timer);
  }, [visible, next]);

  const looking = phase === "idle" ? "entry" : phase === "working" ? "mate" : phase === "waiting" || phase === "rejected" ? "approval" : "page";
  const over = phase === "saved" || phase === "rejected";
  const approvalX = LAY.boxes.get("approval")!.x;

  return (
    <motion.div {...FADE_IN_BLUR_UP_DELAY(0.6)} className="overflow-x-clip px-4 pb-16 sm:px-8">
      <div ref={ref} role="group" aria-label="A playbook that writes a weekly report and asks before saving it" className="mx-auto max-w-[79rem]">
        <FlowStage width={LAY.width} height={HEIGHT} focus={LAY.center(looking)}>
          <PlaybookFlow flow={FLOW} size="large" status={statuses(phase)} />

          {/* Pinned to the canvas by whoever made it. */}
          <Reminder pointing={phase === "waiting"} />

          <div style={{ left: approvalX, top: 246 }} className="absolute w-66">
            <AnimatePresence mode="wait" initial={false}>
              {phase === "waiting" && (
                <motion.div
                  key="review"
                  role="group"
                  aria-label="Review the report"
                  initial={{ opacity: 0, y: -10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.18 } }}
                  transition={{ type: "spring", stiffness: 300, damping: 28 }}
                  style={{ transformOrigin: "50% 0" }}
                  className="rounded-2xl bg-[color-mix(in_oklab,var(--color-primary-50)_8%,var(--color-primary-950))] p-4 text-left text-[13px] text-primary-300"
                >
                  <p className="text-sm font-medium text-primary-50">Weekly report</p>
                  <dl className="mt-2.5 space-y-2">
                    {REPORT.map(({ title, items }) => (
                      <div key={title} className="grid grid-cols-[4rem_1fr] leading-snug">
                        <dt className="text-primary-500">{title}</dt>
                        {items.map((item) => <dd key={item} className="col-start-2">{item}</dd>)}
                      </div>
                    ))}
                  </dl>
                  <div className="mt-4 flex justify-end gap-2">
                    <button type="button" onClick={() => setPhase("rejected")} className={cn("cursor-pointer rounded-xl bg-primary-50/8 px-3.5 py-2 text-primary-200 transition-colors hover:bg-primary-50/14", FOCUS)}>
                      Reject
                    </button>
                    <button type="button" onClick={() => setPhase("saving")} className={cn("flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary-50 px-3.5 py-2 font-medium text-primary-950 transition-colors hover:bg-primary-100", FOCUS)}>
                      <CheckCircle aria-hidden className="size-4" />
                      Approve
                    </button>
                  </div>
                </motion.div>
              )}
              {over && (
                <motion.button
                  key="again"
                  type="button"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: 0.5 }}
                  onClick={() => setPhase("idle")}
                  className={cn("mx-auto flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm text-primary-400 transition-colors hover:text-primary-50", FOCUS)}
                >
                  <Refresh aria-hidden className="size-3.5" />
                  Run it again
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          <div aria-live="polite" style={{ left: LAY.boxes.get("notify")!.x, top: LAY.height + 26 }} className="absolute w-66">
            <AnimatePresence>
              {phase === "saved" && (
                <motion.div
                  initial={{ opacity: 0, x: 48 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 48 }}
                  transition={{ type: "spring", stiffness: 240, damping: 26 }}
                  className="flex items-center gap-3 rounded-[1.25rem] bg-[color-mix(in_oklab,var(--color-primary-50)_14%,var(--color-primary-950))] p-3 text-left text-[13px] leading-snug"
                >
                  <Image src="/app-icons/mains.webp" alt="" width={36} height={36} className="size-9 shrink-0" />
                  <span>
                    <span className="block font-medium text-primary-50">Weekly report is ready</span>
                    <span className="text-primary-300">Saved to Atlas</span>
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </FlowStage>
      </div>
    </motion.div>
  );
}

/** A sticky note, and an arrow in pen to what it means. */
function Reminder({ pointing }: { pointing: boolean }) {
  return (
    <div aria-hidden>
      <p style={{ left: 168, top: 306 }} className="absolute w-52 rounded-xs bg-[color-mix(in_srgb,#c98500_39%,#fff)] p-4 text-left text-base leading-snug text-[#141414]">
        Read it before it goes out. Nothing gets saved until I say so.
      </p>
      <svg viewBox="0 0 260 90" fill="none" stroke="color-mix(in srgb, #c98500 65%, #fff)" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" style={{ left: 392, top: 322 }} className="absolute w-65">
        {["M6 58C48 84 92 78 98 48C102 24 72 22 74 48C77 80 158 78 236 34", "M206 26C218 28 228 30 238 33C232 42 226 52 222 64"].map((path, index) => (
          <motion.path
            key={path}
            d={path}
            initial={false}
            animate={pointing ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
            transition={pointing ? { pathLength: { duration: index ? 0.22 : 0.7, delay: index ? 1.05 : 0.35, ease: "easeInOut" }, opacity: { duration: 0.01, delay: index ? 1.05 : 0.35 } } : { duration: 0.2 }}
          />
        ))}
      </svg>
    </div>
  );
}
