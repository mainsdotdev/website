"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ATLAS_PAGES, coverThumb, PageBody } from "@/components/demo/atlas-pages";
import { Shine, SquareSpinner } from "@/components/demo/spinners";
import { FeatureCard, FeatureScreen, FIELD, FOCUS, RAISED } from "@/components/feature-card";
import { ArrowUp, Bookmark, Chat, Globe, Picture } from "@/components/icons";
import { useInView } from "@/hooks/useInView";
import { useSteps } from "@/hooks/useSteps";
import { useTyping } from "@/hooks/useTyping";
import { FADE_IN_UP, FADE_IN_UP_DELAY } from "@/lib/animations";
import { cn } from "@/lib/utils";

/*
 * What an agent does in Atlas, shown with the app's own screens: it edits a
 * page, keeps an answer, and makes a picture.
 */

export function AtlasMakeSection() {
  return (
    <section aria-labelledby="atlas-make-title" className="mx-auto max-w-[73.5rem] px-4 py-20 sm:px-8 sm:py-28">
      <motion.div {...FADE_IN_UP} className="max-w-xl">
        <h2 id="atlas-make-title" className="text-3xl leading-[1.1] tracking-tight text-primary-50 sm:text-4xl">
          Make it with an agent.
          <span className="block text-primary-500">Keep it after the chat.</span>
        </h2>
        <p className="mt-4 text-base leading-relaxed text-pretty text-primary-400">
          Claude and Codex can read and write your pages, so good answers don’t get lost in old conversations.
        </p>
      </motion.div>

      <div className="mt-10 grid gap-4 sm:mt-12 lg:grid-cols-5 lg:gap-6">
        <motion.div {...FADE_IN_UP} className="flex lg:col-span-3">
          <FeatureCard
            Icon={Chat}
            title="Edit by asking"
            body="Every page has its own chat. Ask there, and the page changes."
            className="h-128 md:h-104"
          >
            <FeatureScreen aria-hidden className="mask-b-from-75%">
              <EditScreen />
            </FeatureScreen>
          </FeatureCard>
        </motion.div>
        <motion.div {...FADE_IN_UP_DELAY(0.06)} className="flex lg:col-span-2">
          <FeatureCard
            Icon={Bookmark}
            title="Save from any chat"
            body="Tell an agent to keep something, and it becomes a page."
            className="h-96 lg:h-104"
          >
            <FeatureScreen aria-hidden className="mask-b-from-80%">
              <SaveScreen />
            </FeatureScreen>
          </FeatureCard>
        </motion.div>
        <motion.div {...FADE_IN_UP} className="flex lg:col-span-5">
          <FeatureCard
            Icon={Picture}
            title="Make a picture"
            body="Describe an image to Codex, and it lands in Atlas."
            className="h-134 md:h-104"
            bodyClassName="md:max-w-60"
          >
            <ImageScreen />
          </FeatureCard>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Editing a page from its chat ────────────────────────────────────────────

const { kyoto, retries } = ATLAS_PAGES;
const REQUEST = "It might rain on day three. Add something indoors.";
const ADDED = ["## If it rains on day three", "- Kyoto National Museum", "- Sanjusangen-do, right across the street"];
/** After the request is sent: the agent works, then the page changes. */
const EDIT_MS = [600, 1700] as const;

function EditScreen() {
  // The card cuts most of this off on a phone, so it is never much more in view.
  const { ref, visible } = useInView(0.35);
  const typed = useTyping(REQUEST.length, visible, 32);
  const step = useSteps(EDIT_MS, typed === REQUEST.length);
  const sent = step > 0;
  const done = step > 1;

  return (
    <div ref={ref} className="grid gap-4 md:grid-cols-[minmax(0,1fr)_17rem] md:gap-6">
      <div className="order-last md:order-first">
        <p className="mb-3 flex items-center gap-2.5 text-lg tracking-tight text-primary-50">
          <kyoto.Icon className={cn("size-5", kyoto.tint)} />
          {kyoto.title}
        </p>
        <AnimatePresence initial={false}>
          {done && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              transition={{ height: { type: "spring", stiffness: 210, damping: 28 }, opacity: { duration: 0.4, delay: 0.15 } }}
              className="overflow-hidden"
            >
              <div className="pb-3">
                <div className="relative rounded-xl px-3.5 pt-3 pb-2">
                  {/* What just changed, for a moment. */}
                  <motion.span
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 0.35 }}
                    transition={{ duration: 1.6, delay: 1.2 }}
                    className="absolute inset-0 rounded-[inherit] bg-[#245ee5]/22"
                  />
                  <PageBody lines={ADDED} className="relative text-xs" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <PageBody lines={kyoto.lines.slice(1)} className="text-xs" />
      </div>

      <div className={cn("flex h-41 flex-col gap-3 rounded-2xl p-3 md:h-59", RAISED)}>
        <div className="min-h-0 flex-1 space-y-3">
          {sent && (
            <>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="ml-auto w-fit max-w-[88%] rounded-2xl bg-primary-50/10 px-3 py-2 leading-snug"
              >
                {REQUEST}
              </motion.p>
              <ToolLine done={done} running="Updating Atlas page" result="Updated Atlas page" detail="v4 → v5" />
              {done && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="hidden leading-snug text-primary-200 md:block">
                  I added two places that are across the street from each other.
                </motion.p>
              )}
            </>
          )}
        </div>
        <div className={cn(FIELD, "flex items-end gap-2 rounded-2xl py-1.5 pr-1.5 pl-3")}>
          <p className={cn("min-w-0 flex-1 py-1 leading-snug", (sent || !typed) && "text-primary-500")}>
            {sent || !typed ? "Work with this page…" : REQUEST.slice(0, typed)}
          </p>
          <span className={cn("grid size-7 shrink-0 place-items-center rounded-full transition-colors", typed && !sent ? "bg-primary-50 text-primary-950" : "bg-primary-50/10 text-primary-400")}>
            <ArrowUp className="size-3.5" />
          </span>
        </div>
      </div>
    </div>
  );
}

function ToolLine({ done, running, result, detail }: { done: boolean; running: string; result: string; detail: string }) {
  return (
    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="flex items-center gap-2 text-xs">
      <span className="grid size-4 shrink-0 place-items-center text-primary-400">
        {done ? <Globe className="size-3.5" /> : <SquareSpinner className="size-3" />}
      </span>
      {done ? result : running}
      {done && <span className="truncate text-primary-500">{detail}</span>}
    </motion.p>
  );
}

// ─── Keeping an answer ───────────────────────────────────────────────────────

const SAVE_MS = [700, 1000, 1500] as const;

function SaveScreen() {
  const { ref, visible } = useInView(0.6);
  const step = useSteps(SAVE_MS, visible);
  return (
    <div ref={ref} className="flex h-full flex-col gap-3">
      {step > 0 && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn("ml-auto w-fit rounded-2xl px-3.5 py-2", RAISED)}
        >
          Keep that comparison in Atlas.
        </motion.p>
      )}
      {step > 1 && <ToolLine done={step > 2} running="Creating Atlas page" result="Created Atlas page" detail={retries.title} />}
      {step > 2 && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 240, damping: 24 }}
          className={cn("overflow-hidden rounded-2xl", RAISED)}
        >
          <div className="relative h-24">
            <Image src={coverThumb(retries.cover)} alt="" fill sizes="400px" className="object-cover object-[50%_70%]" />
          </div>
          <div className="px-4 pt-3 pb-4">
            <p className="flex items-center gap-2.5 text-sm text-primary-50">
              <retries.Icon className={cn("size-4", retries.tint)} />
              {retries.title}
            </p>
            <PageBody lines={retries.lines.slice(0, 1)} className="mt-1.5 text-xs text-primary-400" />
          </div>
        </motion.div>
      )}
    </div>
  );
}

// ─── Making a picture ────────────────────────────────────────────────────────

const PICTURES = [
  { name: "Stamp", prompt: "A vintage national park stamp of Mount Fuji in spring", src: "/atlas/images/fuji-stamp.webp", className: "object-contain p-6 sm:p-7", background: "#a9c9d8" },
  { name: "Mosaic", prompt: "Earth and the night sky as a glass mosaic", src: "/atlas/images/earth-mosaic.webp", className: "object-cover object-[38%_50%]", background: "#0b1a33" },
  { name: "Synth", prompt: "A pocket synthesizer, photographed on white", src: "/atlas/images/field-synth.webp", className: "object-contain p-3", background: "#fff" },
] as const;
const MAKING_MS = [1700] as const;

function ImageScreen() {
  const [picked, setPicked] = useState(0);
  const { ref, visible } = useInView(0.6);
  const { name, prompt } = PICTURES[picked];

  return (
    <div ref={ref} className="absolute inset-x-5 top-5 bottom-30 grid grid-rows-[minmax(0,1fr)_auto] gap-3 text-[13px] text-primary-100 sm:inset-x-7 sm:top-7 md:bottom-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:grid-rows-1 md:gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div className="relative overflow-hidden rounded-2xl bg-primary-950 md:order-last">
        <Picturing key={name} picture={PICTURES[picked]} run={visible} />
      </div>
      <div>
        <div className={cn("rounded-2xl p-3.5", RAISED)}>
          <p className="flex items-center gap-1.5 text-xs text-[#7da2f5]">
            <Picture aria-hidden className="size-3.5" /> Image Gen
          </p>
          <motion.p key={name} aria-live="polite" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 min-h-[2.75em] leading-snug text-pretty xl:min-h-0">
            {prompt}
          </motion.p>
        </div>
        <div role="group" aria-label="Pick an image to make" className="mt-3 flex gap-1.5">
          {PICTURES.map((picture, index) => (
            <button
              key={picture.name}
              type="button"
              aria-pressed={index === picked}
              onClick={() => setPicked(index)}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1.5 transition-colors", FOCUS,
                index === picked ? "bg-primary-50/12" : "text-primary-400 hover:text-primary-100"
              )}
            >
              {picture.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The app's dot field while the picture is made, then the picture. */
function Picturing({ picture, run }: { picture: (typeof PICTURES)[number]; run: boolean }) {
  const ready = useSteps(MAKING_MS, run) > 0;
  return (
    <>
      <div className="absolute inset-0 bg-[radial-gradient(circle,rgb(255_255_255/0.2)_1px,transparent_1.5px)] bg-size-[12px_12px]">
        {!ready && <Shine className="absolute bottom-4 left-4 text-xs">Creating image</Shine>}
      </div>
      <motion.div
        initial={false}
        animate={ready ? { opacity: 1, filter: "blur(0px)" } : { opacity: 0, filter: "blur(16px)" }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        style={{ background: picture.background }}
        className="absolute inset-0"
      >
        <Image src={picture.src} alt={ready ? picture.prompt : ""} fill sizes="(min-width: 1024px) 700px, 90vw" className={picture.className} />
      </motion.div>
    </>
  );
}
