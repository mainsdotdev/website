"use client";

import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { motion } from "framer-motion";
import {
  ASSIGNMENTS,
  CHECKOUT_REVIEW_SKILL,
  MATE_GROUPS,
  REVIEW_STEPS,
  ROUTINES,
  type Mate,
} from "@/components/demo/mates-demo-data";
import { SquareSpinner } from "@/components/demo/spinners";
import { Surface } from "@/components/surface";
import { ArrowRight, Clock, Document, Sparkles, Task } from "@/components/icons";
import { useTakingTurns } from "@/hooks/useTakingTurns";
import { FADE_IN_UP, FADE_IN_UP_DELAY } from "@/lib/animations";
import { cn } from "@/lib/utils";

/*
 * The new home page's Mates section, after Raycast's "Meet your new virtual
 * assistant": the team as a row of cards, one open at a time, then three
 * smaller blocks for what you do with them. The hero tour already shows the
 * Mates window, so this shows the people rather than the app.
 */

const MATES = MATE_GROUPS.flatMap<Mate>(({ mates }) => mates);
const TURN_MS = 4200;

export function MatesRosterSection() {
  const { active, playing, groupProps, itemProps } = useTakingTurns(MATES.length, TURN_MS, 0.4);

  return (
    <section aria-labelledby="mates-roster-title" className="mx-auto max-w-[84rem] px-4 py-24 sm:px-8 sm:py-32">
      <motion.h2
        {...FADE_IN_UP}
        id="mates-roster-title"
        className="text-center text-4xl leading-[1.05] tracking-tight text-balance sm:text-6xl"
      >
        <span className="text-primary-50">Meet your Mates.</span>
        <br />
        <span className="text-primary-400">Teammates that learn and remember.</span>
      </motion.h2>

      <motion.div
        {...FADE_IN_UP_DELAY(0.15)}
        className="mt-14 sm:mt-20"
      >
        <div {...groupProps} className="flex flex-col gap-2 md:h-104 md:flex-row md:gap-3">
          {MATES.map((mate, index) => (
            <RosterCard
              key={mate.name}
              mate={mate}
              open={index === active}
              playing={playing}
              {...itemProps(index)}
            />
          ))}
        </div>
      </motion.div>

      <div className="mt-16 grid grid-cols-1 gap-4 sm:mt-24 md:grid-cols-3">
        <Block
          Icon={Task}
          title="Assign the work"
          body="Hand a Mate a task, @mention one in a chat, or start a voice chat. Mates on a team pass the work along."
        >
          <ul className="divide-y divide-primary-50/6">
            {ASSIGNMENTS.map(({ mate, title }) => (
              <li key={mate.name} className="flex items-center gap-2.5 py-2.5 first:pt-0 last:pb-0">
                <Image src={mate.avatar} width={28} height={28} alt="" unoptimized className="size-7 shrink-0 object-contain" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] text-primary-100">{title}</span>
                  <span className="block text-[11px] text-primary-400">{mate.name}</span>
                </span>
                <span className="shrink-0 rounded-full bg-primary-50/6 px-2 py-0.5 text-[10px] text-primary-300">
                  {mate.status}
                </span>
              </li>
            ))}
          </ul>
        </Block>

        <Block
          Icon={Clock}
          title="Put it on a routine"
          body="Schedule the work that comes back every week, run it on demand, and open the last run to follow up."
        >
          <ul className="divide-y divide-primary-50/6">
            {ROUTINES.map(({ title, trigger, mode, state }) => (
              <li key={title} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <span className="min-w-0">
                  <span className="block truncate text-[13px] text-primary-100">{title}</span>
                  <span className="block truncate text-[11px] text-primary-400">
                    {trigger} · {mode}
                  </span>
                </span>
                <span className="shrink-0 text-[11px] text-primary-400">{state}</span>
              </li>
            ))}
          </ul>
        </Block>

        <Block
          Icon={Sparkles}
          title="Teach it once"
          body="Save a workflow as a skill and keep decisions in private or team memory. Every new assignment starts with them."
        >
          <div className="flex items-start gap-2.5">
            <Document aria-hidden className="mt-0.5 size-4 shrink-0 text-primary-300" />
            <span className="min-w-0">
              <span className="block text-[13px] text-primary-100">{CHECKOUT_REVIEW_SKILL}</span>
              <span className="block text-[11px] text-primary-400">SKILL.md · Assigned to Scout</span>
            </span>
          </div>
          <ol className="mt-3 list-decimal space-y-1 bg-linear-to-r from-primary-50/10 to-transparent bg-size-[100%_1px] bg-no-repeat pt-3 pl-5 text-[12px] leading-relaxed text-primary-300 marker:text-primary-500">
            {REVIEW_STEPS.map((step) => (
              <li key={step} className="pl-0.5">
                {step}
              </li>
            ))}
          </ol>
        </Block>
      </div>

      <div className="mt-14 flex justify-center">
        <Link
          href="/mates"
          className="group inline-flex items-center gap-1.5 text-sm text-primary-300 transition-colors hover:text-primary-50"
        >
          Learn more about Mates
          <ArrowRight aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
}

/**
 * One Mate. Closed, it's the avatar and name (a row on phones, a narrow
 * column from `md`). Open, it grows to show the role, what the Mate is
 * working on, its skills, and its routine, with a timeline along the bottom
 * while the cards take turns.
 */
function RosterCard({
  mate,
  open,
  playing,
  ...props
}: {
  mate: Mate;
  open: boolean;
  playing: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { assignments, routines } = mate;
  const working = assignments.status === "In progress";

  return (
    <button
      type="button"
      aria-pressed={open}
      style={{ "--accent": mate.accent, "--ink": mate.ink } as CSSProperties}
      className={cn(
        "relative min-w-0 cursor-default overflow-hidden rounded-[1.75rem] text-left shadow-[inset_0_1px_0_rgb(255_255_255/0.08),inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_12%,transparent)] transition-[flex-grow,background-color,box-shadow] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 motion-reduce:transition-none",
        open
          ? "bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] shadow-[inset_0_1px_0_rgb(255_255_255/0.12),inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_22%,transparent),0_30px_80px_-40px_var(--accent)] md:grow-[5]"
          : "h-16 bg-[color-mix(in_srgb,var(--accent)_4%,transparent)] hover:bg-[color-mix(in_srgb,var(--accent)_8%,transparent)] md:h-auto md:grow"
      )}
      {...props}
    >
      {/* The accent's glow behind the avatar. */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute -top-1/3 left-1/2 size-[130%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--accent)_30%,transparent),transparent)] transition-opacity duration-700",
          open ? "opacity-100" : "opacity-40"
        )}
      />

      {/* Closed */}
      <span
        aria-hidden={open}
        className={cn(
          "absolute inset-0 flex items-center gap-3 px-4 transition-opacity duration-300 md:flex-col md:justify-center md:gap-5 md:px-2",
          open ? "pointer-events-none opacity-0" : "opacity-100 delay-200"
        )}
      >
        <Image src={mate.avatar} width={96} height={96} alt="" unoptimized className="size-10 shrink-0 object-contain md:size-20" />
        <span className="min-w-0 md:text-center">
          <span className="block text-sm text-primary-100">{mate.name}</span>
          <span className="block truncate text-xs text-primary-400 md:hidden">{mate.role}</span>
        </span>
      </span>

      {/* Open */}
      <span
        aria-hidden={!open}
        className={cn(
          "relative grid gap-6 p-5 transition-opacity duration-300 sm:p-7 md:absolute md:inset-y-0 md:left-0 md:w-[38rem] md:grid-cols-[12rem_minmax(0,1fr)] md:items-center md:gap-8 md:p-9",
          open ? "opacity-100 delay-300" : "hidden opacity-0 md:grid"
        )}
      >
        <Image src={mate.avatar} width={288} height={288} alt="" unoptimized className="size-28 object-contain drop-shadow-[0_20px_40px_rgb(0_0_0/0.45)] md:size-48" />
        <span className="block min-w-0">
          <span className="block text-3xl tracking-tight text-primary-50">{mate.name}</span>
          <span className="mt-1 block text-sm text-(--ink)">
            {mate.role} · {mate.team}
          </span>

          <span className="mt-6 block rounded-2xl bg-primary-950/40 p-3.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]">
            <span className="flex items-center gap-2 text-[11px] text-primary-400">
              {working ? (
                <span className="text-(--ink)">
                  <SquareSpinner className="size-2.5" />
                </span>
              ) : (
                <Task aria-hidden className="size-3" />
              )}
              Assignment · {assignments.status}
            </span>
            <span className="mt-1.5 block text-sm text-primary-100">{assignments.title}</span>
            <span className="mt-0.5 block text-xs text-primary-400">{assignments.subtitle}</span>
          </span>

          <span className="mt-4 flex flex-wrap gap-1.5">
            {mate.skills.map((skill) => (
              <span key={skill} className="inline-flex items-center gap-1 rounded-full bg-primary-50/6 px-2.5 py-1 text-[11px] text-primary-200">
                <Sparkles aria-hidden className="size-3 text-(--ink)" />
                {skill}
              </span>
            ))}
          </span>

          <span className="mt-4 flex items-center gap-2 text-xs text-primary-400">
            <Clock aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate">
              {routines.title} · {routines.subtitle}
            </span>
          </span>
        </span>
      </span>

      {/* The timeline, filling while this card has the turn. */}
      {open && playing && (
        <motion.span
          aria-hidden
          className="absolute inset-x-6 bottom-0 h-px origin-left bg-(--accent) shadow-[0_0_12px_1px_var(--accent)]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: TURN_MS / 1000, ease: "linear" }}
        />
      )}
    </button>
  );
}

function Block({
  Icon,
  title,
  body,
  children,
}: {
  Icon: React.FC<React.SVGProps<SVGSVGElement>>;
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <Surface as="article" className="flex flex-col rounded-[1.75rem] p-6 sm:p-7">
      <h3 className="flex items-center gap-2 text-lg text-primary-50">
        <Icon aria-hidden className="size-4.5 text-primary-400" />
        {title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-primary-400">{body}</p>
      <div className="mt-6 flex-1">{children}</div>
    </Surface>
  );
}
