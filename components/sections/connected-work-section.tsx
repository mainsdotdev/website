"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BridgeDiagram, PulseDiagram, TasksDiagram } from "@/components/feature-diagrams";
import { FlatCard } from "@/components/flat-card";
import { ArrowRight, Bridge, Clock, Task } from "@/components/icons";
import { useInView } from "@/hooks/useInView";
import { FADE_IN_UP_DELAY } from "@/lib/animations";
import { MAINS_DOCS_URL } from "@/lib/constants";

/*
 * Bridge, Pulse, and Tasks, after Raycast's three-up: a diagram of what each
 * one does, a sentence, and its name. The cards are plain and dark; the color
 * is all in the drawings. Below `lg` the cards sit in a row that
 * scrolls sideways, so the diagrams keep their proportions.
 */

type Feature = {
  name: string;
  Icon: React.FC<React.SVGProps<SVGSVGElement>>;
  accent: string;
  lead: string;
  body: React.ReactNode;
  href?: string;
  render: (playing: boolean) => React.ReactNode;
};

const FEATURES: readonly Feature[] = [
  {
    name: "Bridge",
    Icon: Bridge,
    accent: "#f0935a",
    lead: "Stay in step.",
    body: (
      <>
        Bridge keeps chats and Atlas pages in sync across your computers,{" "}
        <span className="whitespace-nowrap">end-to-end</span> encrypted.
      </>
    ),
    href: "/bridge",
    render: (playing) => <BridgeDiagram playing={playing} />,
  },
  {
    name: "Pulse",
    Icon: Clock,
    accent: "#56c596",
    lead: "Let it run.",
    body: "Pulse starts an agent on a schedule, or the moment a webhook comes in.",
    href: `${MAINS_DOCS_URL}/pulse`,
    render: () => <PulseDiagram />,
  },
  {
    name: "Tasks",
    Icon: Task,
    accent: "#9388ff",
    lead: "See what’s open.",
    body: "Tasks puts issues from GitHub, Linear, Jira, and more in one list.",
    render: (playing) => <TasksDiagram playing={playing} />,
  },
];

export function ConnectedWorkSection() {
  const { ref, visible } = useInView(0.2, "0px", false);

  return (
    <section aria-labelledby="connected-work-title" className="py-16 sm:py-24">
      <h2 id="connected-work-title" className="sr-only">
        Bridge, Pulse, and Tasks
      </h2>
      <div ref={ref} data-playing={visible} className="noscrollbar snap-x snap-mandatory scroll-pl-4 overflow-x-auto sm:scroll-pl-8">
        <ul className="mx-auto flex w-max gap-5 px-4 sm:px-8 lg:grid lg:w-auto lg:max-w-[73.5rem] lg:grid-cols-3 lg:gap-7">
          {FEATURES.map((feature, index) => (
            <motion.li key={feature.name} {...FADE_IN_UP_DELAY(index * 0.06)} className="flex w-72 snap-start sm:w-76 lg:w-auto">
              <FeatureCard feature={feature} playing={visible} />
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function FeatureCard({ feature, playing }: { feature: Feature; playing: boolean }) {
  const { name, Icon, accent, lead, body, href, render } = feature;
  const external = href?.startsWith("https://");
  const chip = "mt-5 flex w-fit items-center gap-2 rounded-lg bg-primary-50/6 px-2.5 py-1.5 text-[0.8125rem] text-primary-100";
  const label = (
    <>
      <Icon aria-hidden className="size-4 text-(--accent)" />
      {name}
    </>
  );

  return (
    <FlatCard
      // Mixed with the text color, so the lines darken on the light theme.
      style={{ "--accent": `color-mix(in oklab, ${accent} 86%, var(--color-primary-50))` } as React.CSSProperties}
    >
      {render(playing)}
      <div className="flex flex-1 flex-col p-6 pt-5">
        <p className="text-base leading-snug text-pretty text-primary-400 lg:text-lg lg:leading-snug">
          <span className="text-primary-50">{lead}</span> {body}
        </p>
        <div className="mt-auto">
          {href ? (
            <Link
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              aria-label={`More about ${name}`}
              className={`group ${chip} transition-colors hover:bg-primary-50/10`}
            >
              {label}
              <ArrowRight aria-hidden className="size-3.5 text-primary-400 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <span className={chip}>{label}</span>
          )}
        </div>
      </div>
    </FlatCard>
  );
}
