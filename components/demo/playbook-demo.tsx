"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion, useMotionValue } from "framer-motion";
import { ChromeTitleBar, WindowTitle } from "@/components/demo/dev-window-chrome";
import { MAX_ZOOM, MIN_ZOOM, PlaybookTools } from "@/components/demo/playbook-tools";
import { ScaleToFit } from "@/components/demo/scale-to-fit";
import { SquareSpinner } from "@/components/demo/spinners";
import {
  getHandoffProgress, HANDOFF_ENTRIES, HANDOFF_RUNS, HANDOFF_TITLE,
  TeamHandoffGraph, type HandoffEntry,
} from "@/components/demo/team-handoff-graph";
import { ChevronDown, Clock, Close, Play, Playbooks } from "@/components/icons";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";

type Run = { entries: readonly HandoffEntry[]; elapsed: number; manual: boolean };

const RUN_OPTIONS = [
  { entries: HANDOFF_ENTRIES, label: "Run both", detail: "Morning priorities and evening recap", mobileLabel: "Run both" },
  ...HANDOFF_ENTRIES.map((entry) => ({
    entries: [entry],
    label: HANDOFF_RUNS[entry].label,
    detail: HANDOFF_RUNS[entry].schedule,
    mobileLabel: `Run ${entry} handoff`,
  })),
];

const GRAPH_DESIGN_ZOOM = 72;
const FIT_ZOOM = 60;

const BUTTON = "shrink-0 cursor-pointer rounded-lg bg-primary-50 px-3 font-medium text-primary-950 transition-colors hover:bg-primary-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-50 disabled:cursor-default disabled:opacity-45";
const TOOL = "grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg text-primary-200 hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-white disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent [&>svg]:size-4";
const DOCK = "flex items-center gap-0.5 rounded-[13px] bg-[#202020] p-1 shadow-md shadow-black/15";

/** The same sample workflow plays in the hero and can be run by hand on /playbooks. */
export function PlaybookDemo({
  bare = false,
  playing = false,
  onComplete,
  onVisitorInteract,
}: {
  bare?: boolean;
  playing?: boolean;
  onComplete?: () => void;
  onVisitorInteract?: () => void;
}) {
  const [run, setRun] = useState<Run | null>(null);
  const [runMenuOpen, setRunMenuOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [zoom, setZoom] = useState(FIT_ZOOM);
  const [pan, setPan] = useState(false);
  const panX = useMotionValue(0);
  const panY = useMotionValue(0);
  const runControlsRef = useRef<HTMLDivElement>(null);
  const runButtonRef = useRef<HTMLButtonElement>(null);
  const runMenuId = useId();
  const historyId = useId();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const narrow = useMediaQuery("(width < 64rem)");

  const progress = run?.entries.map((entry) => getHandoffProgress(entry, run.elapsed)) ?? [];
  const nextAt = Math.min(...progress.map((item) => item.nextAt));
  const running = Number.isFinite(nextAt);
  const manualRunning = running && !!run?.manual;
  const status = [...new Set(progress.map((item) => item.status))].join(" · ") || "Ready to run";

  useEffect(() => {
    if (!run?.manual && (!playing || reducedMotion)) return;

    if (run && !Number.isFinite(nextAt)) return;
    const next = run
      ? { ...run, elapsed: nextAt }
      : { entries: HANDOFF_ENTRIES, elapsed: 0, manual: false };
    const delay = run ? nextAt - run.elapsed : 800;

    let timer: number | undefined;
    const schedule = () => {
      window.clearTimeout(timer);
      if (document.hidden) return;
      timer = window.setTimeout(() => {
        setRun(next);
        if (!next.manual && next.entries.every((entry) => getHandoffProgress(entry, next.elapsed).complete)) {
          onComplete?.();
        }
      }, delay);
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [nextAt, onComplete, playing, reducedMotion, run]);

  useEffect(() => {
    if (!runMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!runControlsRef.current?.contains(event.target as Node)) setRunMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [runMenuOpen]);

  const start = (entries: readonly HandoffEntry[]) => {
    onVisitorInteract?.();
    setRunMenuOpen(false);
    setHistoryOpen(false);
    setRun({ entries, elapsed: 0, manual: true });
  };

  const fit = () => {
    onVisitorInteract?.();
    setZoom(FIT_ZOOM);
    panX.set(0);
    panY.set(0);
  };
  const changeZoom = (nextZoom: number) => {
    onVisitorInteract?.();
    setZoom(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoom)));
  };

  const frame = (
    <div inert={narrow} className="flex size-full flex-col overflow-hidden bg-[#0c0c0c] text-left text-primary-200 select-none">
      <ChromeTitleBar
        sidebar={false}
        title={(
          <h2 className="min-w-0">
            <WindowTitle icon={
              <span aria-hidden className="flex shrink-0 items-center gap-0.5 text-primary-200">
                <Playbooks className="size-3.5" />
                <ChevronDown className="size-2.5" />
              </span>
            }>
              {HANDOFF_TITLE}
            </WindowTitle>
          </h2>
        )}
        actions={<Close aria-hidden className="size-3 text-primary-400" />}
      />

      <section
        aria-label="Team handoff workflow"
        className="relative isolate flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[#151515] bg-[radial-gradient(circle,#383838_0.55px,transparent_0.7px)] bg-size-[9px_9px]"
      >
        <motion.div
          className={cn("absolute inset-0 flex items-center justify-center", pan && "touch-none cursor-grab active:cursor-grabbing")}
          style={{ x: panX, y: panY }}
          drag={pan && !narrow}
          dragConstraints={{ left: -430, right: 430, top: -230, bottom: 230 }}
          dragMomentum={false}
          onDragStart={onVisitorInteract}
        >
          <motion.div
            className="shrink-0"
            initial={false}
            animate={{ scale: zoom / GRAPH_DESIGN_ZOOM }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
          >
            <TeamHandoffGraph progress={progress} reducedMotion={reducedMotion} />
          </motion.div>
        </motion.div>

        <div
          ref={runControlsRef}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !runMenuOpen) return;
            setRunMenuOpen(false);
            runButtonRef.current?.focus();
          }}
          className="absolute top-3 right-3 z-10 grid justify-items-end gap-2"
        >
          <div className={DOCK}>
            <button
              type="button"
              aria-label="Run history"
              aria-expanded={historyOpen}
              aria-controls={historyOpen ? historyId : undefined}
              title="Run history"
              disabled={!run}
              className={cn(TOOL, historyOpen && "bg-white/8")}
              onClick={() => {
                onVisitorInteract?.();
                setRunMenuOpen(false);
                setHistoryOpen((open) => !open);
              }}
            >
              <Clock aria-hidden />
            </button>
            <button
              ref={runButtonRef}
              type="button"
              aria-expanded={runMenuOpen}
              aria-controls={runMenuOpen ? runMenuId : undefined}
              aria-disabled={manualRunning}
              onClick={() => {
                if (manualRunning) return;
                onVisitorInteract?.();
                setHistoryOpen(false);
                setRunMenuOpen((open) => !open);
              }}
              className="flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-[#2165ea] px-2.5 text-[11px] font-medium text-white transition-colors hover:bg-[#3678fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white aria-disabled:cursor-default aria-disabled:opacity-60"
            >
              {running ? <SquareSpinner className="size-2.5" /> : <Play aria-hidden className="size-3" />}
              {running ? "Running" : "Run"}
              {!manualRunning && <ChevronDown aria-hidden className="size-2.5" />}
            </button>
          </div>
          {runMenuOpen && (
            <div id={runMenuId} role="group" aria-label="Run from" className="w-48 rounded-xl bg-[#202020] p-1.5 text-xs shadow-xl shadow-black/30">
              {RUN_OPTIONS.map(({ entries, label, detail }) => (
                <button
                  key={label}
                  type="button"
                  className="flex w-full cursor-pointer flex-col gap-0.5 rounded-lg px-2 py-1.5 text-left text-primary-100 hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-white"
                  onClick={() => {
                    runButtonRef.current?.focus();
                    start(entries);
                  }}
                >
                  {label}
                  <span className="text-[9px] text-primary-400">{detail}</span>
                </button>
              ))}
            </div>
          )}
          {historyOpen && (
            <div id={historyId} className="grid w-50 gap-2 rounded-xl bg-[#202020] px-3 py-2.5 text-xs shadow-xl shadow-black/30">
              {progress.map(({ entry, status }) => (
                <div key={entry}>
                  <p className="font-medium text-primary-100">{HANDOFF_RUNS[entry].label}</p>
                  <p className="mt-1 text-[11px] text-primary-400">{status}</p>
                </div>
              ))}
            </div>
          )}
        </div>
        <span role={run?.manual && !narrow ? "status" : undefined} className="sr-only">{status}</span>

        <div className="pointer-events-none absolute inset-x-0 bottom-19 flex justify-center gap-2">
          {progress.filter((item) => item.complete).map(({ entry, status }) => {
            const { Icon } = HANDOFF_RUNS[entry];
            return (
              <motion.div
                key={entry}
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.25 }}
                className="flex items-center gap-2.5 rounded-xl border border-primary-50/12 bg-[#202020] px-3 py-2 text-[11px] shadow-xl shadow-black/30"
              >
                <Icon aria-hidden className={cn("size-3.5", entry === "morning" ? "text-amber-300" : "text-emerald-300")} />
                <span>{status}</span>
              </motion.div>
            );
          })}
        </div>

        <PlaybookTools pan={pan} zoom={zoom} onPan={setPan} onZoom={changeZoom} onFit={fit} />
      </section>
    </div>
  );

  if (bare) return frame;

  return (
    <>
      <ScaleToFit designWidth={1152} designHeight={648} className="rounded-xl ring-1 ring-primary-50/12 sm:rounded-2xl">
        {frame}
      </ScaleToFit>
      <div className="mt-4 flex flex-col items-center gap-3 text-sm lg:hidden">
        <span role="status" className="text-primary-300">{status}</span>
        <div className="flex flex-wrap justify-center gap-2">
          {RUN_OPTIONS.map(({ entries, mobileLabel }) => (
            <button key={mobileLabel} type="button" onClick={() => start(entries)} disabled={running} className={cn(BUTTON, "min-h-11")}>
              {mobileLabel}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
