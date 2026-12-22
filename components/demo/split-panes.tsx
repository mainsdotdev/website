"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Close, Drag, Minus } from "@/components/icons";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";

/**
 * The developer window's split workspace, after the app's `SplitWorkspace`:
 * up to three panes side by side, each with a header to minimize it. A
 * minimized pane folds into a thumbnail in the title bar with the app's genie
 * effect, and clicking the thumbnail pours it back out. Restoring a fourth
 * pane minimizes the one used least recently, as the app does at capacity.
 *
 * The genie follows the app's `genieLine`: the edge nearest the thumbnail
 * pinches in first, and each lower row follows a little later. The app warps
 * a snapshot on a canvas; here the live pane is clipped to that silhouette
 * and scaled with it.
 */

export type SplitPaneSpec = {
  id: string;
  title: string;
  icon: React.ReactNode;
  /** Share of the row while visible. */
  weight: number;
  /** What its title-bar thumbnail sketches while it is minimized. */
  thumb: "chat" | "browser" | "page";
  content: React.ReactNode;
};

export type SplitTourStep =
  | {
      pane: string;
      action: "restore" | "minimize";
      /** Time to leave the current layout on screen before this step. */
      waitMs: number;
    }
  | {
      action: "resize";
      /** Target relative weights for visible panes. */
      weights: Record<string, number>;
      /** Time to leave the current layout on screen before resizing. */
      waitMs: number;
      /** How long the resize transition runs. */
      durationMs?: number;
    };

/** The app's `GAP` between panes and its pane capacity. */
const GAP = 5;
const CAPACITY = 3;
/**
 * The landing tour: once the window is on screen and settled, a minimized pane
 * pours out of the title bar to make three, and after a beat folds back in.
 */
const AUTOPLAY_START_MS = 1400;
const AUTOPLAY_PAUSE_MS = 1800;

/** `animateGenie`'s duration, and the split's track motion. */
const GENIE_MS = 480;
const DEFAULT_RESIZE_MS = 520;
const TRACK_TRANSITION = "left 360ms cubic-bezier(.22,.8,.24,1), width 360ms cubic-bezier(.22,.8,.24,1)";
const resizeTransition = (ms: number) =>
  `left ${ms}ms cubic-bezier(.22,.8,.24,1), width ${ms}ms cubic-bezier(.22,.8,.24,1)`;

type Rect = { left: number; top: number; width: number; height: number };
type Motion = { id: string; restore: boolean; pane?: Rect; tile?: Rect };

type SplitState = {
  visible: string[];
  minimized: string[];
  /** Least recently used first; the last visible one is focused. */
  recent: string[];
  /** Panes mid-genie, which hold their own position. */
  motions: Motion[];
  /** Where each minimized pane last stood, so it keeps its layout while away. */
  parked: Record<string, Rect>;
  /** Relative share of the row for each pane, starting from `pane.weight`. */
  weights: Record<string, number>;
  /** Active programmatic resize duration (highlights the divider while running). */
  resizeMs: number | null;
  /** True while the visitor drags a divider handle. */
  dragging: boolean;
};

type SplitContextValue = {
  panes: SplitPaneSpec[];
  state: SplitState;
  focused?: string;
  minimize: (id: string) => void;
  restore: (id: string) => void;
  focus: (id: string) => void;
  startDrag: (leftId: string, rightId: string, startX: number) => void;
  stageRef: React.RefObject<HTMLDivElement | null>;
  paneRefs: React.RefObject<Map<string, HTMLElement>>;
  tileRefs: React.RefObject<Map<string, HTMLElement>>;
  tourControl?: { paused: boolean; toggle: () => void };
};

const SplitContext = createContext<SplitContextValue | null>(null);

function useSplit() {
  const value = useContext(SplitContext);
  if (!value) throw new Error("Split components need a SplitProvider");
  return value;
}

/**
 * Opens a pane from outside the split (a sidebar row, an "Open chat" card):
 * pours it back out of the title bar if minimized, otherwise focuses it.
 * Undefined outside a `SplitProvider`.
 */
export function useOpenPane() {
  const split = useContext(SplitContext);
  if (!split) return undefined;
  return (id: string) => (split.state.minimized.includes(id) ? split.restore(id) : split.focus(id));
}

/** The focused pane's id, for a sidebar to highlight. */
export function useFocusedPane() {
  return useContext(SplitContext)?.focused;
}

// ─── The genie ───────────────────────────────────────────────────────────────

function ease(value: number) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

/** The app's `genieLine`: where a row of the pane is at `time`. */
function genieLine(pane: Rect, tile: Rect, row: number, time: number) {
  const pinch = ease((time - row * 0.44) / 0.56);
  const pull = ease((time - row * 0.26) / 0.74);
  const y = pane.top + row * pane.height;
  return {
    left: pane.left + (tile.left - pane.left) * pinch,
    width: pane.width + (tile.width - pane.width) * pinch,
    y: y + (tile.top + row * tile.height - y) * pull,
  };
}

const ROWS = 48;

/**
 * Draws the pane at `time` (0 in place, 1 in the thumbnail): scaled so its
 * bottom row and full height land where the genie puts them, then clipped to
 * the curved silhouette the rows trace.
 */
function applyGenie(element: HTMLElement, pane: Rect, tile: Rect, time: number) {
  const top = genieLine(pane, tile, 0, time);
  const bottom = genieLine(pane, tile, 1, time);
  const scaleX = Math.max(bottom.width / pane.width, 0.001);
  const scaleY = Math.max((bottom.y - top.y) / pane.height, 0.001);
  element.style.transform = `translate(${bottom.left - pane.left}px, ${top.y - pane.top}px) scale(${scaleX}, ${scaleY})`;

  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= ROWS; i++) {
    const line = genieLine(pane, tile, i / ROWS, time);
    const y = (line.y - top.y) / scaleY;
    left.push(`${(line.left - bottom.left) / scaleX}px ${y}px`);
    right.unshift(`${(line.left + line.width - bottom.left) / scaleX}px ${y}px`);
  }
  element.style.clipPath = `polygon(${[...left, ...right].join(",")})`;
  element.style.opacity = String(1 - 0.35 * ease((time - 0.75) / 0.25));
}

function clearGenie(element: HTMLElement) {
  element.style.transform = "";
  element.style.clipPath = "";
  element.style.opacity = "";
}

// ─── State ───────────────────────────────────────────────────────────────────

/** A pane's box in the stage's own (unscaled) coordinates. */
function paneRect(element: HTMLElement): Rect {
  return { left: element.offsetLeft, top: element.offsetTop, width: element.offsetWidth, height: element.offsetHeight };
}

/** A title-bar thumbnail's box, mapped into the stage's coordinates. */
function tileRect(tile: HTMLElement, stage: HTMLElement): Rect {
  const stageBox = stage.getBoundingClientRect();
  const box = tile.getBoundingClientRect();
  const scale = stageBox.width / stage.offsetWidth || 1;
  return {
    left: (box.left - stageBox.left) / scale,
    top: (box.top - stageBox.top) / scale,
    width: box.width / scale,
    height: box.height / scale,
  };
}

export function SplitProvider({
  panes,
  initialVisible,
  autoplay,
  paused: externalPaused,
  onTourComplete,
  onVisitorInteract,
  startThreshold,
  children,
}: {
  panes: SplitPaneSpec[];
  /** Visible panes, left to right; the first is focused. */
  initialVisible: string[];
  /**
   * A single pane to restore and minimize, or a sequence of pane transitions.
   * Runs once while the window is visible and the visitor hasn't taken over.
   */
  autoplay?: string | readonly SplitTourStep[];
  /** Optional external pause state (e.g. when wrapped by a multi-scene tour). */
  paused?: boolean;
  /** Called once after the final autoplay step finishes settling. */
  onTourComplete?: () => void;
  /** Called when the visitor directly manipulates panes/dividers during a tour. */
  onVisitorInteract?: () => void;
  /** Override intersection ratio required to start autoplay. */
  startThreshold?: number;
  children: React.ReactNode;
}) {
  const [state, setState] = useState<SplitState>(() => ({
    visible: initialVisible,
    minimized: panes.map((pane) => pane.id).filter((id) => !initialVisible.includes(id)),
    recent: [...initialVisible].reverse(),
    motions: [],
    parked: {},
    weights: Object.fromEntries(panes.map((pane) => [pane.id, pane.weight])),
    resizeMs: null,
    dragging: false,
  }));
  const stageRef = useRef<HTMLDivElement>(null);
  const paneRefs = useRef(new Map<string, HTMLElement>());
  const tileRefs = useRef(new Map<string, HTMLElement>());
  const started = useRef(new Set<string>());
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const isTour = autoplay !== undefined && typeof autoplay !== "string";
  const [internalPaused, setInternalPaused] = useState(false);
  const tourPaused = externalPaused ?? internalPaused;
  const [tourFinished, setTourFinished] = useState(false);
  const nextStep = useRef(0);
  const resizeResetTimer = useRef<number | undefined>(undefined);
  const completeTimer = useRef<number | undefined>(undefined);
  const onTourCompleteRef = useRef(onTourComplete);
  const onVisitorInteractRef = useRef(onVisitorInteract);
  useEffect(() => {
    onTourCompleteRef.current = onTourComplete;
    onVisitorInteractRef.current = onVisitorInteract;
  });

  useEffect(() => {
    return () => {
      window.clearTimeout(resizeResetTimer.current);
      window.clearTimeout(completeTimer.current);
    };
  }, []);

  const busy = (id: string) => state.motions.some((motion) => motion.id === id);

  /** Takes `id` out of the row, holding it where it was for its genie. */
  const leave = (current: SplitState, id: string): SplitState => {
    const element = paneRefs.current.get(id);
    const pane = element ? paneRect(element) : undefined;
    return {
      ...current,
      visible: current.visible.filter((item) => item !== id),
      minimized: [...current.minimized, id],
      recent: current.recent.filter((item) => item !== id),
      motions: [...current.motions, { id, restore: false, pane }],
      parked: pane ? { ...current.parked, [id]: pane } : current.parked,
    };
  };

  const minimize = (id: string) => {
    if (busy(id) || state.visible.length < 2 || !state.visible.includes(id)) return;
    setState((current) => leave(current, id));
  };

  const restore = (id: string) => {
    if (busy(id) || !state.minimized.includes(id)) return;
    const tile = tileRefs.current.get(id);
    const stage = stageRef.current;
    setState((current) => {
      let next = current;
      if (current.visible.length >= CAPACITY) {
        const evict = current.recent.find((item) => current.visible.includes(item));
        if (evict) next = leave(next, evict);
      }
      return {
        ...next,
        visible: [...next.visible, id],
        minimized: next.minimized.filter((item) => item !== id),
        recent: [...next.recent.filter((item) => item !== id), id],
        motions: [...next.motions, { id, restore: true, tile: tile && stage ? tileRect(tile, stage) : undefined }],
      };
    });
  };

  const focus = useCallback((id: string) => {
    setState((current) =>
      current.recent.at(-1) === id || !current.visible.includes(id)
        ? current
        : { ...current, recent: [...current.recent.filter((item) => item !== id), id] }
    );
  }, []);

  const applyResize = useCallback((weights: Record<string, number>, durationMs = DEFAULT_RESIZE_MS) => {
    setState((current) => ({
      ...current,
      weights: { ...current.weights, ...weights },
      resizeMs: durationMs,
    }));
    window.clearTimeout(resizeResetTimer.current);
    resizeResetTimer.current = window.setTimeout(() => {
      setState((current) => ({ ...current, resizeMs: null }));
    }, durationMs + 60);
  }, []);

  // Start each genie once its pane and thumbnail are laid out: a leaving
  // pane's thumbnail has just joined the tray, and a restored pane has just
  // taken its track.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    for (const motion of state.motions) {
      if (started.current.has(motion.id)) continue;
      started.current.add(motion.id);
      const element = paneRefs.current.get(motion.id);
      const inner = element?.firstElementChild as HTMLElement | null | undefined;
      const tileElement = tileRefs.current.get(motion.id);
      const pane = motion.restore ? (element ? paneRect(element) : undefined) : motion.pane;
      const tile = motion.restore ? motion.tile : tileElement && stage ? tileRect(tileElement, stage) : undefined;

      const finish = () => {
        started.current.delete(motion.id);
        if (inner && motion.restore) clearGenie(inner);
        setState((current) => ({ ...current, motions: current.motions.filter((item) => item.id !== motion.id) }));
      };
      if (!inner || !pane || !tile || reducedMotion) {
        if (inner && !motion.restore && pane && tile) applyGenie(inner, pane, tile, 1);
        finish();
        continue;
      }

      const from = motion.restore ? 1 : 0;
      applyGenie(inner, pane, tile, from);
      const start = performance.now();
      const frame = (now: number) => {
        const progress = Math.min(1, (now - start) / GENIE_MS);
        applyGenie(inner, pane, tile, motion.restore ? 1 - progress : progress);
        if (progress < 1) requestAnimationFrame(frame);
        else finish();
      };
      requestAnimationFrame(frame);
    }
  }, [state.motions, reducedMotion]);

  // The tour reads the latest actions through a ref, since it runs from
  // timers set before the state it acts on.
  const actions = useRef({ minimize, restore, applyResize });
  const visitorActed = useRef(false);
  useEffect(() => {
    actions.current = { minimize, restore, applyResize };
  });

  useEffect(() => {
    const stage = stageRef.current;
    if (!autoplay || reducedMotion || !stage || tourPaused || tourFinished) return;
    const steps: readonly SplitTourStep[] = typeof autoplay === "string"
      ? [
          { pane: autoplay, action: "restore", waitMs: AUTOPLAY_START_MS },
          { pane: autoplay, action: "minimize", waitMs: AUTOPLAY_PAUSE_MS },
        ]
      : autoplay;
    const threshold = startThreshold ?? (isTour ? 0.45 : 0.6);
    let onScreen = false;
    let timer: number | undefined;
    let prevDuration = 0;
    const sync = () => {
      window.clearTimeout(timer);
      const index = nextStep.current;
      const step = steps[index];
      if (!step || !onScreen || document.hidden || visitorActed.current) return;
      timer = window.setTimeout(() => {
        if (document.hidden || visitorActed.current) return;
        let stepDuration: number;
        if (step.action === "resize") {
          stepDuration = step.durationMs ?? DEFAULT_RESIZE_MS;
          actions.current.applyResize(step.weights, stepDuration);
        } else {
          stepDuration = GENIE_MS;
          actions.current[step.action](step.pane);
        }
        prevDuration = stepDuration;
        nextStep.current++;
        if (nextStep.current === steps.length && isTour) {
          completeTimer.current = window.setTimeout(() => {
            if (visitorActed.current) return;
            setTourFinished(true);
            onTourCompleteRef.current?.();
          }, stepDuration + 550);
        } else {
          sync();
        }
      }, step.waitMs + (index === 0 ? 0 : prevDuration));
    };

    // Wait for the page to finish loading, then for the window to be mostly
    // on screen, so the hero's entrance has played before the tour starts.
    let observer: IntersectionObserver | undefined;
    const watch = () => {
      observer = new IntersectionObserver(
        ([entry]) => {
          onScreen = entry.isIntersecting && entry.intersectionRatio >= threshold;
          sync();
        },
        { threshold }
      );
      observer.observe(stage);
    };
    if (document.readyState === "complete") watch();
    else window.addEventListener("load", watch, { once: true });
    document.addEventListener("visibilitychange", sync);

    return () => {
      window.removeEventListener("load", watch);
      document.removeEventListener("visibilitychange", sync);
      observer?.disconnect();
      window.clearTimeout(timer);
    };
  }, [autoplay, isTour, reducedMotion, startThreshold, tourPaused, tourFinished]);

  // What the visitor does by hand ends the tour.
  const stopAutoplay = () => {
    visitorActed.current = true;
    window.clearTimeout(completeTimer.current);
    if (isTour) setTourFinished(true);
    onVisitorInteractRef.current?.();
  };
  const minimizeByVisitor = (id: string) => {
    stopAutoplay();
    minimize(id);
  };
  const restoreByVisitor = (id: string) => {
    stopAutoplay();
    restore(id);
  };

  const startDrag = useCallback((leftId: string, rightId: string, startX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    stopAutoplay();
    const stageBox = stage.getBoundingClientRect();
    const scale = stageBox.width / stage.offsetWidth || 1;
    const startLeft = state.weights[leftId] ?? 1;
    const startRight = state.weights[rightId] ?? 1;
    const pairTotal = startLeft + startRight;
    const totalWeight = state.visible.reduce((sum, id) => sum + (state.weights[id] ?? 1), 0);
    const usableWidth = Math.max(1, stage.offsetWidth - GAP * (state.visible.length - 1));
    const minWeight = Math.max(0.45, totalWeight * 0.22);

    setState((current) => ({ ...current, dragging: true, resizeMs: null }));

    const onMove = (event: PointerEvent) => {
      const dx = (event.clientX - startX) / scale;
      const dWeight = (dx / usableWidth) * totalWeight;
      const nextLeft = Math.min(pairTotal - minWeight, Math.max(minWeight, startLeft + dWeight));
      const nextRight = pairTotal - nextLeft;
      setState((current) => ({
        ...current,
        weights: { ...current.weights, [leftId]: nextLeft, [rightId]: nextRight },
      }));
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      setState((current) => ({ ...current, dragging: false }));
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.visible, state.weights]);

  const focused = [...state.recent].reverse().find((id) => state.visible.includes(id));

  return (
    <SplitContext.Provider
      value={{
        panes,
        state,
        focused,
        minimize: minimizeByVisitor,
        restore: restoreByVisitor,
        focus: (id) => {
          if (isTour) stopAutoplay();
          focus(id);
        },
        startDrag,
        stageRef,
        paneRefs,
        tileRefs,
        tourControl: isTour && !tourFinished && !reducedMotion
          ? { paused: tourPaused, toggle: () => setInternalPaused((value) => !value) }
          : undefined,
      }}
    >
      {children}
    </SplitContext.Provider>
  );
}

export function SplitTourControl() {
  const { tourControl } = useSplit();

  return (
    <div className="mt-3 flex h-8 justify-center motion-reduce:hidden">
      {tourControl && (
        <button
          type="button"
          onClick={tourControl.toggle}
          className="cursor-pointer rounded-full px-3 text-xs font-medium text-primary-300 transition-colors hover:bg-primary-50/10 hover:text-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-50"
        >
          {tourControl.paused ? "Resume demo" : "Pause demo"}
        </button>
      )}
    </div>
  );
}

// ─── Title bar ───────────────────────────────────────────────────────────────

/**
 * The split's pane group: the focused pane's title, a fanned stack of the
 * visible panes' icons and a count of the minimized ones.
 */
export function SplitPaneGroup() {
  const { panes, state, focused } = useSplit();
  const visible = state.visible.map((id) => panes.find((pane) => pane.id === id)!);
  const title = panes.find((pane) => pane.id === focused)?.title;

  return (
    <span className="group/fan ml-1 flex h-6.5 min-w-0 items-center gap-2.5 rounded-full border border-primary-700/80 bg-primary-50/5 pr-2 pl-2.5 text-[10px] font-medium text-primary-50">
      <span className="truncate">{title}</span>
      <span aria-hidden className="flex shrink-0 items-center">
        {visible.map((pane, index) => (
          <span
            key={pane.id}
            className={cn(
              "grid size-4 place-items-center rounded-[5px] bg-primary-700 shadow-sm ring-1 ring-primary-950/60 transition-[margin] duration-200",
              index > 0 && "-ml-2 group-hover/fan:-ml-1"
            )}
            style={{ zIndex: visible.length - index, rotate: `${(index - (visible.length - 1) / 2) * 9}deg` }}
          >
            {pane.icon}
          </span>
        ))}
        {state.minimized.length > 0 && (
          <span className="pl-1 text-[9px] text-primary-500">+{state.minimized.length}</span>
        )}
      </span>
    </span>
  );
}

function TileSketch({ kind }: { kind: SplitPaneSpec["thumb"] }) {
  if (kind === "browser") {
    return (
      <span className="flex size-full flex-col overflow-hidden rounded-[inherit]">
        <span className="h-1 shrink-0 bg-primary-700/80" />
        <span className="flex flex-1 flex-col items-center justify-center gap-0.5 bg-primary-950">
          <span className="h-0.5 w-5 rounded-full bg-primary-200/70" />
          <span className="h-px w-7 bg-primary-500/60" />
          <span className="mt-0.5 h-1 w-3 rounded-full bg-primary-100/80" />
        </span>
      </span>
    );
  }
  if (kind === "page") {
    return (
      <span className="flex size-full flex-col gap-0.5 rounded-[inherit] px-1.5 pt-1.5">
        <span className="h-0.5 w-6 rounded-full bg-primary-100/80" />
        <span className="h-px w-8 bg-primary-400/60" />
        <span className="h-px w-7 bg-primary-400/60" />
        <span className="h-px w-8 bg-primary-400/60" />
      </span>
    );
  }
  return (
    <span className="flex size-full flex-col items-end gap-0.5 rounded-[inherit] px-1.5 pt-1.5">
      <span className="h-1.5 w-5 rounded-sm bg-primary-700" />
      <span className="h-px w-8 self-start bg-primary-400/60" />
      <span className="h-px w-6 self-start bg-primary-400/60" />
    </span>
  );
}

/**
 * Minimized panes wait in the title bar as thumbnails, badged with their
 * icon, as the app's `MinimizedPanes`. A pane folding in keeps its slot
 * hidden until the genie lands there.
 */
export function SplitTray() {
  const { panes, state, restore, tileRefs } = useSplit();
  if (!state.minimized.length) return null;

  return (
    <>
      <div className="flex items-center gap-3">
        {state.minimized.map((id) => {
          const pane = panes.find((item) => item.id === id)!;
          const landing = state.motions.some((motion) => motion.id === id && !motion.restore);
          return (
            <button
              key={id}
              type="button"
              title={pane.title}
              aria-label={`Restore ${pane.title}`}
              onClick={() => restore(id)}
              ref={(node) => {
                if (node) tileRefs.current.set(id, node);
                else tileRefs.current.delete(id);
              }}
              className={cn(
                "relative h-5.5 w-12 shrink-0 cursor-pointer rounded-md bg-primary-900 ring-1 ring-primary-50/15 ring-inset transition-transform hover:scale-105 motion-reduce:transition-none",
                landing && "invisible"
              )}
            >
              <TileSketch kind={pane.thumb} />
              <span className="absolute -top-1 -left-1.5 grid size-3.5 place-items-center rounded-[4px] bg-primary-700 text-primary-100 shadow-sm ring-1 ring-primary-50/15 [&_img]:size-2.5 [&_svg]:size-2.5">
                {pane.icon}
              </span>
            </button>
          );
        })}
      </div>
      <span aria-hidden className="h-3.5 w-px bg-primary-50/15" />
    </>
  );
}

// ─── Stage ───────────────────────────────────────────────────────────────────

function HeaderButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className="grid size-4 cursor-pointer place-items-center rounded text-primary-400 transition-colors hover:bg-primary-50/10 hover:text-primary-100"
    >
      {children}
    </button>
  );
}

/**
 * The row of panes. Visible panes sit on tracks sized by weight and slide as
 * the row changes; a pane mid-genie holds its own box above the others.
 */
export function SplitStage({ className }: { className?: string }) {
  const { panes, state, focused, minimize, focus, startDrag, stageRef, paneRefs } = useSplit();
  const count = state.visible.length;
  const weightOf = (id: string) => state.weights[id] ?? panes.find((pane) => pane.id === id)!.weight;
  const total = state.visible.reduce((sum, id) => sum + weightOf(id), 0);
  const span = `(100% - ${GAP * (count - 1)}px)`;
  const trackTransition = state.dragging
    ? "none"
    : state.resizeMs !== null
      ? resizeTransition(state.resizeMs)
      : TRACK_TRANSITION;
  const highlightDivider = state.dragging || state.resizeMs !== null;

  return (
    <div ref={stageRef} className={cn("relative z-10 min-w-0", className)}>
      {panes.map((pane) => {
        const index = state.visible.indexOf(pane.id);
        const motion = state.motions.find((item) => item.id === pane.id);
        const leaving = motion && !motion.restore ? motion.pane : undefined;
        let style: React.CSSProperties;
        if (index >= 0) {
          const before = state.visible.slice(0, index).reduce((sum, id) => sum + weightOf(id), 0);
          style = {
            left: `calc(${span} * ${before / total} + ${GAP * index}px)`,
            width: `calc(${span} * ${weightOf(pane.id) / total})`,
            // A pane pouring out takes its track at once; the rest slide.
            transition: motion ? "none" : trackTransition,
          };
        } else if (leaving) {
          style = { left: leaving.left, width: leaving.width, transition: "none" };
        } else {
          // Minimized: kept mounted at its last size, so a chat keeps its
          // place when it returns.
          const parked = state.parked[pane.id];
          style = {
            visibility: "hidden",
            transition: "none",
            left: parked?.left ?? 0,
            width: parked?.width ?? `calc((100% - ${GAP * (CAPACITY - 1)}px) / ${CAPACITY})`,
          };
        }
        const shown = index >= 0 || !!leaving;
        const isFocused = focused === pane.id;

        return (
          <div
            key={pane.id}
            ref={(node) => {
              if (node) paneRefs.current.set(pane.id, node);
              else paneRefs.current.delete(pane.id);
            }}
            aria-hidden={!shown || undefined}
            inert={!shown || !!motion}
            onPointerDown={() => focus(pane.id)}
            className={cn(
              "absolute inset-y-0 motion-reduce:transition-none!",
              motion && "z-20 drop-shadow-[0_0_1px_var(--color-primary-500)]",
              !shown && "pointer-events-none"
            )}
            style={style}
          >
            <section
              aria-label={pane.title}
              style={{ transformOrigin: "0 0" }}
              className="relative flex size-full min-w-0 flex-col overflow-hidden rounded-2xl bg-(--demo-content)"
            >
              <div className="flex h-8 shrink-0 items-center gap-1.5 border-b border-primary-50/5 px-2">
                <Drag className="size-3 shrink-0 text-primary-500" />
                {pane.icon}
                <span
                  className={cn(
                    "min-w-0 flex-1 truncate text-[10px] font-medium transition-colors",
                    isFocused ? "text-primary-50" : "text-primary-300"
                  )}
                >
                  {pane.title}
                </span>
                {count > 1 && index >= 0 && (
                  <span className="flex shrink-0 items-center gap-1">
                    <HeaderButton label={`Minimize ${pane.title}`} onClick={() => minimize(pane.id)}>
                      <Minus className="size-3" />
                    </HeaderButton>
                    {/* In the app Close ends the pane; here it folds it away
                        too, so every pane can come back. */}
                    <HeaderButton label={`Close ${pane.title}`} onClick={() => minimize(pane.id)}>
                      <Close className="size-3" />
                    </HeaderButton>
                  </span>
                )}
              </div>
              <div className="relative flex min-h-0 flex-1 flex-col">{pane.content}</div>
            </section>
          </div>
        );
      })}

      {/* Draggable divider handles between visible panes; softly light up during resize. */}
      {state.motions.length === 0 &&
        state.visible.slice(0, -1).map((leftId, idx) => {
          const rightId = state.visible[idx + 1];
          const through = state.visible.slice(0, idx + 1).reduce((sum, id) => sum + weightOf(id), 0);
          return (
            <div
              key={`${leftId}:${rightId}`}
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize panes"
              onPointerDown={(event) => {
                event.preventDefault();
                startDrag(leftId, rightId, event.clientX);
              }}
              className="group/divider absolute inset-y-2 z-30 flex w-3 -translate-x-1/2 cursor-col-resize items-center justify-center touch-none motion-reduce:transition-none!"
              style={{
                left: `calc(${span} * ${through / total} + ${GAP * idx + GAP / 2}px)`,
                transition: state.dragging
                  ? "none"
                  : state.resizeMs !== null
                    ? resizeTransition(state.resizeMs)
                    : TRACK_TRANSITION,
              }}
            >
              <span
                aria-hidden
                className={cn(
                  "w-0.5 rounded-full transition-[height,opacity,background-color] duration-200",
                  highlightDivider
                    ? "h-24 bg-primary-200/80 opacity-100 shadow-[0_0_10px_rgba(255,255,255,0.35)]"
                    : "h-10 bg-primary-300/60 opacity-0 group-hover/divider:h-16 group-hover/divider:opacity-100"
                )}
              />
            </div>
          );
        })}
    </div>
  );
}
