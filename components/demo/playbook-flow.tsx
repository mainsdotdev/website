"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { SquareSpinner } from "@/components/demo/spinners";
import { AssistantSteps, Chat, Check, CheckCircle, Close, Fork, Merge, TextCursor } from "@/components/icons";
import ClockPlay from "@/components/icons/clock-play";
import Condition from "@/components/icons/condition";
import DocumentSparkle from "@/components/icons/document-sparkle";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";

/*
 * A playbook as the app's canvas draws it: steps with ports on their sides and
 * the lines between them, on a grid of columns and rows.
 */

const KINDS = {
  entry: { name: "Entry", Icon: ClockPlay, tint: "text-[#5ea0ee]" },
  prompt: { name: "Prompt", Icon: TextCursor, tint: "text-[#e07a4c]" },
  run: { name: "Run", Icon: Chat, tint: "text-[#5ea0ee]" },
  mate: { name: "Mate", Icon: AssistantSteps, tint: "text-[#34b586]" },
  condition: { name: "Condition", Icon: Condition, tint: "text-violet-400" },
  parallel: { name: "Parallel", Icon: Fork, tint: "text-[#5ea0ee]" },
  merge: { name: "Merge", Icon: Merge, tint: "text-[#5ea0ee]" },
  approval: { name: "Approval", Icon: CheckCircle, tint: "text-[#d9a02f]" },
  output: { name: "Output", Icon: DocumentSparkle, tint: "text-[#e0719a]" },
};

export type FlowStep = {
  id: string;
  kind: keyof typeof KINDS;
  col: number;
  /** Rows can be halves, as for two steps beside one. */
  row: number;
  text: string;
  detail?: string;
  /** Named ways out, for a step that picks one. */
  exits?: readonly string[];
};
export type FlowLink = readonly [from: string, to: string, exit?: string];
export type Flow = { steps: readonly FlowStep[]; links: readonly FlowLink[] };
export type FlowStatus = "running" | "waiting" | "done" | "rejected" | "skipped";

const SIZES = {
  large: { width: 264, height: 118, header: 26, gapX: 68, gapY: 30, text: "text-[13px] leading-[1.4]", small: "text-xs", clamp: "line-clamp-3" },
  small: { width: 200, height: 76, header: 24, gapX: 40, gapY: 22, text: "text-xs leading-[1.35]", small: "text-[11px]", clamp: "line-clamp-2" },
};
export type FlowSize = keyof typeof SIZES;

/** Where every step sits, and how much room they take together. */
export function layFlow({ steps }: Flow, size: FlowSize) {
  const { width, height, header, gapX, gapY } = SIZES[size];
  const top = Math.min(...steps.map((step) => step.row));
  const rows = Math.max(...steps.map((step) => step.row)) - top;
  const columns = Math.max(...steps.map((step) => step.col));
  const boxes = new Map(steps.map((step) => [step.id, {
    x: step.col * (width + gapX),
    y: (step.row - top) * (header + height + gapY),
  }]));
  return {
    boxes,
    width: (columns + 1) * (width + gapX) - gapX,
    height: (rows + 1) * (header + height + gapY) - gapY,
    center: (id: string) => boxes.get(id)!.x + width / 2,
  };
}

const USED = "#5fc99b";

export function PlaybookFlow({ flow, size, status, taken }: {
  flow: Flow;
  size: FlowSize;
  status: Readonly<Record<string, FlowStatus | undefined>>;
  /** The way out a condition picked. */
  taken?: string;
}) {
  const { width, height, header, text, small, clamp } = SIZES[size];
  const lay = layFlow(flow, size);
  const byId = new Map(flow.steps.map((step) => [step.id, step]));
  const portY = (step: FlowStep, exit?: string) => {
    const at = exit && step.exits ? (step.exits.indexOf(exit) + 0.5) / step.exits.length : 0.5;
    return lay.boxes.get(step.id)!.y + header + height * at;
  };
  const inputs = new Set(flow.links.map(([, to]) => to));

  return (
    <div className="relative" style={{ width: lay.width, height: lay.height }}>
      <svg aria-hidden fill="none" strokeLinecap="round" strokeWidth={1.6} className="absolute inset-0 size-full overflow-visible">
        {flow.links.map(([from, to, exit]) => {
          const startX = lay.boxes.get(from)!.x + width + 4;
          const endX = lay.boxes.get(to)!.x - 4;
          const startY = portY(byId.get(from)!, exit);
          const endY = portY(byId.get(to)!);
          const bend = (endX - startX) * 0.5;
          const path = `M${startX} ${startY}C${startX + bend} ${startY} ${endX - bend} ${endY} ${endX} ${endY}`;
          const reached = status[from] === "done" && !!status[to] && status[to] !== "skipped" && (!exit || !taken || exit === taken);
          return (
            <g key={from + to}>
              <path d={path} className={cn("stroke-primary-700 transition-opacity duration-500", status[to] === "skipped" && "opacity-40")} />
              <motion.path
                d={path}
                stroke={USED}
                initial={false}
                animate={reached ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
                transition={reached ? { pathLength: { duration: 0.5, ease: "easeInOut" }, opacity: { duration: 0.05 } } : { duration: 0 }}
              />
            </g>
          );
        })}
      </svg>

      {flow.steps.map((step) => {
        const { name, Icon, tint } = KINDS[step.kind];
        const now = status[step.id];
        const plain = step.kind === "entry" || step.exits || step.kind === "parallel" || step.kind === "merge";
        const outs = step.exits ?? (flow.links.some(([from]) => from === step.id) ? [undefined] : []);
        return (
          <div
            key={step.id}
            style={{ left: lay.boxes.get(step.id)!.x, top: lay.boxes.get(step.id)!.y, width }}
            className={cn("absolute text-left transition-opacity duration-500", now === "skipped" && "opacity-35")}
          >
            <p style={{ height: header }} className={cn("flex items-start gap-1.5 px-0.5 text-primary-100", small, "leading-5")}>
              <Icon aria-hidden className={cn("mt-0.75 size-3.5 shrink-0", tint)} />
              {name}
              <span className="ml-auto flex h-5 items-center">
                {now === "running" && <SquareSpinner className="size-3 text-primary-200" />}
                {now === "waiting" && <span className="text-[#e5b04a]">Needs approval</span>}
                {now === "rejected" && <span className="flex items-center gap-1 text-[#e58a8a]"><Close aria-hidden className="size-2.5" />Rejected</span>}
                {now === "done" && <Check aria-hidden className="size-3" style={{ color: USED }} />}
              </span>
            </p>
            <div
              style={{ height }}
              className={cn(
                "relative flex flex-col gap-1 rounded-2xl bg-[color-mix(in_oklab,var(--color-primary-50)_8%,var(--color-primary-950))] p-2 text-primary-100 outline-1 transition-[outline-color] duration-300",
                now === "running" || now === "waiting" ? "outline-primary-50/30" : "outline-transparent",
                plain && "justify-center px-3.5", text
              )}
            >
              {plain ? (
                <>
                  {step.detail && step.kind !== "entry" && <p className={cn("text-primary-500", small)}>{step.detail}</p>}
                  <p className={cn(clamp, step.exits && "pr-14")}>{step.text}</p>
                  {step.detail && step.kind === "entry" && <p className={cn("text-primary-500", small)}>{step.detail}</p>}
                </>
              ) : (
                <>
                  <div className="flex min-h-0 flex-1 items-center rounded-[10px] bg-primary-950/55 px-2.5">
                    <p className={clamp}>{step.text}</p>
                  </div>
                  {step.detail && <p className={cn("truncate px-2.5 pb-0.5 text-primary-500", small)}>{step.detail}</p>}
                </>
              )}
              {inputs.has(step.id) && <Port className="left-0" />}
              {outs.map((exit, index) => {
                const top = `${((index + 0.5) / outs.length) * 100}%`;
                return (
                  <span key={exit ?? "out"}>
                    {exit && (
                      <span style={{ top }} className={cn("absolute right-3.5 -translate-y-1/2 transition-colors", small, exit === taken ? "text-primary-100" : "text-primary-500")}>
                        {exit}
                      </span>
                    )}
                    <Port className="left-full" top={top} />
                  </span>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Port({ className, top = "50%" }: { className: string; top?: string }) {
  return <span aria-hidden style={{ top }} className={cn("absolute size-2 -translate-1/2 rounded-full bg-primary-500", className)} />;
}

/**
 * Fits a drawing of a fixed size to its container. Below `minScale` it stops
 * shrinking and moves sideways instead, to keep `focus` in the middle.
 */
export function FlowStage({ width, height, focus, minScale = 0.8, className, children }: {
  width: number;
  height: number;
  /** The x to look at when it doesn't all fit. */
  focus: number;
  minScale?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(width);
  const reducedMotion = usePrefersReducedMotion();
  useLayoutEffect(() => {
    const element = frame.current;
    if (!element) return;
    const measure = () => setRoom(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const scale = Math.max(minScale, Math.min(1, room / width));
  const spare = room - width * scale;
  const x = spare >= 0 ? spare / 2 : Math.max(spare, Math.min(0, room / 2 - focus * scale));

  return (
    <div ref={frame} className={cn("w-full", className)} style={{ height: height * scale }}>
      <motion.div
        initial={false}
        animate={{ x }}
        transition={reducedMotion || spare >= 0 ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 20 }}
        style={{ width, height, scale, transformOrigin: "0 0" }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/** Steps that go at the same time, and for how long. */
export type FlowWave = { ids: readonly string[]; ms: number };

/** What a condition picks, and the steps that leaves out. */
export type FlowChoice = { at: string; exit: string; skipped: readonly string[] };

/** Runs a flow through its waves once `run` is on; reduced motion shows it finished. */
export function useFlowRun(waves: readonly FlowWave[], run: boolean, choice?: FlowChoice) {
  const [wave, setWave] = useState(-1);
  const reducedMotion = usePrefersReducedMotion();
  useEffect(() => {
    if (!run || reducedMotion || wave >= waves.length) return;
    const timer = setTimeout(() => setWave(wave + 1), wave < 0 ? 700 : waves[wave].ms);
    return () => clearTimeout(timer);
  }, [run, reducedMotion, wave, waves]);

  const at = reducedMotion ? waves.length : wave;
  const status: Record<string, FlowStatus | undefined> = {};
  waves.forEach(({ ids }, index) => ids.forEach((id) => {
    status[id] = index < at ? "done" : index === at ? "running" : undefined;
  }));
  const taken = choice && status[choice.at] === "done" ? choice.exit : undefined;
  if (choice && taken) choice.skipped.forEach((id) => { status[id] = "skipped"; });
  return { at, status, taken, finished: at >= waves.length };
}
