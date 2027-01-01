"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { coverSrc } from "@/components/demo/atlas-pages";
import { Shine, SquareSpinner } from "@/components/demo/spinners";
import { FOCUS, RAISED } from "@/components/feature-card";
import { FlatCard } from "@/components/flat-card";
import { Bookmark, Link } from "@/components/icons";
import { useInView } from "@/hooks/useInView";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useSteps } from "@/hooks/useSteps";
import { FADE_IN_UP } from "@/lib/animations";
import { cn } from "@/lib/utils";

/*
 * Saving a link, as the app does it: the address goes in the field and comes
 * out as a card, which fills in once its page has been read. The last three
 * stay on the shelf; the one pushed off goes back to being a plain address.
 */

/** The titles and descriptions are the pages' own. The pictures are public-domain ones. */
const LINKS = {
  neptune: {
    address: "science.nasa.gov/neptune",
    title: "Neptune",
    description: "Neptune is the eighth and most distant planet from the Sun. It’s the fourth largest, and the first planet discovered with math.",
    tags: ["space", "planets"],
    picture: "neptune",
    position: "50% 42%",
  },
  mitsui: {
    address: "artic.edu/artworks/24712",
    title: "The Mitsui Shop in Surugacho in Edo, from the series “Thirty-six Views of Mount Fuji”",
    description: "Katsushika Hokusai, c. 1830/33",
    tags: ["art", "japan", "prints"],
    picture: "kite-rooftops",
    position: "50% 60%",
  },
  kiwi: {
    address: "doc.govt.nz/nature/…/kiwi",
    title: "Kiwi",
    description: "The kiwi is a unique and curious bird: it cannot fly, has loose, hair-like feathers, strong legs and no tail.",
    tags: ["birds", "new zealand"],
    picture: "new-zealand-flora",
    position: "50% 78%",
  },
  review: {
    address: "publicdomainreview.org",
    title: "The Public Domain Review",
    description: "Online journal and not-for-profit project dedicated to the exploration of curious and compelling works.",
    tags: ["art", "reading"],
    picture: "egyptian-frieze",
    position: "50% 50%",
  },
  moon: {
    address: "science.nasa.gov/moon",
    title: "Earth’s Moon",
    description: "The Moon makes Earth more livable, sets the rhythm of ocean tides, and keeps a record of our solar system’s history.",
    tags: ["space", "moon"],
    picture: "lunar-craters",
    position: "50% 60%",
  },
} as const;
type LinkId = keyof typeof LINKS;

type Shelf = {
  /** Newest first. `key` tells two saves of the same link apart. */
  saved: readonly { id: LinkId; key: number; fresh: boolean }[];
  waiting: readonly LinkId[];
  /** The address in the field, about to be saved. */
  pasted: LinkId | null;
  saves: number;
};

const START: Shelf = {
  saved: (["mitsui", "kiwi", "review"] as const).map((id, index) => ({ id, key: -1 - index, fresh: false })),
  waiting: ["neptune", "moon"],
  pasted: null,
  saves: 0,
};

function save(shelf: Shelf): Shelf {
  const { saved, waiting, pasted, saves } = shelf;
  if (!pasted) return shelf;
  const oldest = saved[saved.length - 1].id;
  return {
    saved: [{ id: pasted, key: saves, fresh: true }, ...saved.slice(0, -1)],
    waiting: waiting.map((id) => (id === pasted ? oldest : id)),
    pasted: null,
    saves: saves + 1,
  };
}

/** How long an address sits in the field, and how long the page then takes: its details, then its tags. */
const PASTED_MS = 750;
const READING_MS = [1100, 900] as const;
const MOVE = { type: "spring", stiffness: 210, damping: 27 } as const;

export function AtlasBookmarksSection() {
  const [shelf, setShelf] = useState(START);
  const { saved, waiting, pasted, saves } = shelf;
  const { ref, visible } = useInView(0.5);
  const list = useRef<HTMLUListElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const wide = useMediaQuery("(min-width: 768px)");

  /** One still in the field is saved at once. */
  const paste = (id: LinkId) => setShelf((now) => (now.pasted === id ? now : { ...save(now), pasted: id }));

  // It saves one by itself, unless the visitor got there first.
  const untouched = saves === 0 && !pasted;
  useEffect(() => {
    if (!visible || !untouched || reducedMotion) return;
    const timer = setTimeout(() => paste("neptune"), 900);
    return () => clearTimeout(timer);
  }, [visible, untouched, reducedMotion]);

  useEffect(() => {
    if (!pasted) return;
    const timer = setTimeout(() => setShelf(save), reducedMotion ? 0 : PASTED_MS);
    return () => clearTimeout(timer);
  }, [pasted, reducedMotion]);

  // On a phone the shelf scrolls sideways, and the new one is at its start.
  useEffect(() => {
    if (saves) list.current?.scrollTo({ left: 0, behavior: reducedMotion ? "auto" : "smooth" });
  }, [saves, reducedMotion]);

  return (
    <section aria-labelledby="atlas-bookmarks-title" className="mx-auto max-w-[73.5rem] px-4 py-20 sm:px-8 sm:py-28">
      <motion.div {...FADE_IN_UP} className="mx-auto max-w-lg text-center">
        <h2 id="atlas-bookmarks-title" className="text-3xl leading-[1.1] tracking-tight text-balance text-primary-50 sm:text-4xl">
          Bookmarks that fill themselves in
        </h2>
        <p className="mt-4 text-base leading-relaxed text-balance text-primary-400">
          Paste a link, and Atlas adds its title, description, and picture. A model you choose can add tags, too.
        </p>
      </motion.div>

      <motion.div {...FADE_IN_UP} className="mt-10 sm:mt-12">
        <div ref={ref} className="relative z-10 mx-auto max-w-lg text-sm">
          <div aria-hidden className={cn("flex h-13 items-center gap-3 rounded-2xl pr-2 pl-4.5 [--panel:var(--color-primary-950)]", RAISED)}>
            <Bookmark className="size-4 shrink-0 text-primary-400" />
            {pasted ? <Address id={pasted} className="text-primary-50" /> : <span className="text-primary-500">https://…</span>}
            <span
              className={cn(
                "ml-auto rounded-xl px-3 py-2 text-xs",
                pasted ? "bg-primary-50 text-primary-950 transition-colors duration-300" : "text-primary-500"
              )}
            >
              {pasted ? "Save" : "⌘ ⇧ B"}
            </span>
          </div>
          <div role="group" aria-label="Links to save" className="mt-3 flex flex-wrap justify-center gap-x-1">
            {waiting.map((id, index) => (
              <button
                // By place, so the keyboard stays where it was when the link changes.
                key={index}
                type="button"
                aria-label={`Save ${LINKS[id].address}`}
                onClick={() => paste(id)}
                className={cn("flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-primary-400 transition-colors hover:text-primary-100", FOCUS)}
              >
                <Link aria-hidden className={cn("size-3.5 shrink-0 transition-opacity", id === pasted && "opacity-0")} />
                {id === pasted ? <span className="invisible">{LINKS[id].address}</span> : <Address id={id} />}
              </button>
            ))}
          </div>
        </div>
        <p aria-live="polite" className="sr-only">
          {saves > 0 && `Saved ${LINKS[saved[0].id].title} to Atlas.`}
        </p>

        <motion.ul
          ref={list}
          layoutScroll
          aria-label="Saved links"
          className="noscrollbar relative -mx-4 mt-8 flex gap-4 overflow-x-auto px-4 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 lg:gap-6"
        >
          <AnimatePresence initial={false} mode="popLayout">
            {saved.map(({ id, key, fresh }, index) => (
              <motion.li
                key={key}
                layout={!reducedMotion}
                // Out of the field above the middle card, into the first place.
                initial={reducedMotion ? false : wide ? { opacity: 0, x: "104%", y: -150, scale: 0.45 } : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                exit={reducedMotion ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.94, transition: { duration: 0.25 } }}
                transition={{ ...MOVE, opacity: { duration: 0.12 } }}
                style={{ zIndex: saved.length - index }}
                className="relative w-[82%] shrink-0 sm:w-[46%] md:w-auto"
              >
                <BookmarkCard id={id} fresh={fresh} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </motion.div>
    </section>
  );
}

/** A link's address, which moves from its button into the field. */
function Address({ id, className }: { id: LinkId; className?: string }) {
  const reducedMotion = usePrefersReducedMotion();
  return (
    <motion.span layoutId={reducedMotion ? undefined : `atlas-link-${id}`} transition={MOVE} className={cn("truncate", className)}>
      {LINKS[id].address}
    </motion.span>
  );
}

/** Named after its site until the page has been read. */
function BookmarkCard({ id, fresh }: { id: LinkId; fresh: boolean }) {
  const { address, title, description, tags, picture, position } = LINKS[id];
  const site = address.split("/")[0];
  const step = useSteps(READING_MS, fresh);
  const read = !fresh || step > 0;
  const tagged = !fresh || step > 1;

  return (
    <FlatCard>
      <div className="relative grid aspect-2/1 place-items-center bg-primary-50/4 text-primary-400">
        {!read && <SquareSpinner className="size-4" />}
        <motion.div
          initial={false}
          animate={read ? { opacity: 1, filter: "blur(0px)" } : { opacity: 0, filter: "blur(12px)" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="absolute inset-0 overflow-hidden"
        >
          <Image
            src={coverSrc(picture)}
            alt=""
            fill
            sizes="(min-width: 768px) 360px, 82vw"
            style={{ objectPosition: position }}
            className="object-cover"
          />
        </motion.div>
      </div>
      <div className="flex h-46 flex-col p-5 md:h-51 lg:h-46">
        <motion.div key={String(read)} initial={fresh ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
          <h3 className="line-clamp-2 text-base leading-snug text-primary-50">{read ? title : site}</h3>
          {read ? (
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-primary-400">{description}</p>
          ) : (
            <Shine className="mt-1.5 text-sm">Fetching details…</Shine>
          )}
        </motion.div>
        {tagged && (
          <p className="mt-2 flex gap-3 text-sm text-[#7da2f5]">
            {tags.map((tag, index) => (
              <motion.span
                key={tag}
                initial={fresh ? { opacity: 0, y: 6 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.09 }}
              >
                #{tag}
              </motion.span>
            ))}
          </p>
        )}
        <p className="mt-auto truncate text-xs text-primary-500">{site}</p>
      </div>
    </FlatCard>
  );
}
