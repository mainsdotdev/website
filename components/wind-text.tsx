"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";

type WindTextProps = {
  words: readonly string[];
  interval?: number;
  className?: string;
};

/** Subtle alternating vertical drift so glyphs float apart like grains of sand. */
const Y_DRIFT = [-2.5, 2, -1.5, 2.5, -2, 1.5, -1.5] as const;

const ENTER_EASE = [0.22, 1, 0.36, 1] as const;
const EXIT_EASE = [0.37, 0, 0.63, 1] as const;

/**
 * The `initial` and `animate` states of glyph `index` flowing in and settling.
 * `reach` scales the distance and the mist, for text smaller than a headline.
 */
export function windIn(index: number, reach = 1) {
  return {
    initial: {
      opacity: 0,
      x: -20 * reach,
      y: -Y_DRIFT[index % Y_DRIFT.length] * 0.8 * reach,
      skewX: -8,
      filter: `blur(${6 * reach}px)`,
    },
    animate: {
      opacity: 1,
      x: 0,
      y: 0,
      skewX: 0,
      filter: "blur(0px)",
      transition: { duration: 0.68, delay: 0.28 + index * 0.048, ease: ENTER_EASE },
    },
  };
}

/**
 * Cycles through words with a soft, left-to-right wind transition: exiting
 * glyphs drift forward, lean, and dissolve into mist while the next word
 * flows in behind them and settles onto the baseline.
 */
export function WindText({
  words,
  interval = 3600,
  className,
}: WindTextProps) {
  const [index, setIndex] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  const currentWord = words[index % Math.max(words.length, 1)] ?? "";
  const longestWord = words.reduce((a, b) => (a.length >= b.length ? a : b), "");

  useEffect(() => {
    if (words.length <= 1) return;

    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, interval);

    return () => clearInterval(timer);
  }, [interval, words.length]);

  const chars = Array.from(currentWord);

  return (
    <span
      className={cn("relative inline-block max-w-full align-baseline", className)}
      aria-live="polite"
    >
      {/* Reserve the longest word's width and height so the headline never shifts. */}
      <span aria-hidden className="invisible select-none whitespace-pre">
        {longestWord || "\u00a0"}
      </span>

      <span className="sr-only">{currentWord}</span>

      <AnimatePresence mode="sync" initial={false}>
        <motion.span
          key={`${index}-${currentWord}`}
          aria-hidden
          className="absolute inset-0 text-left whitespace-nowrap"
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {chars.map((char, i) => {
            const driftY = Y_DRIFT[i % Y_DRIFT.length];
            const displayChar = char === " " ? "\u00a0" : char;

            if (reducedMotion) {
              return (
                <motion.span
                  key={i}
                  className="inline-block"
                  variants={{
                    initial: { opacity: 0 },
                    animate: { opacity: 1, transition: { duration: 0.2 } },
                    exit: { opacity: 0, transition: { duration: 0.15 } },
                  }}
                >
                  {displayChar}
                </motion.span>
              );
            }

            return (
              <motion.span
                key={i}
                className="inline-block will-change-[transform,opacity,filter]"
                variants={{
                  ...windIn(i),
                  exit: {
                    opacity: 0,
                    x: 24,
                    y: driftY,
                    skewX: -9,
                    filter: "blur(6px)",
                    transition: {
                      duration: 0.44,
                      delay: i * 0.038,
                      ease: EXIT_EASE,
                    },
                  },
                }}
              >
                {displayChar}
              </motion.span>
            );
          })}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
