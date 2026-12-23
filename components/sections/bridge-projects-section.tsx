"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FOCUS } from "@/components/feature-card";
import { FADE_IN_UP, FADE_IN_UP_DELAY } from "@/lib/animations";
import { cn } from "@/lib/utils";

/* Bridge's own project list, with nothing else around it. */

const PROJECTS = [
  { name: "website", detail: "3 workspaces, 18 chats", synced: true },
  { name: "research", detail: "1 workspace, 9 chats", synced: true },
  { name: "client-portal", detail: "2 workspaces, 12 chats", synced: false },
  { name: "recipes", detail: "1 workspace, 4 chats", synced: true },
];

export function BridgeProjectsSection() {
  const [synced, setSynced] = useState(() => PROJECTS.map((project) => project.synced));
  const toggle = (index: number) => setSynced((current) => current.map((on, at) => (at === index ? !on : on)));

  return (
    <section aria-labelledby="bridge-projects-title" className="mx-auto grid max-w-[73.5rem] gap-x-16 gap-y-10 px-4 py-20 sm:px-8 sm:py-28 lg:grid-cols-2">
      <motion.div {...FADE_IN_UP} className="max-w-md">
        <h2 id="bridge-projects-title" className="text-3xl leading-[1.1] tracking-tight text-primary-50 sm:text-4xl">
          Some work stays put.
          <span className="block text-primary-500">You choose which.</span>
        </h2>
        <p className="mt-4 text-base leading-relaxed text-pretty text-primary-400">
          Turn a project off, and its new chats and changes stay on this Mac. Agent sign-ins, connections, and tokens never leave it at all.
        </p>
      </motion.div>

      <motion.div {...FADE_IN_UP_DELAY(0.06)} role="group" aria-label="Projects that sync">
        {PROJECTS.map(({ name, detail }, index) => {
          const on = synced[index];
          return (
            <button
              key={name}
              type="button"
              role="switch"
              aria-checked={on}
              aria-label={`Sync ${name}`}
              onClick={() => toggle(index)}
              className={cn("group flex w-full cursor-pointer items-center gap-5 rounded-lg py-3.5 text-left first:pt-0 lg:first:pt-1", FOCUS)}
            >
              <span className="min-w-0 flex-1">
                <span className={cn("block text-2xl tracking-tight transition-colors duration-300 sm:text-3xl", on ? "text-primary-50" : "text-primary-600 group-hover:text-primary-500")}>
                  {name}
                </span>
                <span className="mt-1 block text-sm text-primary-500">{on ? detail : "Stays on this Mac"}</span>
              </span>
              <span className={cn("flex h-6.5 w-11 shrink-0 items-center rounded-full p-0.75 transition-colors duration-200", on ? "bg-[#245ee5]" : "bg-primary-50/12")}>
                <span className={cn("size-5 rounded-full transition-[translate,background-color] duration-300 ease-(--ease-spring-critical) motion-reduce:transition-none", on ? "translate-x-4.5 bg-[#fff]" : "bg-primary-400")} />
              </span>
            </button>
          );
        })}
      </motion.div>
    </section>
  );
}
