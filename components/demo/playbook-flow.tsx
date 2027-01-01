"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { SquareSpinner } from "@/components/demo/spinners";
import { AssistantSteps, Chat, Check, CheckCircle, Close, TextCursor } from "@/components/icons";
import ClockPlay from "@/components/icons/clock-play";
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
};
export type FlowLink = readonly [from: string, to: string];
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

export const USED = "#5fc99b";
export const STEP_SURFACE = "bg-[color-mix(in_oklab,var(--color-primary-50)_8%,var(--color-primary-950))]";

type Spot = readonly [x: number, y: number];

/** A line between two steps. Its color runs along it once it is used. */
export function FlowLine({ from, to, used, color = USED, className }: {
  from: Spot;
  to: Spot;
  used: boolean;
  color?: string;
  className?: string;
}) {
  const bend = (to[0] - from[0]) * 0.5;
  const path = `M${from[0]} ${from[1]}C${from[0] + bend} ${from[1]} ${to[0] - bend} ${to[1]} ${to[0]} ${to[1]}`;
  return (
    <g fill="none" strokeLinecap="round" strokeWidth={1.6}>
      <path d={path} className={cn("stroke-primary-700 transition-opacity duration-500", className)} />
      <motion.path
        d={path}
        stroke={color}
        initial={false}
        animate={used ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
        transition={used ? { pathLength: { duration: 0.5, ease: "easeInOut" }, opacity: { duration: 0.05 } } : { duration: 0 }}
      />
    </g>
  );
}

/** What a step is, and how it is doing, above its box. */
export function StepName({ kind, status, className, style }: {
  kind: keyof typeof KINDS;
  status?: FlowStatus;
  className?: string;
  style?: React.CSSProperties;
}) {
  const { name, Icon, tint } = KINDS[kind];
  return (
    <p style={style} className={cn("flex items-start gap-1.5 px-0.5 text-primary-100", className, "leading-5")}>
      <Icon aria-hidden className={cn("mt-0.75 size-3.5 shrink-0", tint)} />
      {name}
      <span className="ml-auto flex h-5 items-center">
        {status === "running" && <SquareSpinner className="size-3 text-primary-200" />}
        {status === "waiting" && <span className="text-[#e5b04a]">Needs approval</span>}
        {status === "rejected" && <span className="flex items-center gap-1 text-[#e58a8a]"><Close aria-hidden className="size-2.5" />Rejected</span>}
        {status === "done" && <Check aria-hidden className="size-3" style={{ color: USED }} />}
      </span>
    </p>
  );
}

export function PlaybookFlow({ flow, size, status }: {
  flow: Flow;
  size: FlowSize;
  status: Readonly<Record<string, FlowStatus | undefined>>;
}) {
  const { width, height, header, text, small, clamp } = SIZES[size];
  const lay = layFlow(flow, size);
  const portY = (id: string) => lay.boxes.get(id)!.y + header + height / 2;
  const inputs = new Set(flow.links.map(([, to]) => to));
  const outputs = new Set(flow.links.map(([from]) => from));

  return (
    <div className="relative" style={{ width: lay.width, height: lay.height }}>
      <svg aria-hidden className="absolute inset-0 size-full overflow-visible">
        {flow.links.map(([from, to]) => (
          <FlowLine
            key={from + to}
            from={[lay.boxes.get(from)!.x + width + 4, portY(from)]}
            to={[lay.boxes.get(to)!.x - 4, portY(to)]}
            used={status[from] === "done" && !!status[to] && status[to] !== "skipped"}
            className={status[to] === "skipped" ? "opacity-40" : undefined}
          />
        ))}
      </svg>

      {flow.steps.map((step) => {
        const now = status[step.id];
        const plain = step.kind === "entry";
        return (
          <div
            key={step.id}
            style={{ left: lay.boxes.get(step.id)!.x, top: lay.boxes.get(step.id)!.y, width }}
            className={cn("absolute text-left transition-opacity duration-500", now === "skipped" && "opacity-35")}
          >
            <StepName kind={step.kind} status={now} className={small} style={{ height: header }} />
            <div
              style={{ height }}
              className={cn(
                "relative flex flex-col gap-1 rounded-2xl p-2 text-primary-100 outline-1 transition-[outline-color] duration-300", STEP_SURFACE,
                now === "running" || now === "waiting" ? "outline-primary-50/30" : "outline-transparent",
                plain && "justify-center px-3.5", text
              )}
            >
              {plain ? (
                <>
                  <p className={clamp}>{step.text}</p>
                  {step.detail && <p className={cn("text-primary-500", small)}>{step.detail}</p>}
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
              {outputs.has(step.id) && <Port className="left-full" />}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Where a line goes into a step, or comes out of it. */
export function Port({ className }: { className: string }) {
  return <span aria-hidden className={cn("absolute top-1/2 size-2 -translate-1/2 rounded-full bg-primary-500", className)} />;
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
