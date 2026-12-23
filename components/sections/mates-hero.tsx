"use client";

import { createRef, useState } from "react";
import { motion } from "framer-motion";
import { MatesWindow } from "@/components/demo/mates-demo";
import { MATE_GROUPS, type Mate } from "@/components/demo/mates-demo-data";
import { ScaleToFit } from "@/components/demo/scale-to-fit";
import { Robot } from "@/components/robot";
import { HeroWindow } from "@/components/sections/hero-section";
import { FADE_IN_UP_DELAY } from "@/lib/animations";
import type { RobotPlayer } from "@/lib/robots/player";
import { robotHeight } from "@/lib/robots/shapes";
import { cn } from "@/lib/utils";

/*
 * The Mates themselves, standing on the edge of their window. They watch the
 * pointer, and picking one opens its chat below while the others look over.
 */

const MATES = MATE_GROUPS.flatMap<Mate>(({ mates }) => mates);
const LAST = MATES.length - 1;
const SELECTED_SCALE = 1.12;

/** Everyone faces the middle of the line. */
const facing = (index: number) => 0.42 - (index / LAST) * 0.84;

export function MatesHero() {
  const [selected, setSelected] = useState<Mate>(MATES[0]);
  const [players] = useState(() => MATES.map(() => createRef<RobotPlayer | null>()));
  const current = MATES.indexOf(selected);

  function select(mate: Mate) {
    setSelected(mate);
    const chosen = MATES.indexOf(mate);
    players.forEach(({ current: player }, index) => {
      if (index === chosen) player?.play("greet");
      else {
        player?.look(Math.sign(chosen - index), -0.1, 0.5);
        player?.rest();
      }
    });
  }

  return (
    <div className="mt-16 w-full sm:mt-20">
      <motion.div
        {...FADE_IN_UP_DELAY(0.5)}
        role="group"
        aria-label="Pick a Mate to open its chat"
        className="relative z-10 mx-auto flex max-w-[58rem] items-end justify-between px-1 sm:px-6"
      >
        {MATES.map((mate, index) => (
          <button
            key={mate.name}
            type="button"
            aria-pressed={index === current}
            aria-label={mate.name}
            onClick={() => select(mate)}
            className="group relative w-[15.5%] cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400"
          >
            <span
              style={{ bottom: `${robotHeight(mate.robot) * SELECTED_SCALE * 100}%` }}
              className={cn(
                "pointer-events-none absolute inset-x-0 mb-2 text-center text-xs whitespace-nowrap text-primary-100 transition-[opacity,translate] duration-300 sm:mb-3 sm:text-sm",
                index === current ? "opacity-100" : "translate-y-1 opacity-0"
              )}
            >
              {mate.name}
            </span>
            <span
              style={{ "--selected": SELECTED_SCALE } as React.CSSProperties}
              className={cn(
                "block origin-bottom transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
                index === current ? "scale-(--selected)" : "scale-90 group-hover:scale-96"
              )}
            >
              <Robot
                ref={players[index]}
                shape={mate.robot}
                facing={facing(index)}
                watchPointer={0.6}
                lively
                standing
              />
            </span>
          </button>
        ))}
      </motion.div>

      <figure className="relative mx-auto w-full max-w-6xl">
        <figcaption className="sr-only">
          Example conversations and profiles for Mates in release work, travel, cooking, and science.
        </figcaption>
        <HeroWindow
          appWindow={
            <ScaleToFit designWidth={1152} designHeight={648}>
              <MatesWindow selected={selected} onSelect={select} />
            </ScaleToFit>
          }
        />
      </figure>
    </div>
  );
}
