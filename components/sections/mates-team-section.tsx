"use client";

import { createRef, useEffect, useRef, useState } from "react";
import { animate, motion } from "framer-motion";
import { RELEASE_MATES } from "@/components/demo/mates-demo-data";
import { Pr } from "@/components/icons";
import { Robot } from "@/components/robot";
import { RobotStatus } from "@/components/robot-status";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useTakingTurns } from "@/hooks/useTakingTurns";
import { FADE_IN_UP, FADE_IN_UP_DELAY } from "@/lib/animations";
import type { RobotPlayer } from "@/lib/robots/player";
import type { RobotState } from "@/lib/robots/motion";
import { cn } from "@/lib/utils";

/*
 * A team passing one assignment along. The pull request slides from Mate to
 * Mate, everyone watches it go, and each leaves something behind.
 */

const TEAM = RELEASE_MATES;
const RESULTS = [
  { title: "Finds the merge blocker", detail: "A retry can charge twice" },
  { title: "Drafts the release note", detail: "Linked to the fix" },
  { title: "Adds it to Friday’s recap", detail: "Sent at 4 PM" },
] as const;

/** Each Mate gets the work, does it, and is done with it; then it moves on. */
const STEP_MS = [2900, 1000, 900, 2900, 1000, 900, 2900, 3200];
const STEPS_EACH = 3;
const WORK: readonly RobotState[] = ["thinking", "replying", "thinking"];

/** The middle of a Mate's column, across the row. */
const middle = (index: number) => ((index + 0.5) / TEAM.length) * 100;

export function MatesTeamSection() {
  const { active, visible, groupProps } = useTakingTurns(STEP_MS.length, STEP_MS, 0.4);
  const reducedMotion = usePrefersReducedMotion();
  const [players] = useState(() => TEAM.map(() => createRef<RobotPlayer | null>()));
  const card = useRef<HTMLDivElement>(null);
  const at = useRef(middle(0));

  // Without motion, show how it ends.
  const step = reducedMotion ? STEP_MS.length - 1 : active;
  const moving = step % STEPS_EACH === 2;
  const holder = Math.floor(step / STEPS_EACH) + (moving ? 1 : 0);

  const stateOf = (index: number): RobotState => {
    if (index < holder || (index === holder && step % STEPS_EACH === 1)) return "done";
    return index === holder && !moving ? WORK[index] : "idle";
  };

  useEffect(() => {
    const element = card.current;
    if (!element || !visible) return;
    const place = (left: number) => {
      at.current = left;
      element.style.left = `${left}%`;
      players.forEach(({ current: player }, index) => player?.look((left - middle(index)) / 34, -0.55, 0.5));
    };
    const to = middle(holder);
    if (reducedMotion) return place(to);
    const slide = animate(at.current, to, {
      // Back to the start of the line is a longer way.
      duration: Math.abs(to - at.current) > 40 ? 1.1 : 0.85,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: place,
      onComplete: () => players.forEach(({ current: player }) => player?.rest()),
    });
    return () => slide.stop();
  }, [holder, visible, reducedMotion, players]);

  return (
    <section aria-labelledby="mates-team-title" className="mx-auto max-w-[73.5rem] px-4 py-20 sm:px-8 sm:py-28">
      <motion.div {...FADE_IN_UP} className="mx-auto max-w-lg text-center">
        <h2 id="mates-team-title" className="text-3xl leading-[1.1] tracking-tight text-balance text-primary-50 sm:text-4xl">
          They pass the work along
        </h2>
        <p className="mt-4 text-base leading-relaxed text-balance text-primary-400">
          Put Mates on a team and one can hand an assignment to the next, along with what it found.
        </p>
      </motion.div>

      <motion.div {...FADE_IN_UP_DELAY(0.1)} className="mt-14 sm:mt-16">
        <div {...groupProps} className="mx-auto max-w-[52rem]">
          <ul className="grid grid-cols-3">
            {TEAM.map((mate, index) => (
              <li key={mate.name} className="flex justify-center">
                <Robot ref={players[index]} shape={mate.robot} state={stateOf(index)} standing className="w-[74%] max-w-36" />
              </li>
            ))}
          </ul>

          {/* The line they work on, and the assignment moving along it. */}
          <div aria-hidden className="relative h-20">
            <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary-50/14 to-transparent" />
            <div ref={card} style={{ left: `${middle(0)}%` }} className="absolute top-4 -translate-x-1/2">
              <div className="flex items-center gap-1.5 rounded-full bg-[color-mix(in_oklab,var(--color-primary-50)_10%,var(--color-primary-950))] py-1.5 pr-3 pl-2.5 text-xs whitespace-nowrap text-primary-100 sm:gap-2 sm:py-2 sm:pr-4 sm:pl-3 sm:text-sm">
                <Pr className="size-3.5 text-primary-400 sm:size-4" />
                PR #184
              </div>
            </div>
          </div>

          <ol className="grid grid-cols-3">
            {TEAM.map((mate, index) => {
              const state = stateOf(index);
              const { title, detail } = RESULTS[index];
              return (
                <li key={mate.name} className="flex flex-col items-center px-1.5 text-center sm:px-4">
                  <p className="flex items-center gap-1.5 text-xs text-primary-400 sm:text-sm">
                    {mate.name}
                    <RobotStatus state={state} className="text-[0.7rem]" />
                  </p>
                  <h3
                    className={cn(
                      "mt-1.5 text-sm leading-snug text-balance transition-colors duration-500 sm:text-lg",
                      state === "idle" ? "text-primary-500" : "text-primary-50"
                    )}
                  >
                    {title}
                  </h3>
                  <p
                    className={cn(
                      "mt-1 text-xs leading-snug text-balance text-primary-400 transition-opacity duration-500 sm:text-sm",
                      state === "done" ? "opacity-100" : "opacity-0"
                    )}
                  >
                    {detail}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </motion.div>
    </section>
  );
}
