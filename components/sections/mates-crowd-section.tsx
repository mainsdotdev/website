"use client";

import { useRef, useState } from "react";
import { motion, useAnimationFrame, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from "framer-motion";
import { DownloadPill } from "@/components/download-pill";
import { Robot } from "@/components/robot";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { FADE_IN_UP } from "@/lib/animations";
import type { RobotShape } from "@/lib/robots/shapes";

/*
 * A robot is only an avatar. Every look drifts past in one line, largest in
 * the middle. The line stops under the pointer, and can be dragged.
 */

/** Mixed by hand, so colors and kinds don't bunch up. */
const LOOKS: readonly RobotShape[] = [
  "terminal-amber", "specialist-photo", "metal-ice", "specialist-garden", "terminal-cherry",
  "specialist-law", "terminal-frost", "specialist-kitchen", "metal-moss", "specialist-projects",
  "terminal-olive", "specialist-writer", "metal-copper", "specialist-research", "specialist-cloud",
  "metal-graphite", "specialist-sports", "terminal-plum", "specialist-travel", "metal-silver",
  "specialist-finance", "terminal-teal", "specialist-beach-palm", "metal-titanium", "specialist-music",
  "terminal-indigo", "specialist-design", "metal-bronze", "specialist-developer", "specialist-language",
];
const lookAt = (place: number) => LOOKS[((place % LOOKS.length) + LOOKS.length) % LOOKS.length];

/** How fast it drifts, in robots per millisecond: one about every three seconds. */
const DRIFT = 0.33 / 1000;
/** How long it takes to come to a stop, or get going again. */
const EASE_MS = 450;
/** How many are drawn on each side; the last is already out of sight. */
const SIDE = 4;

export function MatesCrowdSection() {
  const [middle, setMiddle] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  const { ref, visible } = useInView(0.1, "0px", false);
  /** Which look is in the middle, and in between while moving. */
  const at = useMotionValue(0);
  const speed = useRef(0);
  const pointed = useRef(false);
  const drag = useRef<{ x: number; time: number } | null>(null);

  useMotionValueEvent(at, "change", (value) => setMiddle(Math.round(value)));

  useAnimationFrame((_, delta) => {
    if (!visible || drag.current) return;
    const ms = Math.min(delta, 50);
    const wanted = pointed.current || reducedMotion ? 0 : DRIFT;
    speed.current += (wanted - speed.current) * (1 - Math.exp(-ms / EASE_MS));
    if (Math.abs(speed.current) > 1e-6) at.set(at.get() + speed.current * ms);
  });

  function letGo() {
    drag.current = null;
  }

  return (
    <section aria-labelledby="mates-crowd-title" className="mx-auto max-w-[73.5rem] px-4 pt-20 pb-24 sm:px-8 sm:pt-28 sm:pb-36">
      <motion.div {...FADE_IN_UP} className="mx-auto max-w-lg text-center">
        <h2 id="mates-crowd-title" className="text-3xl leading-[1.1] tracking-tight text-balance text-primary-50 sm:text-4xl">
          Same Mate, new look
        </h2>
        <p className="mt-4 text-base leading-relaxed text-balance text-primary-400">
          The robot is only an avatar. What a Mate does comes from the instructions and skills you give it.
        </p>
      </motion.div>

      <div
        ref={ref}
        aria-hidden
        onPointerEnter={(event) => {
          pointed.current = event.pointerType !== "touch";
        }}
        onPointerLeave={() => {
          pointed.current = false;
        }}
        onPointerDown={(event) => {
          if (event.button) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, time: event.timeStamp };
          speed.current = 0;
        }}
        onPointerMove={(event) => {
          const from = drag.current;
          if (!from) return;
          // The middle robot stays under the pointer; its speed carries on after letting go.
          const moved = (from.x - event.clientX) / (event.currentTarget.offsetHeight * 0.8);
          at.set(at.get() + moved);
          speed.current = moved / Math.max(event.timeStamp - from.time, 8);
          drag.current = { x: event.clientX, time: event.timeStamp };
        }}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        className="relative -mx-4 mt-10 h-[calc(var(--size)+2rem)] cursor-grab touch-pan-y overflow-clip mask-x-from-75% [--size:11rem] active:cursor-grabbing sm:mx-0 sm:mt-12 sm:[--size:16rem]"
      >
        {Array.from({ length: SIDE * 2 + 1 }, (_, index) => middle - SIDE + index).map((place) => (
          <Look key={place} place={place} at={at} middle={place === middle} />
        ))}
      </div>

      <div className="mt-10 flex justify-center sm:mt-12">
        <DownloadPill />
      </div>
    </section>
  );
}

/** One robot in the line: full size in the middle, smaller and fainter to the sides. */
function Look({ place, at, middle }: { place: number; at: MotionValue<number>; middle: boolean }) {
  const away = useTransform(at, (value) => place - value);
  // Curves without corners, so nothing changes pace on its way past.
  const x = useTransform(away, (value) => `${(value * 0.52 + Math.tanh(value * 1.5) * 0.36) * 100}%`);
  const scale = useTransform(away, (value) => 0.38 + 0.62 * Math.exp(-1.7 * value * value));
  const opacity = useTransform(away, (value) => Math.max(0, 1 - Math.abs(value) / SIDE) ** 1.8);
  return (
    <motion.div style={{ x, scale, opacity }} className="absolute bottom-6 left-1/2 -ml-[calc(var(--size)/2)] w-(--size) origin-bottom">
      <Robot shape={lookAt(place)} watchPointer={0.5} lively={middle} standing />
    </motion.div>
  );
}
