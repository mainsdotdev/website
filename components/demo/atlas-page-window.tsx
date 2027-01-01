"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { AtlasSidebar, Composer, COVER_HEIGHT, ROW } from "@/components/demo/atlas-demo";
import { coverSrc, PageBody, type AtlasPage } from "@/components/demo/atlas-pages";
import { WindowTitle } from "@/components/demo/dev-window-chrome";
import { WindowFrame } from "@/components/demo/work-window";
import { Close, Ellipsis, Star } from "@/components/icons";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";

/** Atlas with one of `pages` open; Recents in the sidebar opens the others. */
export function AtlasPageWindow({ pages, page, cover = page, coverRef, onOpen }: {
  pages: readonly AtlasPage[];
  page: AtlasPage;
  /** Whose cover shows, when that changes later than the page. */
  cover?: AtlasPage;
  coverRef?: React.Ref<HTMLDivElement>;
  onOpen: (page: AtlasPage) => void;
}) {
  const reducedMotion = usePrefersReducedMotion();
  return (
    <WindowFrame
      title={
        <WindowTitle icon={<page.Icon className="size-3 shrink-0 text-primary-200" />}>{page.title}</WindowTitle>
      }
      actions={
        <span className="flex items-center gap-2.5 text-primary-300">
          <Star className="size-3.5" />
          <Ellipsis className="size-3.5" />
          <Close className="size-3" />
        </span>
      }
      activeLabel="Atlas"
      sidebar={
        <AtlasSidebar>
          {pages.map((recent) => (
            <button
              key={recent.id}
              type="button"
              // The covers under the window do the same, at a size to tap.
              tabIndex={-1}
              onClick={() => onOpen(recent)}
              className={cn(ROW, "cursor-pointer text-left", recent === page ? "bg-primary-50/5 glass-outline" : "hover:bg-primary-50/5")}
            >
              <recent.Icon className={cn("size-3 shrink-0", recent.tint)} />
              <span className="truncate">{recent.title}</span>
            </button>
          ))}
        </AtlasSidebar>
      }
    >
      {/* Every cover is here from the start, so opening a page never waits for one. */}
      <div ref={coverRef} style={{ height: COVER_HEIGHT }} className="relative shrink-0 overflow-hidden">
        {pages.map((other) => (
          <Image
            key={other.id}
            src={coverSrc(other.cover)}
            alt=""
            fill
            sizes="(min-width: 1216px) 950px, 80vw"
            loading="eager"
            style={{ objectPosition: `50% ${other.coverY}%` }}
            className={cn("object-cover", other !== cover && "opacity-0")}
          />
        ))}
      </div>
      <div className="min-h-0 flex-1 px-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={page.id}
            initial={reducedMotion ? false : { opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: reducedMotion ? 0 : 0.1 } }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-122.5"
          >
            {/* It overlaps the cover, so it waits for that to be there. */}
            <span
              className={cn(
                "relative -mt-5.75 mb-3.5 flex size-12.75 items-center justify-center rounded-[15px] bg-primary-950 transition-[opacity,scale] duration-300 ease-out motion-reduce:transition-none",
                cover !== page && "scale-70 opacity-0"
              )}
            >
              <page.Icon className={cn("size-9", page.tint)} />
            </span>
            <p className="mb-4 text-[26px] leading-tight font-semibold tracking-tight text-primary-50">{page.title}</p>
            <PageBody lines={page.lines} className="text-[10px]" />
          </motion.div>
        </AnimatePresence>
      </div>
      <div aria-hidden className="absolute right-2.5 bottom-2.5 w-86 rounded-[18px] bg-primary-900 glass-outline">
        <Composer typed={0} running={false} />
      </div>
    </WindowFrame>
  );
}
