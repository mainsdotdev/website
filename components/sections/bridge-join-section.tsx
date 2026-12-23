"use client";

import { motion } from "framer-motion";
import { DownloadPill } from "@/components/download-pill";
import { FADE_IN_UP, FADE_IN_UP_DELAY } from "@/lib/animations";

const STEPS = [
  {
    title: "Get the latest Mains",
    description: "Bridge comes with the app, so there’s nothing else to install.",
  },
  {
    title: "Choose Bridge in the sidebar",
    description: "Click Sign in, name this Mac, and choose whether your existing chats and pages come along.",
  },
  {
    title: "Sign in with GitHub or email",
    description: "That’s your request. We let people in in small groups, and syncing starts once you’re approved.",
  },
];

export function BridgeJoinSection() {
  return (
    <section id="join" aria-labelledby="bridge-join-title" className="mx-auto max-w-[73.5rem] scroll-mt-16 px-4 py-20 sm:px-8 sm:py-28">
      <motion.div {...FADE_IN_UP} className="max-w-xl">
        <h2 id="bridge-join-title" className="text-3xl leading-[1.1] tracking-tight text-primary-50 sm:text-4xl">
          Join the beta.
          <span className="block text-primary-500">There’s no form to fill in.</span>
        </h2>
      </motion.div>

      <ol className="mt-10 grid gap-x-6 gap-y-8 sm:mt-12 md:grid-cols-3">
        {STEPS.map(({ title, description }, index) => (
          <motion.li key={title} {...FADE_IN_UP_DELAY(index * 0.06)} className="max-w-80">
            <span aria-hidden className="text-base text-primary-600 tabular-nums">{index + 1}</span>
            <h3 className="mt-2 text-base text-primary-50 sm:text-lg">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-pretty text-primary-400 sm:text-base sm:leading-snug">{description}</p>
          </motion.li>
        ))}
      </ol>

      <motion.div {...FADE_IN_UP} className="mt-10 flex sm:mt-12">
        <DownloadPill />
      </motion.div>
    </section>
  );
}
