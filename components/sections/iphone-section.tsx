"use client";

import { motion } from "framer-motion";
import { PhoneVoice } from "@/components/demo/phone-voice";
import {
  Apple,
  Diff,
  Document,
  Edit,
  Library,
  Feed,
  Microphone,
  Shield,
  Chat,
  VoiceWave,
} from "@/components/icons";
import { usePlatformDetection } from "@/hooks/usePlatformDetection";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { FADE_IN_UP } from "@/lib/animations";
import { MAINS_TESTFLIGHT_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

/*
 * The iPhone app, after Raycast's iOS page: a few quiet words, the phone in
 * the middle, and what the app can do passing behind it. The phone itself is
 * in a voice chat.
 */

type Feature = {
  Icon: React.FC<React.SVGProps<SVGSVGElement>>;
  title: string;
  detail: string;
  /** Steps the row in or out from the phone, so the sides don't read as a table. */
  offset: string;
};

const LEFT: readonly Feature[] = [
  { Icon: Edit, title: "Start a chat", detail: "It runs on your computer", offset: "lg:mr-14" },
  { Icon: Shield, title: "Answer approvals", detail: "Right in the conversation", offset: "lg:mr-4" },
  { Icon: Diff, title: "Review changes", detail: "File by file", offset: "lg:mr-0" },
  { Icon: Document, title: "Preview files", detail: "Share them or save a copy", offset: "lg:mr-8" },
];

const RIGHT: readonly Feature[] = [
  { Icon: Microphone, title: "Dictation", detail: "Transcribed on your iPhone", offset: "lg:ml-14" },
  { Icon: Feed, title: "Home cards", detail: "Linear, GitHub, Slack, calendar", offset: "lg:ml-4" },
  { Icon: Chat, title: "Mates", detail: "Message any of them", offset: "lg:ml-0" },
  { Icon: Library, title: "Atlas", detail: "Pages, files, and bookmarks", offset: "lg:ml-8" },
];

export function IPhoneSection() {
  const { isIOS } = usePlatformDetection();

  return (
    <section id="iphone" aria-labelledby="iphone-title" className="scroll-mt-24 overflow-hidden py-20 sm:py-28">
      <motion.div {...FADE_IN_UP} className="mx-auto max-w-md px-4 text-center">
        <p className="flex items-center justify-center gap-1.5 text-sm text-[color-mix(in_srgb,#7ea2f5_80%,var(--color-primary-50))]">
          <VoiceWave aria-hidden className="size-4" />
          Mains for iPhone
        </p>
        <h2 id="iphone-title" className="mt-3 text-3xl leading-[1.1] tracking-tight text-balance text-primary-50 sm:text-4xl">
          The same chats, in your pocket
        </h2>
        <p className="mt-4 text-base leading-relaxed text-pretty text-primary-400">
          Start something, answer a question, or look over a change while you&apos;re away from your desk. Voice mode is
          included, so you can just talk.
        </p>
        {isIOS && (
          <a
            href={MAINS_TESTFLIGHT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-primary-50 px-4.5 text-sm text-primary-950 transition-opacity hover:opacity-90"
          >
            <Apple aria-hidden className="size-3.5" />
            Join the TestFlight beta
          </a>
        )}
      </motion.div>

      <div className="mx-auto mt-14 grid max-w-[84rem] grid-cols-1 items-center gap-x-5 gap-y-3 px-4 sm:grid-cols-2 sm:px-8 lg:mt-16 lg:grid-cols-[1fr_auto_1fr]">
        <Features items={LEFT} side="left" className="order-2 sm:justify-self-end lg:order-1" />
        <motion.div {...FADE_IN_UP} className="order-1 mb-8 justify-self-center sm:col-span-2 lg:order-2 lg:col-span-1 lg:mb-0">
          <PhoneVoice className="w-68 sm:w-75" />
        </motion.div>
        <Features items={RIGHT} side="right" className="order-3" />
      </div>
    </section>
  );
}

function Features({ items, side, className }: { items: readonly Feature[]; side: "left" | "right"; className?: string }) {
  const reducedMotion = usePrefersReducedMotion();
  return (
    <ul className={cn("grid w-full grid-cols-2 gap-3 sm:flex sm:flex-col lg:gap-4", side === "left" && "lg:items-end", className)}>
      {items.map(({ Icon, title, detail, offset }, index) => (
        <motion.li
          key={title}
          // Out from behind the phone.
          initial={reducedMotion ? false : { opacity: 0, x: side === "left" ? 40 : -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, delay: 0.1 + index * 0.07, ease: [0.22, 1, 0.36, 1] }}
          className={cn("flex flex-col gap-3 rounded-2xl bg-primary-50/3 p-4 sm:flex-row sm:items-center sm:gap-3.5 sm:py-2.5 lg:w-60", offset)}
        >
          <Icon aria-hidden className="size-5 shrink-0 text-primary-400" />
          <span className="min-w-0">
            <span className="block text-sm text-primary-200">{title}</span>
            <span className="block text-xs text-primary-400">{detail}</span>
          </span>
        </motion.li>
      ))}
    </ul>
  );
}
