"use client";

import { motion } from "framer-motion";
import HeaderSpacer from "@/components/header-spacer";
import { ScrambleText } from "@/components/scramble-text";
import { usePlatformDetection } from "@/hooks/usePlatformDetection";
import { FADE_IN_BLUR_DELAY, FADE_IN_BLUR_UP_DELAY } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { HeroActions } from "./hero-actions";

export { HeroActionLink, HeroActionRow, HeroActions } from "./hero-actions";

const HERO_SCRAMBLE_WORDS = [
  "agents.",
  "chats.",
  "issues.",
  "plans.",
  "PRs.",
  "ideas.",
  "bugs.",
  "you.",
  "all.",
] as const;

/** Shared hero typography and entrance, with an optional fixed headline. */
export function HeroHeadline({
  words = HERO_SCRAMBLE_WORDS,
  tagline = "Run coding agents. Review diffs. Manage runs.",
  title,
  id,
}: {
  words?: readonly string[];
  /** The line under the headline. */
  tagline?: string;
  /** A fixed headline instead of the cycling "Mains for …" copy. */
  title?: string;
  id?: string;
}) {
  return (
    <motion.div
      {...FADE_IN_BLUR_DELAY(0.2)}
      className="relative z-10 w-full max-w-2xl text-center"
    >
      <h1
        id={id}
        className="font-sans relative mx-auto inline-block w-max max-w-full text-[2rem] leading-[1.15] font-normal tracking-tight text-primary-50/95 sm:text-4xl md:text-5xl lg:text-[3.25rem]"
      >
        {title ?? <CyclingHeadline words={words} />}
      </h1>
      <p className="mt-3 text-lg leading-snug text-primary-400 sm:text-xl md:text-xl">
        {tagline}
      </p>
    </motion.div>
  );
}

function CyclingHeadline({ words }: { words: readonly string[] }) {
  const cycleWords = words.length ? words : HERO_SCRAMBLE_WORDS;
  // Reserve space for the longest word so the headline stays in place.
  const longest = cycleWords.reduce(
    (longest, word) => (word.length > longest.length ? word : longest),
    ""
  );

  return (
    <>
      <span
        aria-hidden
        className="invisible flex flex-nowrap items-baseline justify-start gap-x-1.5"
      >
        <span>Mains for</span>
        <span>{longest}</span>
      </span>
      <span className="absolute inset-0 flex min-w-0 flex-nowrap items-baseline justify-start gap-x-1.5 overflow-hidden">
        <span className="shrink-0">Mains for</span>
        <ScrambleText words={cycleWords} className="text-primary-200" />
      </span>
    </>
  );
}

/** The framed desktop window under the hero's buttons. */
export function HeroWindow({
  appWindow,
  aside,
  className,
}: {
  appWindow?: React.ReactNode;
  /**
   * Positioned against the window from outside its clipped frame, so it can
   * overlap the window's edge — the developer page's phone.
   */
  aside?: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      {...FADE_IN_BLUR_UP_DELAY(0.75)}
      className={cn("pointer-events-auto relative z-20 mx-auto w-full max-w-6xl", className)}
    >
      {/* The voice orb docks in this window once it is centred on screen. */}
      <div
        data-orb-frame
        className="overflow-hidden rounded-xl bg-primary-900"
      >
        {appWindow}
      </div>
      {aside}
    </motion.div>
  );
}

export function HeroSection({
  appWindow,
  releaseCanvas,
  words,
  tagline,
}: {
  /**
   * The desktop-window mockup, rendered on the server and handed down as a
   * node — importing it here would drag its markdown renderer into this
   * client component's bundle.
   */
  appWindow?: React.ReactNode;
  /** Server-rendered images from recent releases, arranged around the demo. */
  releaseCanvas?: React.ReactNode;
  /** What "Mains for …" cycles through; the home page's words when unset. */
  words?: readonly string[];
  /** The line under the headline; the home page's when unset. */
  tagline?: string;
}) {
  const { platform } = usePlatformDetection();

  return (
    <div className="relative">
      {/* From the very top of the page, behind the fixed header, down through
          the hero — not just from where the hero's own section begins. */}
      <div
        aria-hidden
        className="hero-canvas-grid pointer-events-none absolute inset-0 text-primary-700/30"
      />

      <HeaderSpacer />
      {/* Clips sideways only: the tile backdrop reaches up over the dots
          above the hero, and must not be cut off at the wrapper's top. */}
      <div className="relative isolate overflow-x-clip">
        <section className="relative mx-auto mt-16 max-w-420 px-5 pt-8 pb-20 sm:px-8 lg:pt-64 2xl:pt-72">
          <div className="pointer-events-none relative z-20 flex flex-col items-center text-center">
            <HeroHeadline words={words} tagline={tagline} />
            <HeroActions platform={platform} />

            <HeroWindow appWindow={appWindow} className="mt-14" />
          </div>

          {releaseCanvas}
        </section>
      </div>
    </div>
  );
}
