"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { PhoneChat } from "@/components/demo/phone-chat";
import { Surface } from "@/components/surface";
import {
  Apple,
  ArrowRight,
  Bridge,
  Chat,
  Check,
  DeviceDesktop,
  DeviceLaptop,
  Page,
  Shield,
} from "@/components/icons";
import { usePlatformDetection } from "@/hooks/usePlatformDetection";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { FADE_IN_UP, FADE_IN_UP_DELAY } from "@/lib/animations";
import { MAINS_TESTFLIGHT_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

/*
 * "Every device": the iPhone app, which pairs with Mains on your Mac, and
 * Bridge, which keeps Atlas pages and chats in step across your computers.
 * They're different things, so they get a card each.
 */

const IPHONE_POINTS = [
  "Pair with a QR code from Mains on your Mac",
  "Dictate, or talk it through with GPT Live",
  "Home cards from Linear, GitHub, Slack, and your calendar",
];

export function DevicesSection() {
  const { isIOS } = usePlatformDetection();

  return (
    <section aria-labelledby="devices-title" className="mx-auto max-w-[84rem] scroll-mt-24 px-4 py-24 sm:px-8 sm:py-32">
      <motion.h2
        {...FADE_IN_UP}
        id="devices-title"
        className="text-center text-4xl leading-[1.05] tracking-tight text-balance sm:text-6xl"
      >
        <span className="text-primary-50">Your desk, wherever you are.</span>
        <br />
        <span className="text-primary-400">Pair your iPhone. Sync your computers.</span>
      </motion.h2>

      <div className="mt-14 grid grid-cols-1 gap-4 sm:mt-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <motion.div {...FADE_IN_UP_DELAY(0.05)} className="flex">
          <Surface
            as="article"
            tint="#0a84ff"
            className="flex flex-1 flex-col overflow-hidden rounded-[1.75rem] p-6 sm:min-h-152 sm:p-10"
          >
            {/* A cool glow behind the phone. */}
            <span
              aria-hidden
              className="pointer-events-none absolute -right-24 -bottom-40 size-136 rounded-full bg-[radial-gradient(closest-side,rgb(2_107_211/0.28),transparent)]"
            />
            <div className="relative sm:max-w-[19rem] xl:max-w-xs">
              <Label Icon={Apple} text="Mains for iPhone" />
              <h3 className="mt-3 text-2xl leading-tight tracking-tight text-primary-50 sm:text-3xl">
                Drive your runs from the couch.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-primary-400">
                The iPhone app pairs with Mains on your Mac. Follow a run, answer an agent, or start the next one.
              </p>
              <ul className="mt-6 space-y-2.5">
                {IPHONE_POINTS.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-primary-200">
                    <Check aria-hidden className="mt-0.5 size-3.5 shrink-0 text-primary-400" />
                    {point}
                  </li>
                ))}
              </ul>
              {isIOS && (
                <a
                  href={MAINS_TESTFLIGHT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-8 inline-flex items-center gap-2 rounded-full bg-primary-50 px-4 py-2 text-sm text-primary-950 transition-opacity hover:opacity-90"
                >
                  <Apple aria-hidden className="size-3.5" />
                  Join the TestFlight beta
                </a>
              )}
            </div>
            {/* The phone rises out of the card's bottom edge. */}
            <PhoneChat className="pointer-events-none relative mx-auto mt-12 -mb-52 w-60 sm:absolute sm:right-8 sm:-bottom-40 sm:m-0 sm:w-56 xl:right-10 xl:w-64" />
          </Surface>
        </motion.div>

        <motion.div {...FADE_IN_UP_DELAY(0.1)} className="flex">
          <Surface
            as="article"
            tint="#f97316"
            className="flex flex-1 flex-col overflow-hidden rounded-[1.75rem] p-6 sm:p-10"
          >
            <div>
              <Label Icon={Bridge} text="Bridge" />
              <h3 className="mt-3 text-2xl leading-tight tracking-tight text-primary-50 sm:text-3xl">
                Pick up where you left off.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-primary-400">
                Bridge keeps your Atlas pages and chats in step across the computers you use Mains on. Each one keeps
                its own copy, so your work is there even without a connection.
              </p>
              <Link
                href="/bridge"
                className="group mt-5 inline-flex items-center gap-1.5 text-sm text-primary-300 transition-colors hover:text-primary-50"
              >
                Learn more about Bridge
                <ArrowRight aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <SyncPicture />

            <ul className="mt-auto grid grid-cols-1 gap-3 bg-linear-to-r from-primary-50/10 via-primary-50/6 to-transparent bg-size-[100%_1px] bg-no-repeat pt-6 text-sm sm:grid-cols-2">
              <li className="flex items-start gap-2.5 text-primary-200">
                <Shield aria-hidden className="mt-0.5 size-4 shrink-0 text-primary-400" />
                <span>
                  End-to-end encrypted
                  <span className="block text-xs text-primary-400">Bridge only stores what it can&apos;t read.</span>
                </span>
              </li>
              <li className="flex items-start gap-2.5 text-primary-200">
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-primary-400" />
                <span>
                  Works offline
                  <span className="block text-xs text-primary-400">Changes catch up when you&apos;re back.</span>
                </span>
              </li>
            </ul>
          </Surface>
        </motion.div>
      </div>
    </section>
  );
}

function Label({ Icon, text }: { Icon: React.FC<React.SVGProps<SVGSVGElement>>; text: string }) {
  return (
    <p className="flex items-center gap-2 text-sm text-primary-400">
      <Icon aria-hidden className="size-4" />
      {text}
      <span className="rounded-full bg-primary-50/8 px-1.5 py-px text-[10px] tracking-wide text-primary-300 uppercase">
        Beta
      </span>
    </p>
  );
}

/**
 * Two computers and what passes between them: a page going one way and a
 * chat the other, along a dashed line. Under reduced motion they sit still
 * in the middle.
 */
function SyncPicture() {
  const reducedMotion = usePrefersReducedMotion();
  return (
    <div aria-hidden className="relative my-10 flex flex-1 items-center justify-between gap-4 sm:my-12">
      <Machine Icon={DeviceDesktop} name="Studio" />
      <div className="relative h-24 flex-1">
        <span className="absolute inset-x-0 top-1/2 h-px bg-linear-to-r from-transparent via-primary-50/15 to-transparent" />
        <Packet Icon={Page} text="Team handoff" direction={1} delay={0} still={reducedMotion} className="top-[18%]" />
        <Packet Icon={Chat} text="Checkout PR #184" direction={-1} delay={1.6} still={reducedMotion} className="top-[58%]" />
      </div>
      <Machine Icon={DeviceLaptop} name="MacBook" />
    </div>
  );
}

function Machine({ Icon, name }: { Icon: React.FC<React.SVGProps<SVGSVGElement>>; name: string }) {
  return (
    <span className="flex shrink-0 flex-col items-center gap-2">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-linear-to-b from-primary-50/8 to-primary-50/3 shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_16px_32px_-12px_rgb(0_0_0/0.6)] sm:size-20">
        <Icon className="size-7 text-primary-100 sm:size-9" />
      </span>
      <span className="text-xs text-primary-400">{name}</span>
    </span>
  );
}

const TRAVEL_S = 3.2;

function Packet({
  Icon,
  text,
  direction,
  delay,
  still,
  className,
}: {
  Icon: React.FC<React.SVGProps<SVGSVGElement>>;
  text: string;
  /** 1 travels left to right, -1 right to left. */
  direction: 1 | -1;
  delay: number;
  still: boolean;
  className?: string;
}) {
  const chip = (
    <span className="flex w-max items-center gap-1.5 rounded-full bg-primary-900 px-2.5 py-1 text-[11px] text-primary-200 shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_0_0_1px_rgb(255_255_255/0.04),0_0_24px_-4px_rgb(249_115_22/0.4)]">
      <Icon className="size-3 text-primary-300" />
      {text}
    </span>
  );
  if (still) {
    return <span className={cn("absolute left-1/2 -translate-x-1/2", className)}>{chip}</span>;
  }
  // `left` runs from the chip's start edge to its end edge, so it never
  // leaves the line between the two machines.
  const from = direction === 1 ? "0%" : "100%";
  const to = direction === 1 ? "100%" : "0%";
  return (
    <motion.span
      className={cn("absolute", className)}
      initial={{ left: from, x: direction === 1 ? "0%" : "-100%", opacity: 0 }}
      animate={{
        left: [from, to],
        x: direction === 1 ? ["0%", "-100%"] : ["-100%", "0%"],
        opacity: [0, 1, 1, 0],
      }}
      transition={{
        duration: TRAVEL_S,
        delay,
        repeat: Infinity,
        repeatDelay: 1.6,
        ease: "easeInOut",
        opacity: { duration: TRAVEL_S, delay, repeat: Infinity, repeatDelay: 1.6, times: [0, 0.15, 0.85, 1], ease: "linear" },
      }}
    >
      {chip}
    </motion.span>
  );
}
