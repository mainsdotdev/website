"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CLAUDE_ICON, CODEX_ICON, DevChrome, WindowTitle, sidebarProjects } from "@/components/demo/dev-window-chrome";
import { FullAccessChat } from "@/components/demo/full-access-chat";
import { ScaleToFit } from "@/components/demo/scale-to-fit";
import { FlatCard } from "@/components/flat-card";
import { ArrowRight, Sun, Undo } from "@/components/icons";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useTakingTurns } from "@/hooks/useTakingTurns";
import { FADE_IN_UP, FADE_IN_UP_DELAY } from "@/lib/animations";
import { APP_THEME_PRESETS, themePalette, themeScopeStyle, type ThemeAppearance } from "@/lib/app-themes";
import { MAINS_GITHUB_REPO_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

/*
 * "Make it yours", laid out like Raycast's "Meet your new virtual assistant":
 * one wide card over two, each a picture that fades out above its name and a
 * sentence. The color themes repaint a real window mockup, a shortcut gets
 * rebound, and the source is a clone away.
 */

export function CustomizeSection() {
  return (
    <section aria-labelledby="customize-title" className="mx-auto max-w-[73.5rem] px-4 py-20 sm:px-8 sm:py-28">
      <motion.div {...FADE_IN_UP} className="mx-auto max-w-md text-center">
        <p className="flex items-center justify-center gap-1.5 text-sm text-[color-mix(in_srgb,#f07f93_80%,var(--color-primary-50))]">
          <Sun aria-hidden className="size-4" />
          Personalize
        </p>
        <h2 id="customize-title" className="mt-3 text-3xl leading-[1.1] tracking-tight text-balance text-primary-50 sm:text-4xl">
          Make it yours
        </h2>
        <p className="mt-4 text-base leading-relaxed text-pretty text-primary-400">
          Your colors, your keys, even the code.
        </p>
      </motion.div>

      <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-2 lg:mt-16 lg:gap-7">
        <motion.div {...FADE_IN_UP} className="flex md:col-span-2">
          <ThemesCard />
        </motion.div>
        <motion.div {...FADE_IN_UP} className="flex">
          <ShortcutsCard />
        </motion.div>
        <motion.div {...FADE_IN_UP_DELAY(0.06)} className="flex">
          <OpenSourceCard />
        </motion.div>
      </div>
    </section>
  );
}

function CardText({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-lg text-primary-50">{title}</h3>
      <p className="mt-1 max-w-md text-base leading-snug text-pretty text-primary-400">{children}</p>
    </div>
  );
}

/*
 * Themes: a few of the app's palettes take turns repainting the window. The
 * palettes and their derivation are the app's own (`lib/app-themes.ts`),
 * written as variables on the window.
 */

const FEATURED_THEMES: readonly { id: string; appearance: ThemeAppearance }[] = [
  { id: "mains", appearance: "dark" },
  { id: "catppuccin", appearance: "dark" },
  { id: "tokyo-night", appearance: "dark" },
  { id: "gruvbox", appearance: "dark" },
  { id: "absolutely", appearance: "light" },
  { id: "github", appearance: "light" },
];

/** Only the dark ones take turns, so nothing flashes white; the light ones wait for the visitor. */
const DARK_THEMES = FEATURED_THEMES.filter(({ appearance }) => appearance === "dark").length;

const THEME_TURN_MS = 2800;

const WINDOW_PROJECTS = sidebarProjects("mains", [
  { title: "Confirm Full Access modal", icon: CODEX_ICON, age: "6m", active: true },
  { title: "Compare Floating Chat layouts", icon: CLAUDE_ICON, age: "1h" },
  { title: "Playbook webhook retries", icon: CLAUDE_ICON, age: "1d" },
]);

function themeName(id: string) {
  return APP_THEME_PRESETS.find((preset) => preset.id === id)?.name ?? id;
}

function ThemesCard() {
  const { active, groupProps, itemProps } = useTakingTurns(DARK_THEMES, THEME_TURN_MS, 0.4);
  const scopes = useMemo(
    () => FEATURED_THEMES.map(({ id, appearance }) => themeScopeStyle(themePalette(id, appearance), appearance)),
    []
  );

  return (
    <FlatCard>
      <div {...groupProps}>
        {/* The window's colors ease from one theme to the next. On a phone it
            keeps a readable size and runs off the right edge instead. */}
        <div className="h-72 overflow-hidden mask-b-from-45% mask-b-to-100% sm:h-80 md:h-96 lg:h-[29rem]">
          <div style={scopes[active]} className="w-[46rem] sm:w-full [&_*]:transition-[color,background-color,border-color] [&_*]:duration-500">
            <ScaleToFit designWidth={1000} designHeight={607} className="pointer-events-none">
              <ThemedWindow />
            </ScaleToFit>
          </div>
        </div>

        <div className="flex flex-col gap-5 p-6 pt-3 sm:flex-row sm:items-end sm:justify-between sm:p-7 sm:pt-3">
          <CardText title="Themes">
            {APP_THEME_PRESETS.length} color themes for light and dark, or your own colors. Use one everywhere, or give
            each agent its own.
          </CardText>
          <div className="flex shrink-0 items-center gap-3">
            <span aria-hidden className="order-last text-sm text-primary-400 sm:order-first">
              {themeName(FEATURED_THEMES[active].id)}
            </span>
            <div role="group" aria-label="Color theme" className="-m-1 flex">
              {FEATURED_THEMES.map(({ id, appearance }, index) => {
                const { background, accent } = themePalette(id, appearance);
                const current = index === active;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-label={themeName(id)}
                    aria-pressed={current}
                    {...itemProps(index)}
                    className="group cursor-pointer rounded-full p-1 focus-visible:outline-2 focus-visible:outline-primary-500"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "block size-5 rounded-full ring-1 ring-primary-50/12 transition-[opacity,scale] duration-300 ring-inset",
                        current ? "scale-115" : "opacity-55 group-hover:opacity-100"
                      )}
                      style={{ background: `linear-gradient(135deg, ${background} 48%, ${accent} 52%)` }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </FlatCard>
  );
}

/** The developer page's Codex chat in the 1.2 window, as a picture. */
function ThemedWindow() {
  return (
    <div
      role="img"
      aria-label="The Mains window in the selected color theme"
      className="relative h-full w-full bg-primary-950 text-left text-primary-200 select-none"
    >
      <div inert className="h-full">
        <DevChrome
          projects={WINDOW_PROJECTS}
          title={<WindowTitle icon={CODEX_ICON}>Confirm Full Access modal</WindowTitle>}
        >
          <div className="relative mr-1 mb-1 flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl bg-(--demo-content) pl-11">
            <div className="mx-auto flex min-h-0 w-full max-w-160 flex-1 flex-col">
              <FullAccessChat />
            </div>
          </div>
        </DevChrome>
      </div>
    </div>
  );
}

/*
 * Shortcuts: Settings › Keyboard Shortcuts, rebinding Toggle terminal. The
 * row asks for a shortcut, takes the new one, and gets the dot and the
 * Reset button the app gives a changed shortcut.
 */

const REBOUND = { title: "Toggle terminal", from: ["⌘", "J"], to: ["⌥", "T"] };

const SHORTCUTS: readonly { title: string; keys: readonly string[] }[] = [
  { title: "Search Mains", keys: ["⌘", "⌥", "K"] },
  { title: "New item", keys: ["⌘", "N"] },
  { title: "Focus composer", keys: ["⌘", "⇧", "P"] },
  { title: "Toggle sidebar", keys: ["⌘", "⌥", "S"] },
  { title: "Switch to Code", keys: ["⌘", "1"] },
];

const REBIND_STEPS = [
  { phase: "idle", ms: 1800 },
  { phase: "recording", ms: 1500 },
  { phase: "changed", ms: 3400 },
] as const;

function ShortcutsCard() {
  const reducedMotion = usePrefersReducedMotion();
  const { ref, visible } = useInView(0.5, "0px", false);
  const [step, setStep] = useState(0);
  const playing = visible && !reducedMotion;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setStep((index) => (index + 1) % REBIND_STEPS.length), REBIND_STEPS[step].ms);
    return () => clearTimeout(timer);
  }, [playing, step]);

  // Under reduced motion, the rebound shortcut as it ends up.
  const phase = reducedMotion ? "changed" : REBIND_STEPS[step].phase;
  const changed = phase === "changed";

  return (
    <FlatCard>
      <div ref={ref} className="p-3">
        <div className="flex h-14 items-center justify-between gap-4 rounded-xl bg-primary-50/5 px-3 text-base text-primary-50 sm:px-4">
          <span className="flex items-center gap-2">
            {REBOUND.title}
            {changed && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="size-1.5 rounded-full bg-[#5b8def]"
              />
            )}
          </span>
          <span className="flex items-center gap-2.5">
            {changed && <Undo aria-hidden className="size-3.5 text-primary-400" />}
            {phase === "recording" ? (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: [1, 0.5, 1] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                className="text-sm text-primary-300"
              >
                Press shortcut
              </motion.span>
            ) : (
              <Keys keys={changed ? REBOUND.to : REBOUND.from} />
            )}
          </span>
        </div>
        <ul aria-label="Keyboard shortcuts" className="mt-2 mask-b-from-5% mask-b-to-95%">
          {SHORTCUTS.map(({ title, keys }) => (
            <li key={title} className="flex h-11 items-center justify-between gap-4 px-3 text-base text-primary-300 sm:px-4">
              {title}
              <Keys keys={keys} />
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-auto p-6 pt-3 sm:p-7 sm:pt-3">
        <CardText title="Shortcuts">Rebind any shortcut, from Search Mains to the terminal. One click puts it back.</CardText>
      </div>
    </FlatCard>
  );
}

function Keys({ keys }: { keys: readonly string[] }) {
  return (
    <span className="flex items-center gap-1">
      {keys.map((key) => (
        <kbd key={key} className="flex h-6.5 min-w-6.5 items-center justify-center rounded-md bg-primary-50/8 px-1.5 font-sans text-sm">
          {key}
        </kbd>
      ))}
    </span>
  );
}

/*
 * Open source: the repository's own steps for running Mains from source
 * (CONTRIBUTING.md), typed out once the card is in view.
 */

const SOURCE_STEPS: readonly { command: string; output?: string }[] = [
  { command: "git clone https://github.com/mainsdotdev/mains.git", output: "Cloning into 'mains'..." },
  { command: "cd mains/apps/desktop" },
  { command: "npm install" },
  { command: "npm start" },
];

/** Where each command starts in the typed-out text, and where the text ends. */
const SOURCE_STARTS = SOURCE_STEPS.map((_, index) =>
  SOURCE_STEPS.slice(0, index).reduce((total, { command }) => total + command.length, 0)
);
const SOURCE_LENGTH = SOURCE_STEPS.reduce((total, { command }) => total + command.length, 0);
const TYPE_MS = 24;
const LINE_PAUSE_MS = 420;

function OpenSourceCard() {
  const reducedMotion = usePrefersReducedMotion();
  const { ref, visible } = useInView(0.5);
  const [typed, setTyped] = useState(0);
  const shown = reducedMotion ? SOURCE_LENGTH : typed;

  useEffect(() => {
    if (!visible || reducedMotion || typed >= SOURCE_LENGTH) return;
    // Pause at the end of each line, as if waiting on the command.
    const atLineEnd = SOURCE_STEPS.some(({ command }, index) => SOURCE_STARTS[index] + command.length === typed);
    const timer = setTimeout(() => setTyped((count) => count + 1), atLineEnd ? LINE_PAUSE_MS : TYPE_MS);
    return () => clearTimeout(timer);
  }, [visible, reducedMotion, typed]);

  // The prompt the cursor sits on: the line being typed, or a fresh one.
  const current = SOURCE_STEPS.filter(({ command }, index) => shown >= SOURCE_STARTS[index] + command.length).length;

  return (
    <FlatCard>
      <div ref={ref} className="p-6 sm:p-7">
        {/* The full text is there for screen readers from the start. */}
        <p className="sr-only">{SOURCE_STEPS.map(({ command }) => command).join(", then ")}</p>
        {/* Every line has its place from the start, so the card keeps its
            height while the text comes in. */}
        <pre aria-hidden className="font-mono text-[0.8125rem] leading-7 text-primary-100">
          {[...SOURCE_STEPS, { command: "", output: undefined }].map(({ command, output }, index) => (
            <div key={index} className={cn("break-all whitespace-pre-wrap", index > current && "invisible")}>
              <span className="text-primary-500">$ </span>
              {command.slice(0, Math.max(0, shown - (SOURCE_STARTS[index] ?? SOURCE_LENGTH)))}
              {index === current && (
                <span className="ml-px inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] animate-pulse bg-primary-300" />
              )}
              {output && <div className={cn("text-primary-500", index >= current && "invisible")}>{output}</div>}
            </div>
          ))}
        </pre>
      </div>
      <div className="mt-auto flex items-end justify-between gap-4 p-6 pt-3 sm:p-7 sm:pt-3">
        <CardText title="Open source">Mains is MIT licensed and built in the open. Read the code, or run it from source.</CardText>
        <a
          href={MAINS_GITHUB_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Mains on GitHub"
          className="group flex shrink-0 items-center gap-2 rounded-lg bg-primary-50/6 px-2.5 py-1.5 text-[0.8125rem] text-primary-100 transition-colors hover:bg-primary-50/10"
        >
          GitHub
          <ArrowRight aria-hidden className="size-3.5 text-primary-400 transition-transform group-hover:translate-x-0.5" />
        </a>
      </div>
    </FlatCard>
  );
}
