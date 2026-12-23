"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Glass, StatusBar } from "@/components/demo/phone-parts";
import { ScaleToFit } from "@/components/demo/scale-to-fit";
import { Ellipsis, Plus } from "@/components/icons";
import { VoiceOrb } from "@/components/voice-orb";
import { windIn } from "@/components/wind-text";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import type { VoiceOrbLevels } from "@/lib/voice-orb-renderer";
import { cn } from "@/lib/utils";

/*
 * A voice chat in the Mains iPhone app, laid out in iOS points and scaled. Like
 * the app, a call opens in Focus: the water drop alone. A tap on the drop
 * shrinks it to its place above the composer and brings the conversation in
 * from the top; another tap sends it back. The demo does both by itself, until
 * the visitor taps the drop and takes over.
 *
 * Black and white are written as hex: the light theme swaps the named ones, and
 * the phone stays dark in both.
 */

const WIDTH = 402;
const HEIGHT = 874;

/** The app's `focusedSize` and `VoiceComposerOrbSpace.diameter`. */
const DROP = 281;
const FOCUS = { y: 480, scale: 1 };
const DOCKED = { y: 723, scale: 104 / DROP };
/** A connecting call waits as a 24-point drop. */
const WAITING_SCALE = 24 / DROP;

/** The app's `VoicePresentation.animation`. */
const SWITCH = { duration: 0.38, ease: "easeInOut" } as const;

type Speaker = "user" | "agent";
type View = "focus" | "conversation";

const MESSAGES: readonly { from: Speaker; text: string }[] = [
  { from: "user", text: "Hey, how’s the checkout fix going?" },
  { from: "agent", text: "It’s done. A retry can’t charge anyone twice now, and all 14 tests pass." },
  { from: "user", text: "Nice. Can you open a pull request?" },
  { from: "agent", text: "On it. I’ll put the test results in the description." },
];

type Step = {
  view: View;
  /** How many messages the conversation has by now. */
  messages: number;
  speaker?: Speaker;
  connecting?: boolean;
  ms: number;
};

const STEPS: readonly Step[] = [
  { view: "focus", messages: 0, connecting: true, ms: 1500 },
  { view: "focus", messages: 0, speaker: "user", ms: 2300 },
  { view: "focus", messages: 1, ms: 600 },
  // The reply is still coming in when the conversation opens.
  { view: "focus", messages: 2, speaker: "agent", ms: 1300 },
  { view: "conversation", messages: 2, speaker: "agent", ms: 2900 },
  { view: "conversation", messages: 2, ms: 900 },
  { view: "conversation", messages: 2, speaker: "user", ms: 2000 },
  { view: "conversation", messages: 3, ms: 700 },
  { view: "conversation", messages: 4, speaker: "agent", ms: 3300 },
  { view: "conversation", messages: 4, ms: 2400 },
  { view: "focus", messages: 4, ms: 1800 },
];
/** The call stays open, so later rounds skip the connecting step. */
const FIRST_SPOKEN_STEP = 1;

/** Uneven syllables in place of a microphone, so nothing has to be asked for. */
function speechLevel(seconds: number) {
  const syllable = 0.55 + 0.45 * Math.sin(seconds * 11 + 2 * Math.sin(seconds * 2.3));
  return syllable * (0.75 + 0.25 * Math.sin(seconds * 2.1));
}

/** Levels for whoever is speaking, with the app's quick attack and softer release. */
function useSpeech(speaker: Speaker | undefined) {
  const speaking = useRef(speaker);
  const envelope = useRef({ input: 0, output: 0, time: 0 });
  useEffect(() => {
    speaking.current = speaker;
  }, [speaker]);

  return useCallback((timeMs: number): VoiceOrbLevels => {
    const now = envelope.current;
    const elapsed = Math.min(0.1, Math.max(0, (timeMs - now.time) / 1000));
    const level = speechLevel(timeMs / 1000);
    const follow = (value: number, target: number) =>
      value + (target - value) * (1 - Math.exp(-elapsed / (target > value ? 0.05 : 0.22)));
    envelope.current = {
      input: follow(now.input, speaking.current === "user" ? level * 0.5 : 0),
      output: follow(now.output, speaking.current === "agent" ? level * 0.65 : 0),
      time: timeMs,
    };
    return envelope.current;
  }, []);
}

export function PhoneVoice({ className }: { className?: string }) {
  const reducedMotion = usePrefersReducedMotion();
  const { ref, visible } = useInView(0.3, "0px", false);
  const [index, setIndex] = useState(0);
  const [chosenView, setChosenView] = useState<View>();

  useEffect(() => {
    if (!visible || reducedMotion) return;
    const timer = setTimeout(
      () => setIndex((current) => (current + 1 < STEPS.length ? current + 1 : FIRST_SPOKEN_STEP)),
      STEPS[index].ms
    );
    return () => clearTimeout(timer);
  }, [visible, reducedMotion, index]);

  // Nothing plays under reduced motion: the call is open and the chat complete.
  const step: Step = reducedMotion ? { view: "focus", messages: MESSAGES.length, ms: 0 } : STEPS[index];
  const view = chosenView ?? step.view;
  const inConversation = view === "conversation";
  const place = inConversation ? DOCKED : FOCUS;
  const getLevels = useSpeech(step.speaker);
  const switchTransition = reducedMotion ? { duration: 0 } : SWITCH;

  return (
    <div ref={ref} role="group" aria-label="A voice chat in the Mains iPhone app" className={className}>
      <ScaleToFit designWidth={WIDTH} designHeight={HEIGHT}>
        <div
          className="relative size-full overflow-hidden rounded-[58px] bg-[#000] text-left text-[#fff] select-none"
          style={{ fontFamily: "-apple-system, BlinkMacSystemFont, system-ui, sans-serif" }}
        >
          <motion.div
            aria-hidden
            className="absolute inset-x-5.5 top-42 flex flex-col gap-5 text-[16px] leading-[21px]"
            initial={false}
            animate={inConversation ? { y: 0, opacity: 1 } : { y: -120, opacity: 0 }}
            transition={switchTransition}
          >
            <AnimatePresence>
              {MESSAGES.slice(0, step.messages).map(({ from, text }) => (
                <motion.div
                  key={text}
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className={cn(
                    from === "user"
                      ? "max-w-[80%] self-end rounded-[22px] bg-[#2b68c5] px-4 py-2.5"
                      : "leading-[22px]"
                  )}
                >
                  {from === "user" ? text : <Spoken text={text} still={reducedMotion} />}
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          <StatusBar recording />
          <Glass className="absolute top-17 left-5.5 size-11.5 rounded-full">
            <svg viewBox="0 0 18 10" className="w-4.5" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
              <path d="M1 2h16M1 8h10" />
            </svg>
          </Glass>
          <motion.div
            aria-hidden
            className="absolute top-17 right-5.5 left-20.5 flex h-11.5 items-center justify-between"
            initial={false}
            animate={{ opacity: inConversation ? 1 : 0 }}
            transition={switchTransition}
          >
            <span className="text-[17px] font-semibold" style={{ fontStretch: "expanded" }}>
              Checkout Retries
            </span>
            <Glass className="size-11.5 rounded-full">
              <Ellipsis className="size-5" />
            </Glass>
          </motion.div>

          {/* Always laid out as the large drop and scaled down, like the app's. */}
          <motion.div
            className="absolute top-0"
            style={{ width: DROP, height: DROP, left: (WIDTH - DROP) / 2, marginTop: -DROP / 2 }}
            initial={false}
            animate={place}
            transition={switchTransition}
          >
            <motion.button
              type="button"
              aria-label={inConversation ? "Switch to Focus" : "Show the conversation"}
              onClick={() => setChosenView(inConversation ? "focus" : "conversation")}
              className="block size-full cursor-pointer rounded-full outline-offset-4"
              initial={false}
              animate={
                step.connecting
                  ? { scale: WAITING_SCALE, opacity: [1, 0.68, 1] }
                  : { scale: [null, 1.05, 1], opacity: 1 }
              }
              transition={
                step.connecting
                  ? { scale: { duration: 0 }, opacity: { duration: 1.6, repeat: Infinity, ease: "easeInOut" } }
                  : { duration: 0.32, times: [0, 0.64, 1], ease: "easeInOut" }
              }
            >
              <VoiceOrb orbStyle="water" tracksScale getLevels={getLevels} className="size-full" />
            </motion.button>
          </motion.div>

          <Composer />
          {/* A hairline, so a black phone still has an edge on a dark page. */}
          <span className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.09)]" />
        </div>
      </ScaleToFit>
    </div>
  );
}

/** A reply that flows in letter by letter as it's spoken, like the hero's headline. */
function Spoken({ text, still }: { text: string; still: boolean }) {
  if (still) return text;
  // Every letter's place in the whole text, but wrapped by word.
  const words = text.split(" ").map((word, index, all) => ({
    word,
    start: all.slice(0, index).reduce((length, { length: letters }) => length + letters + 1, 0),
  }));
  return words.map(({ word, start }) => (
    <Fragment key={start}>
      <span className="inline-block whitespace-nowrap">
        {Array.from(word, (letter, index) => (
          <motion.span key={index} className="inline-block" {...windIn(start + index, 0.5)}>
            {letter}
          </motion.span>
        ))}
      </span>{" "}
    </Fragment>
  ));
}

/** The composer during a call, with mute and end separated from its trailing edge. */
function Composer() {
  return (
    <div aria-hidden className="absolute inset-x-5.5 bottom-8 flex gap-2.5">
      <Glass className="h-13 min-w-0 flex-1 justify-between rounded-full pr-1.75 pl-5.5">
        <Plus className="size-5.5" strokeWidth={1.8} />
        <span className="ml-5.5 flex-1 text-[17px] text-[#6a6a6a]">Ask anything</span>
        <span className="flex size-9.5 items-center justify-center rounded-full bg-[#1f416d] text-[#fff]/50">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 19.5v-15M5.5 11 12 4.5 18.5 11" />
          </svg>
        </span>
      </Glass>
      <Glass className="size-13 rounded-full">
        <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
          <rect x="8.4" y="2.5" width="7.2" height="12" rx="3.6" fill="currentColor" />
          <path d="M5.2 11.2a6.8 6.8 0 0 0 13.6 0M12 18v3.2M8.6 21.4h6.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </Glass>
      <span className="flex size-13 shrink-0 items-center justify-center rounded-full bg-[#fff]">
        <svg viewBox="0 0 24 24" className="size-6.5" stroke="#000" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M5 5l14 14M19 5 5 19" />
        </svg>
      </span>
    </div>
  );
}
