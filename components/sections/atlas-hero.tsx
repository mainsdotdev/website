"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import { AtlasPageWindow } from "@/components/demo/atlas-page-window";
import { ATLAS_PAGES, coverSrc, coverThumb, type AtlasPage } from "@/components/demo/atlas-pages";
import { ScaleToFit } from "@/components/demo/scale-to-fit";
import { HeroWindow } from "@/components/sections/hero-section";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { FADE_IN_UP_DELAY } from "@/lib/animations";
import { cn } from "@/lib/utils";

/*
 * Atlas with a page open, and a dock of other covers under it. A picked cover
 * flies up and opens out into its place at the top of the page.
 */

const { garden, kyoto, launch, retries, apartment, hubble } = ATLAS_PAGES;
const PAGES: readonly AtlasPage[] = [kyoto, retries, hubble, garden, launch, apartment];

type Box = { left: number; top: number; width: number; height: number };
type Flight = { page: AtlasPage; from: Box; to: Box; radius: number };

/** The page it opens by itself, once, to show what the dock does. */
const SHOWN = retries;

export function AtlasHero() {
  const [page, setPage] = useState<AtlasPage>(kyoto);
  const [cover, setCover] = useState<AtlasPage>(kyoto);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [pointed, setPointed] = useState<AtlasPage | null>(null);
  const [touched, setTouched] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const thumbs = useRef(new Map<string, HTMLElement>());
  const reducedMotion = usePrefersReducedMotion();
  const { ref: dock, visible: dockVisible } = useInView(1);
  const pointer = useMotionValue(Infinity);

  function open(next: AtlasPage) {
    if (next === page) return;
    const thumb = thumbs.current.get(next.id);
    setPage(next);
    if (reducedMotion || !root.current || !coverRef.current || !thumb) {
      setCover(next);
      return;
    }
    const origin = root.current.getBoundingClientRect();
    const boxOf = (element: Element): Box => {
      const { left, top, width, height } = element.getBoundingClientRect();
      return { left: left - origin.left, top: top - origin.top, width, height };
    };
    const to = boxOf(coverRef.current);
    // One still in the air lands at once.
    if (flight) setCover(flight.page);
    setFlight({ page: next, from: boxOf(thumb), to, radius: (to.width / coverRef.current.offsetWidth) * 16 });
  }

  const showOnce = useRef(open);
  useEffect(() => {
    showOnce.current = open;
  });
  useEffect(() => {
    if (!dockVisible || touched || reducedMotion) return;
    const timer = setTimeout(() => {
      setTouched(true);
      showOnce.current(SHOWN);
    }, 1400);
    return () => clearTimeout(timer);
  }, [dockVisible, touched, reducedMotion]);

  function pick(next: AtlasPage) {
    setTouched(true);
    open(next);
  }

  return (
    <div ref={root} className="relative mt-14 w-full sm:mt-16">
      <figure className="mx-auto w-full max-w-6xl">
        <figcaption className="sr-only">
          Example pages in Atlas: a trip plan, a decision, notes on a telescope, a garden, a launch checklist, and a new home.
        </figcaption>
        <HeroWindow
          appWindow={
            <ScaleToFit designWidth={1152} designHeight={648}>
              <AtlasPageWindow pages={PAGES} page={page} cover={cover} coverRef={coverRef} onOpen={pick} />
            </ScaleToFit>
          }
        />
      </figure>

      {flight && (
        <motion.div
          key={flight.page.id}
          aria-hidden
          initial={{ ...flight.from, borderRadius: "10px 10px 10px 10px" }}
          animate={{ ...flight.to, borderRadius: `${flight.radius}px ${flight.radius}px 0px 0px` }}
          transition={{ duration: 0.65, ease: [0.3, 0.9, 0.25, 1] }}
          onAnimationComplete={() => {
            setCover(flight.page);
            setFlight(null);
          }}
          className="pointer-events-none absolute z-30 overflow-hidden"
        >
          <Image
            src={coverSrc(flight.page.cover)}
            alt=""
            fill
            sizes="(min-width: 1216px) 950px, 80vw"
            loading="eager"
            style={{ objectPosition: `50% ${flight.page.coverY}%` }}
            className="object-cover"
          />
        </motion.div>
      )}

      <motion.div {...FADE_IN_UP_DELAY(0.2)} className="mt-3 sm:mt-4">
        <div
          ref={dock}
          role="group"
          aria-label="Pick a page to open it"
          onPointerMove={(event) => event.pointerType !== "touch" && pointer.set(event.clientX)}
          onPointerLeave={() => {
            pointer.set(Infinity);
            setPointed(null);
          }}
          className="mx-auto flex h-14 w-fit items-end gap-1.5 [--size:2.875rem] sm:h-20 sm:gap-2 sm:[--size:4rem]"
        >
          {PAGES.map((other) => (
            <Thumb
              key={other.id}
              ref={(element) => {
                if (element) thumbs.current.set(other.id, element);
                return () => void thumbs.current.delete(other.id);
              }}
              page={other}
              open={other === page}
              pointer={pointer}
              onPoint={() => setPointed(other)}
              onPick={() => pick(other)}
            />
          ))}
        </div>
        <p aria-hidden className="mt-3 text-center text-sm text-primary-400">{(pointed ?? page).title}</p>
      </motion.div>
    </div>
  );
}

function Thumb({ ref, page, open, pointer, onPoint, onPick }: {
  ref: React.Ref<HTMLButtonElement>;
  page: AtlasPage;
  open: boolean;
  /** The pointer's x over the dock, or Infinity. */
  pointer: MotionValue<number>;
  onPoint: () => void;
  onPick: () => void;
}) {
  const element = useRef<HTMLSpanElement>(null);
  // Nearer covers grow, as in the Dock.
  const near = useTransform(pointer, (x) => {
    if (x === Infinity || !element.current) return 0;
    const { left, width } = element.current.getBoundingClientRect();
    return Math.max(0, 1 - Math.abs(x - left - width / 2) / 150) ** 1.4;
  });
  const grow = useSpring(near, { stiffness: 320, damping: 30, mass: 0.4 });

  return (
    <motion.span
      ref={element}
      style={{ "--grow": grow } as React.ComponentProps<typeof motion.span>["style"]}
      className="block w-[calc(var(--size)*(1+var(--grow)*0.6))] shrink-0 motion-reduce:w-(--size)"
    >
      <button
        ref={ref}
        type="button"
        aria-pressed={open}
        aria-label={page.title}
        onPointerEnter={(event) => event.pointerType !== "touch" && onPoint()}
        onClick={onPick}
        className={cn(
          "relative block aspect-3/2 w-full cursor-pointer overflow-hidden rounded-lg transition-opacity duration-300 sm:rounded-[10px]",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400",
          open ? "opacity-100" : "opacity-45 hover:opacity-100"
        )}
      >
        <Image src={coverThumb(page.cover)} alt="" fill sizes="110px" loading="eager" className="object-cover" />
      </button>
    </motion.span>
  );
}
