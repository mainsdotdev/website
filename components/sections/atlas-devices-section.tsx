"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { BridgeLine, FLIGHT_S, MacPage, PhonePage, SHARED_TODOS, type Flight } from "@/components/demo/shared-page";
import { DownloadPill } from "@/components/download-pill";
import { FOCUS, RAISED } from "@/components/feature-card";
import { FlatCard } from "@/components/flat-card";
import { ArrowRight, DeviceDesktop, DeviceLaptop } from "@/components/icons";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { FADE_IN_UP } from "@/lib/animations";
import { cn } from "@/lib/utils";

/*
 * One page on two Macs and an iPhone. Checking something off on either Mac
 * reaches the other through Bridge; the phone gets it when it reads the page again.
 */

const START = SHARED_TODOS.map((_, index) => index === 0);
/** A little before the light has fully landed. */
const SYNC_MS = FLIGHT_S * 850;
/** From the Macs agreeing to the phone's pull, and how long it takes. */
const PULL_AFTER_MS = 900;
const PULL_MS = 850;

/** What gets checked off while nobody touches it: once each way, then the last one. */
const SCRIPT = [
  { from: "mini", index: 1, ms: 1300 },
  { from: "laptop", index: 2, ms: 4400 },
  { from: "mini", index: 3, ms: 4400 },
] as const;

type Checks = readonly boolean[];
const same = (a: Checks, b: Checks) => a.every((value, index) => value === b[index]);

function useSharedPage(run: boolean) {
  const [mini, setMini] = useState<Checks>(START);
  const [laptop, setLaptop] = useState<Checks>(START);
  const [phone, setPhone] = useState<Checks>(START);
  const [refreshing, setRefreshing] = useState(false);
  const [flights, setFlights] = useState<readonly Flight[]>([]);
  const [played, setPlayed] = useState(0);
  const latest = useRef([...START]);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const reducedMotion = usePrefersReducedMotion();

  function edit(from: Flight["from"], index: number) {
    const value = !(from === "mini" ? mini : laptop)[index];
    latest.current[index] = value;
    const put = (next: boolean) => (now: Checks) => now.map((old, at) => (at === index ? next : old));
    (from === "mini" ? setMini : setLaptop)(put(value));
    if (!reducedMotion) setFlights((now) => [...now, { id: (now[now.length - 1]?.id ?? performance.now()) + 1, from }]);
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      // The last change wins, wherever it was made.
      setMini(put(latest.current[index]));
      setLaptop(put(latest.current[index]));
    }, SYNC_MS);
    timers.current.add(timer);
  }

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const play = useRef(edit);
  useEffect(() => {
    play.current = edit;
  });
  useEffect(() => {
    const next = SCRIPT[played];
    if (!run || reducedMotion || !next) return;
    const timer = setTimeout(() => {
      setPlayed(played + 1);
      play.current(next.from, next.index);
    }, next.ms);
    return () => clearTimeout(timer);
  }, [run, played, reducedMotion]);

  const behind = same(mini, laptop) && !same(mini, phone);
  useEffect(() => {
    if (!behind || refreshing) return;
    const timer = setTimeout(() => setRefreshing(true), PULL_AFTER_MS);
    return () => clearTimeout(timer);
  }, [behind, refreshing]);
  useEffect(() => {
    if (!refreshing) return;
    const timer = setTimeout(() => {
      setPhone(mini);
      setRefreshing(false);
    }, PULL_MS);
    return () => clearTimeout(timer);
  }, [refreshing, mini]);

  return {
    mini,
    laptop,
    phone,
    refreshing,
    flights,
    land: (id: number) => setFlights((now) => now.filter((flight) => flight.id !== id)),
    /** A visitor's own change, which ends the script. */
    toggle: (from: Flight["from"], index: number) => {
      setPlayed(SCRIPT.length);
      edit(from, index);
    },
  };
}

export function AtlasDevicesSection() {
  const { ref, visible } = useInView(0.5, "0px", false);
  const { mini, laptop, phone, refreshing, flights, land, toggle } = useSharedPage(visible);

  return (
    <section aria-labelledby="atlas-devices-title" className="mx-auto max-w-[73.5rem] px-4 pt-20 pb-24 sm:px-8 sm:pt-28 sm:pb-36">
      <motion.h2 {...FADE_IN_UP} id="atlas-devices-title" className="text-3xl leading-[1.1] tracking-tight text-primary-50 sm:text-4xl">
        Take Atlas with you.
        <span className="block text-primary-500">On your other Macs, and your iPhone.</span>
      </motion.h2>

      <motion.div {...FADE_IN_UP} className="mt-10 grid gap-4 sm:mt-12 lg:grid-cols-2 lg:gap-6">
        <DeviceCard
          badge="Beta"
          title="Edit on any Mac."
          body="Bridge keeps your pages in sync, and encrypts them before they leave your computer."
          href="/bridge"
          linkLabel="More about Bridge"
        >
          <div ref={ref} className="absolute inset-x-5 top-5 mx-auto grid max-w-140 grid-cols-[minmax(0,1fr)_2.5rem_minmax(0,1fr)] sm:inset-x-7 sm:top-7 sm:grid-cols-[minmax(0,1fr)_5rem_minmax(0,1fr)]">
            <MacPage device="Mac mini" Icon={DeviceDesktop} done={mini} onToggle={(index) => toggle("mini", index)} className="pt-13" />
            <BridgeLine flights={flights} onLand={land} className="mt-34" />
            <MacPage device="MacBook Air" Icon={DeviceLaptop} done={laptop} onToggle={(index) => toggle("laptop", index)} />
          </div>
        </DeviceCard>
        <DeviceCard
          title="Read on your iPhone."
          body="Your pages, files, and bookmarks are in the iPhone app, too. Editing pages is coming soon."
          href="/#iphone"
          linkLabel="More about Mains for iPhone"
        >
          <PhonePage done={phone} refreshing={refreshing} className="absolute top-7 left-1/2 w-68 -translate-x-1/2 sm:w-74" />
        </DeviceCard>
      </motion.div>

      <div className="mt-14 flex justify-center sm:mt-16">
        <DownloadPill />
      </div>
    </section>
  );
}

function DeviceCard({ badge, title, body, href, linkLabel, children }: {
  badge?: string;
  title: string;
  body: string;
  href: string;
  linkLabel: string;
  children: React.ReactNode;
}) {
  return (
    <FlatCard>
      <div className="relative h-94 overflow-hidden mask-b-from-78% sm:h-104">
        {children}
        {badge && <span className="absolute top-5 left-5 rounded-lg bg-[#7da2f5]/12 px-2 py-1 text-xs text-[#7da2f5] sm:top-7 sm:left-7">{badge}</span>}
      </div>
      <div className="mt-auto flex items-end justify-between gap-6 p-5 pt-4 sm:p-7 sm:pt-4">
        <p className="max-w-100 text-base leading-snug text-pretty text-primary-400 sm:text-lg sm:leading-snug">
          <strong className="font-normal text-primary-50">{title}</strong> {body}
        </p>
        <Link
          href={href}
          aria-label={linkLabel}
          className={cn("grid size-10 shrink-0 place-items-center rounded-full text-primary-300 transition-colors hover:bg-primary-50/12 hover:text-primary-50", RAISED, FOCUS)}
        >
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
    </FlatCard>
  );
}
