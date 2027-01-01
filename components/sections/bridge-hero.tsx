"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { BRIDGE_CHATS, BRIDGE_RUN_S, BridgeWindow, type BridgeChat, type MacName } from "@/components/demo/bridge-window";
import { ScaleToFit } from "@/components/demo/scale-to-fit";
import { FOCUS } from "@/components/feature-card";
import { Apple, DeviceDesktop, DeviceLaptop, DeviceMini } from "@/components/icons";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { FADE_IN_BLUR_DELAY, FADE_IN_BLUR_UP_DELAY } from "@/lib/animations";
import { cn } from "@/lib/utils";

/*
 * Mains stays where it is while the Mac behind it changes: another desk, the
 * same work.
 */

const MACS: readonly { name: MacName; Icon: typeof DeviceLaptop; wallpaper: string; notch?: boolean }[] = [
  { name: "MacBook Pro", Icon: DeviceLaptop, wallpaper: "open-sea", notch: true },
  { name: "Mac mini", Icon: DeviceMini, wallpaper: "ember-sky" },
  { name: "iMac", Icon: DeviceDesktop, wallpaper: "pale-estuary" },
];
/** How long it stays at each Mac when it goes around by itself, once. */
const STAY_MS = 3400;

/** Joining is what this page is for, so it takes the download button's place. */
export function BridgeHeroActions() {
  return (
    <>
      <motion.div {...FADE_IN_BLUR_DELAY(0.45)} className="relative z-20 mt-10">
        <a
          href="#join"
          className="inline-flex items-center rounded-full bg-primary-50 px-6 py-3 text-sm font-medium text-primary-950 transition-colors hover:bg-primary-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-50"
        >
          Join the beta
        </a>
      </motion.div>
      <motion.p {...FADE_IN_BLUR_DELAY(0.6)} className="mt-5 text-xs text-primary-400 md:text-sm">
        Ask for access by signing in from the app.
      </motion.p>
    </>
  );
}

export function BridgeHero() {
  const [at, setAt] = useState(0);
  const [touched, setTouched] = useState(false);
  const [chat, setChat] = useState<BridgeChat>(BRIDGE_CHATS[0]);
  const [seconds, setSeconds] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  const { ref, visible } = useInView(0.6, "0px", false);
  const moving = visible && !reducedMotion;

  useEffect(() => {
    if (!moving || touched || at === MACS.length - 1) return;
    const timer = setTimeout(() => setAt(at + 1), STAY_MS);
    return () => clearTimeout(timer);
  }, [moving, touched, at]);

  const going = moving && seconds < BRIDGE_RUN_S;
  useEffect(() => {
    if (!going) return;
    const timer = setInterval(() => setSeconds((current) => current + 1), 1000);
    return () => clearInterval(timer);
  }, [going]);

  return (
    <motion.div
      {...FADE_IN_BLUR_UP_DELAY(0.75)}
      className="overflow-x-clip pb-16 [--gap:1rem] [--screen:min(72rem,100vw-2rem)] sm:[--gap:2rem] sm:[--screen:min(72rem,100vw-4rem)]"
    >
      <div ref={ref} className="relative">
        <div
          aria-hidden
          style={{ "--at": at } as React.CSSProperties}
          className="flex w-max translate-x-[calc(50vw-var(--screen)/2-var(--at)*(var(--screen)+var(--gap)))] gap-(--gap) transition-[translate] duration-1000 ease-[cubic-bezier(0.7,0,0.2,1)] motion-reduce:transition-none"
        >
          {MACS.map(({ name, wallpaper, notch }, index) => (
            <div
              key={name}
              className={cn(
                "relative aspect-16/10 w-(--screen) overflow-hidden rounded-xl transition-opacity duration-1000 sm:rounded-[1.25rem]",
                index !== at && "opacity-35"
              )}
            >
              <Image src={`/bridge/${wallpaper}.webp`} alt="" fill sizes="(min-width: 1216px) 1152px, 100vw" loading="eager" className="object-cover" />
              <div className="absolute inset-x-0 top-0 flex h-[3.6%] items-center gap-[1.4%] bg-[#000]/22 px-[1.4%] text-[clamp(4px,1vw,12px)] text-[#fff]/90">
                <Apple className="size-[1.1em]" />
                <span className="font-semibold">Mains</span>
                <span>File</span>
                <span>Edit</span>
                <span>View</span>
                <span>Window</span>
                <span className="ml-auto">Tue 9:41 AM</span>
              </div>
              {notch && <span className="absolute top-0 left-1/2 h-[3.6%] w-[11%] -translate-x-1/2 rounded-b-[0.4vw] bg-[#000]" />}
            </div>
          ))}
        </div>

        <figure className="absolute top-[54%] left-1/2 w-[calc(var(--screen)*0.86)] -translate-x-1/2 -translate-y-1/2 sm:w-[calc(var(--screen)*0.8)]">
          <figcaption className="sr-only">
            Mains with the same chats on three Macs. A chat that runs on another Mac can be read, and has a button to continue it with remote control.
          </figcaption>
          <div className="overflow-hidden rounded-lg shadow-[0_1.5rem_4rem_rgb(0_0_0/0.45)] sm:rounded-xl">
            <ScaleToFit designWidth={960} designHeight={576}>
              <BridgeWindow mac={MACS[at].name} chat={chat} seconds={reducedMotion ? BRIDGE_RUN_S : seconds} onOpen={setChat} />
            </ScaleToFit>
          </div>
        </figure>
      </div>

      <div role="group" aria-label="Pick a Mac" className="mt-5 flex justify-center gap-1 sm:mt-6 sm:gap-2">
        {MACS.map(({ name, Icon }, index) => (
          <button
            key={name}
            type="button"
            aria-pressed={index === at}
            onClick={() => {
              setTouched(true);
              setAt(index);
            }}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-full px-3 py-2 text-sm transition-colors duration-300 sm:px-4", FOCUS,
              index === at ? "bg-primary-50/8 text-primary-50" : "text-primary-500 hover:text-primary-200"
            )}
          >
            <Icon aria-hidden className="size-4" />
            {name}
          </button>
        ))}
      </div>
    </motion.div>
  );
}
