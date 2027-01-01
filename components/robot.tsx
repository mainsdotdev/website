"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import type { RobotState } from "@/lib/robots/motion";
import type { RobotPlayer } from "@/lib/robots/player";
import { ROBOT_EXTENT, robotStill, type RobotShape } from "@/lib/robots/shapes";
import { cn } from "@/lib/utils";

/*
 * A Mate's robot, live: the desktop app's 3D model with its gestures. It
 * starts as a still picture and turns into the moving one once it's on screen,
 * so there is always something to see, with or without WebGL.
 */

// ─── Watching the pointer ────────────────────────────────────────────────────

type Watcher = { element: HTMLElement; player: RobotPlayer; turn: number };
const watchers = new Set<Watcher>();
let pointer: { x: number; y: number } | undefined;
let frame = 0;
let settle = 0;

function lookAtPointer() {
  frame = 0;
  if (!pointer) return;
  const { innerWidth, innerHeight } = window;
  for (const { element, player, turn } of watchers) {
    const { left, top, width, height } = element.getBoundingClientRect();
    if (top > innerHeight || top + height < 0) continue;
    player.look(
      (pointer.x - left - width / 2) / (innerWidth * 0.32),
      (top + height / 2 - pointer.y) / (innerHeight * 0.4),
      turn
    );
  }
}

function track(event: PointerEvent) {
  // A finger is only somewhere while it's down; a mouse always is.
  if (event.pointerType === "touch" && event.type === "pointermove") return;
  pointer = { x: event.clientX, y: event.clientY };
  if (!frame) frame = requestAnimationFrame(lookAtPointer);
  window.clearTimeout(settle);
  settle = window.setTimeout(() => {
    for (const { player } of watchers) if (event.pointerType === "touch") player.release();
    else player.rest();
  }, 1400);
}

function leave() {
  pointer = undefined;
  for (const { player } of watchers) player.release();
}

function watch(watcher: Watcher) {
  if (!watchers.size) {
    window.addEventListener("pointermove", track, { passive: true });
    window.addEventListener("pointerdown", track, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
  }
  watchers.add(watcher);
  return () => {
    watchers.delete(watcher);
    if (watchers.size) return;
    window.removeEventListener("pointermove", track);
    window.removeEventListener("pointerdown", track);
    document.documentElement.removeEventListener("pointerleave", leave);
  };
}

// ─── Waking up ───────────────────────────────────────────────────────────────

/** Robots load one per frame, so a crowd of them doesn't hold up the page. */
let queue: Promise<unknown> = Promise.resolve();
const nextInLine = () =>
  (queue = queue.then(() => new Promise((resolve) => requestAnimationFrame(resolve))));

export function Robot({
  shape,
  state = "idle",
  facing,
  watchPointer = 0,
  lively = false,
  draggable = false,
  greets = false,
  standing = false,
  ref,
  className,
}: {
  shape: RobotShape;
  state?: RobotState;
  /** The way it faces at rest, in radians: right of the viewer is positive. */
  facing?: number;
  /** Follows the pointer around the page, turning its head by up to this many radians. */
  watchPointer?: number;
  /** Glances around more often while idle. */
  lively?: boolean;
  /** Turns when dragged, or with the arrow keys. */
  draggable?: boolean;
  /** Says hello when it first appears. */
  greets?: boolean;
  /** Puts its underside on the bottom edge of the box. */
  standing?: boolean;
  ref?: React.Ref<RobotPlayer | null>;
  className?: string;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const player = useRef<RobotPlayer | null>(null);
  const held = useRef<{ id: number; x: number; y: number } | null>(null);
  const reduced = usePrefersReducedMotion();
  const visible = useRef(false);
  const playback = useRef({ state, reduced, lively });

  useEffect(() => {
    playback.current = { state, reduced, lively };
    player.current?.update({ ...playback.current, visible: visible.current });
  }, [state, reduced, lively]);

  useEffect(() => {
    const element = box.current;
    const surface = canvas.current;
    if (!element || !surface) return;
    let disposed = false;
    let loading = false;
    let unwatch: (() => void) | undefined;

    const handOver = (value: RobotPlayer | null) => {
      player.current = value;
      if (typeof ref === "function") ref(value);
      else if (ref) ref.current = value;
    };

    async function load() {
      loading = true;
      const [{ createRobotPlayer }, { drawRobot }] = await Promise.all([
        import("@/lib/robots/player"),
        import("@/lib/robots/stage"),
      ]);
      await nextInLine();
      const context = disposed ? null : surface!.getContext("2d");
      if (!context) return;
      const created = createRobotPlayer(
        surface!,
        shape,
        (pose) => {
          if (drawRobot(context, shape, pose)) element!.dataset.live = "true";
          else delete element!.dataset.live;
        },
        facing
      );
      handOver(created);
      created.update({ ...playback.current, visible: visible.current });
      if (watchPointer) unwatch = watch({ element: element!, player: created, turn: watchPointer });
      if (greets) created.play("greet");
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.isIntersecting;
        if (player.current) player.current.update({ ...playback.current, visible: visible.current });
        else if (visible.current && !loading) void load();
      },
      { rootMargin: "80px" }
    );
    observer.observe(element);

    return () => {
      disposed = true;
      observer.disconnect();
      unwatch?.();
      player.current?.dispose();
      handOver(null);
      delete element.dataset.live;
    };
  }, [shape, facing, watchPointer, greets, ref]);

  function drag(event: React.PointerEvent) {
    const from = held.current;
    if (!from || from.id !== event.pointerId) return;
    player.current?.drag(event.clientX - from.x, event.clientY - from.y, true);
    held.current = { id: from.id, x: event.clientX, y: event.clientY };
  }

  function letGo(event: React.PointerEvent) {
    if (held.current?.id !== event.pointerId) return;
    held.current = null;
    player.current?.drag(0, 0, false);
  }

  const turning = {
    tabIndex: 0,
    role: "group",
    "aria-label": "3D preview. Drag or use the arrow keys to turn it.",
    onPointerDown: (event: React.PointerEvent) => {
      if (event.button !== 0 || held.current) return;
      held.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: drag,
    onPointerUp: letGo,
    onPointerCancel: letGo,
    onKeyDown: (event: React.KeyboardEvent) => {
      const [yaw, pitch] =
        { ArrowLeft: [-0.24, 0], ArrowRight: [0.24, 0], ArrowUp: [0, -0.16], ArrowDown: [0, 0.16] }[event.key] ?? [];
      if (yaw === undefined || pitch === undefined) return;
      event.preventDefault();
      player.current?.rotate(yaw, pitch);
    },
  };

  return (
    <span
      ref={box}
      {...(draggable ? turning : { "aria-hidden": true })}
      style={standing ? { translate: `0 ${((1 - ROBOT_EXTENT[shape][1]) * 100).toFixed(1)}%` } : undefined}
      className={cn(
        "group/robot relative block aspect-square select-none",
        draggable &&
          "cursor-grab touch-pan-y rounded-3xl active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-primary-500",
        className
      )}
    >
      <Image
        src={robotStill(shape)}
        alt=""
        width={384}
        height={384}
        unoptimized
        draggable={false}
        className="size-full group-data-live/robot:invisible"
      />
      <canvas ref={canvas} aria-hidden className="invisible absolute inset-0 size-full group-data-live/robot:visible" />
    </span>
  );
}
