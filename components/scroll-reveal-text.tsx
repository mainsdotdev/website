"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";

/**
 * A paragraph that brightens word by word as it scrolls up the page, after
 * Raycast's "What else can Raycast do?". Pass it as runs of text, each
 * optionally linked. Under reduced motion it renders fully lit.
 */

export type RevealRun = { text: string; href?: string };

export function ScrollRevealText({
  runs,
  className,
}: {
  runs: readonly RevealRun[];
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  // From when the paragraph's top is low in the viewport to when its bottom
  // is a little above the middle.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.55"] });

  const words = runs.flatMap((run, runIndex) =>
    run.text
      .split(/(\s+)/)
      .filter(Boolean)
      .map((word) => ({ word, runIndex }))
  );
  const total = words.filter(({ word }) => word.trim()).length;
  let index = 0;

  return (
    <p ref={ref} className={className}>
      {runs.map((run, runIndex) => {
        const pieces = words
          .filter((word) => word.runIndex === runIndex)
          .map(({ word }, key) => {
            if (!word.trim()) return word;
            const at = index++;
            return reducedMotion ? (
              <span key={key}>{word}</span>
            ) : (
              <Word key={key} progress={scrollYProgress} range={[at / total, (at + 1) / total]}>
                {word}
              </Word>
            );
          });
        return run.href ? (
          <Link
            key={runIndex}
            href={run.href}
            className={cn("underline decoration-current/25 underline-offset-[0.18em] transition-colors hover:decoration-current")}
          >
            {pieces}
          </Link>
        ) : (
          <span key={runIndex}>{pieces}</span>
        );
      })}
    </p>
  );
}

function Word({
  progress,
  range,
  children,
}: {
  progress: MotionValue<number>;
  range: [number, number];
  children: string;
}) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  return <motion.span style={{ opacity }}>{children}</motion.span>;
}
