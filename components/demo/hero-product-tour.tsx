"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { AtlasWindow } from "@/components/demo/atlas-demo";
import { DevAppWindow } from "@/components/demo/dev-app-window";
import { type MateProfileTab } from "@/components/demo/mate-profile";
import { MatesWindow, type MateActiveRun } from "@/components/demo/mates-demo";
import { RELEASE_MATES, type Mate } from "@/components/demo/mates-demo-data";
import { PlaybookDemo } from "@/components/demo/playbook-demo";
import { ScaleToFit } from "@/components/demo/scale-to-fit";
import { type SplitTourStep } from "@/components/demo/split-panes";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";

type Scene = "code" | "mates" | "atlas" | "playbooks";

const SCENES: readonly { id: Scene; label: string }[] = [
  { id: "code", label: "Code" },
  { id: "mates", label: "Mates" },
  { id: "atlas", label: "Atlas" },
  { id: "playbooks", label: "Playbooks" },
];

const DESIGN_WIDTH = 1152;
const DESIGN_HEIGHT = 648;

/**
 * Scene 1 choreography: genie restore/minimize, then drag the split divider
 * right, left, and back to balanced before transitioning into Mates.
 */
const CODE_TOUR_STEPS: readonly SplitTourStep[] = [
  { pane: "browser", action: "restore", waitMs: 1200 },
  { pane: "browser", action: "minimize", waitMs: 2100 },
  { action: "resize", weights: { codex: 1.65, claude: 0.85 }, waitMs: 550, durationMs: 620 },
  { action: "resize", weights: { codex: 0.88, claude: 1.55 }, waitMs: 480, durationMs: 700 },
  { action: "resize", weights: { codex: 1.35, claude: 1.0 }, waitMs: 480, durationMs: 520 },
];

/** Quick express playback rate for the Atlas authoring scene inside the hero tour. */
const ATLAS_EXPRESS_RATE = 3.2;

type MatesBeat = {
  mateIndex: number;
  tab: MateProfileTab;
  waitMs: number;
};

/** Scene 2 choreography: switch teammates (shifting accent) and open a profile tab. */
const MATES_BEATS: readonly MatesBeat[] = [
  { mateIndex: 1, tab: "details", waitMs: 1350 },
  { mateIndex: 1, tab: "assignments", waitMs: 1350 },
  { mateIndex: 2, tab: "routines", waitMs: 1400 },
];

/** Active background run highlighted on Orbit in the hero tour's Mates scene. */
const MATES_ACTIVE_RUN: MateActiveRun = {
  mateName: "Orbit",
  label: "Checking PR #184 merge status…",
  elapsed: "0m 42s",
};

const SCENE_TRANSITION = { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const };

/**
 * Multi-scene desktop demo for the home hero:
 * Code (genie + pane resize) -> Mates (profiles) -> Atlas (authoring) -> Playbooks (Team handoff).
 * Loops smoothly while in view and pauses immediately if the visitor interacts.
 */
export function HeroProductTour({ className }: { className?: string }) {
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [scene, setScene] = useState<Scene>("code");
  const [paused, setPaused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [runKey, setRunKey] = useState(0);

  // Controlled state for the Mates scene so the tour and visitor share it seamlessly.
  const [mate, setMate] = useState<Mate>(RELEASE_MATES[0]);
  const [mateTab, setMateTab] = useState<MateProfileTab>("details");

  const [finishedScene, setFinishedScene] = useState<"atlas" | "playbooks" | null>(null);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting && entry.intersectionRatio >= 0.35);
      },
      { threshold: [0, 0.35, 0.6] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const goToScene = useCallback((next: Scene, byVisitor = false) => {
    setFinishedScene(null);
    setScene(next);
    setRunKey((key) => key + 1);
    if (next === "mates") {
      setMate(RELEASE_MATES[0]);
      setMateTab("details");
    }
    if (byVisitor) {
      // Jumping directly plays the chosen scene immediately without auto-cycling away.
      setPaused(false);
      setPinned(true);
    }
  }, []);

  const handleVisitorInteract = useCallback(() => {
    setPaused(true);
    setPinned(true);
  }, []);

  // Auto-advance through the Mates beats while the Mates scene is active and playing.
  useEffect(() => {
    if (scene !== "mates" || paused || reducedMotion || !inView) return;
    let cancelled = false;
    let timer: number | undefined;

    const runBeat = (index: number) => {
      const beat = MATES_BEATS[index];
      if (!beat) {
        if (pinned) return;
        timer = window.setTimeout(() => {
          if (!cancelled) goToScene("atlas");
        }, 1450);
        return;
      }
      timer = window.setTimeout(() => {
        if (cancelled) return;
        setMate(RELEASE_MATES[beat.mateIndex]);
        setMateTab(beat.tab);
        runBeat(index + 1);
      }, beat.waitMs);
    };

    runBeat(0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [scene, runKey, paused, pinned, reducedMotion, inView, goToScene]);

  const handleCodeComplete = useCallback(() => {
    if (!paused && !pinned && !reducedMotion) goToScene("mates");
  }, [paused, pinned, reducedMotion, goToScene]);

  const handleAtlasComplete = useCallback(() => setFinishedScene("atlas"), []);
  const handlePlaybooksComplete = useCallback(() => setFinishedScene("playbooks"), []);

  useEffect(() => {
    if (scene !== finishedScene || paused || pinned || reducedMotion || !inView) return;
    const next = scene === "atlas" ? "playbooks" : "code";
    let timer: number | undefined;
    const schedule = () => {
      window.clearTimeout(timer);
      if (!document.hidden) timer = window.setTimeout(() => goToScene(next), 1200);
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [finishedScene, goToScene, inView, paused, pinned, reducedMotion, scene]);

  return (
    <div ref={containerRef} className="w-full">
      <ScaleToFit
        designWidth={DESIGN_WIDTH}
        designHeight={DESIGN_HEIGHT}
        className={cn("pointer-events-none lg:pointer-events-auto", className)}
      >
        <div className="relative size-full overflow-hidden bg-primary-950">
          <AnimatePresence initial={false}>
            {scene === "code" && (
              <motion.div
                key={`code-${runKey}`}
                initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.994 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={reducedMotion ? { duration: 0 } : SCENE_TRANSITION}
                className="absolute inset-0"
              >
                <DevAppWindow
                  bare
                  tour
                  tourSteps={CODE_TOUR_STEPS}
                  paused={paused}
                  showTourControl={false}
                  startThreshold={0.35}
                  onTourComplete={handleCodeComplete}
                  onVisitorInteract={handleVisitorInteract}
                />
              </motion.div>
            )}

            {scene === "mates" && (
              <motion.div
                key={`mates-${runKey}`}
                initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.994 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={reducedMotion ? { duration: 0 } : SCENE_TRANSITION}
                className="absolute inset-0"
              >
                <MatesWindow
                  selected={mate}
                  onSelect={setMate}
                  activeTab={mateTab}
                  onTabChange={setMateTab}
                  activeRun={MATES_ACTIVE_RUN}
                  onVisitorInteract={handleVisitorInteract}
                />
              </motion.div>
            )}

            {scene === "atlas" && (
              <motion.div
                key={`atlas-${runKey}`}
                initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.994 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={reducedMotion ? { duration: 0 } : SCENE_TRANSITION}
                className="absolute inset-0"
              >
                <AtlasWindow
                  shown={inView && !paused}
                  playbackRate={ATLAS_EXPRESS_RATE}
                  reducedMotion={reducedMotion}
                  onComplete={handleAtlasComplete}
                />
              </motion.div>
            )}

            {scene === "playbooks" && (
              <motion.div
                key={`playbooks-${runKey}`}
                initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.994 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={reducedMotion ? { duration: 0 } : SCENE_TRANSITION}
                className="absolute inset-0"
              >
                <PlaybookDemo
                  bare
                  playing={inView && !paused && !reducedMotion}
                  onComplete={handlePlaybooksComplete}
                  onVisitorInteract={handleVisitorInteract}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ScaleToFit>

      {/* Scene switcher + pause control */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <div
          role="tablist"
          aria-label="Demo scenes"
          className="inline-flex items-center gap-0.5 rounded-full bg-primary-900/70 p-1 ring-1 ring-white/10 backdrop-blur-sm"
        >
          {SCENES.map(({ id, label }) => {
            const active = scene === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => goToScene(id, true)}
                className={cn(
                  "relative cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-50",
                  active ? "text-primary-950" : "text-primary-300 hover:text-primary-50",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="hero-tour-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-primary-50"
                  />
                )}
                <span className="relative">{label}</span>
              </button>
            );
          })}
        </div>

        {!reducedMotion && (
          <button
            type="button"
            onClick={() => {
              if (paused || pinned) {
                setPaused(false);
                setPinned(false);
              } else {
                setPaused(true);
              }
            }}
            className="cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium text-primary-300 transition-colors hover:bg-primary-50/10 hover:text-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-50"
          >
            {paused ? "Resume" : pinned ? "Auto tour" : "Pause"}
          </button>
        )}
        {scene === "playbooks" && (
          <Link href="/playbooks" className="rounded-full px-3 py-1.5 text-xs text-primary-300 underline underline-offset-4 hover:text-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-50">
            Try Playbooks
          </Link>
        )}
      </div>
    </div>
  );
}
