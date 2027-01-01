"use client";

import { motion } from "framer-motion";
import { FlatCard } from "@/components/flat-card";
import { cn } from "@/lib/utils";

/*
 * A card with a piece of the app fading out above its words, for the bento
 * sections on the product pages.
 */

type Icon = React.FC<React.SVGProps<SVGSVGElement>>;

/** A surface one step up from the card, a field set into it, and a pill on it. */
export const RAISED = "bg-[color-mix(in_oklab,var(--color-primary-50)_5%,var(--panel))]";
export const FIELD = "rounded-xl bg-primary-950";
export const PILL = "inline-flex items-center gap-2 rounded-xl bg-[color-mix(in_oklab,var(--color-primary-50)_10%,var(--panel))] px-3 py-1.5";
export const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400";

export function FeatureCard({ Icon, title, body, className, bodyClassName, children }: {
  Icon: Icon;
  title: string;
  body: string;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <FlatCard className={cn("relative justify-end", className)}>
      {children}
      <div className="relative p-6 sm:p-7">
        <h3 className="flex items-center gap-2 text-base text-primary-50 sm:text-lg">
          <Icon aria-hidden className="size-4.5" />
          {title}
        </h3>
        <p className={cn("mt-1.5 max-w-76 text-sm leading-relaxed text-pretty text-primary-400 sm:text-base sm:leading-snug", bodyClassName)}>
          {body}
        </p>
      </div>
    </FlatCard>
  );
}

/** A piece of the app, running out of sight above the card's own words. */
export function FeatureScreen({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn("absolute inset-x-5 top-5 bottom-32 overflow-clip mask-b-from-65% text-[13px] text-primary-100 sm:inset-x-7 sm:top-7", className)}
    />
  );
}

/** A pill-shaped choice between a few views. `id` must be unique on the page. */
export function Segments<T extends string>({ id, label, options, value, onChange }: {
  id: string;
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className={cn("flex w-fit rounded-xl p-0.5", RAISED)}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className={cn("relative cursor-pointer rounded-[0.625rem] px-3 py-1.5 transition-colors", FOCUS, option !== value && "text-primary-400 hover:text-primary-100")}
        >
          {option === value && (
            <motion.span
              layoutId={id}
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
              className="absolute inset-0 rounded-[inherit] bg-primary-50/10"
            />
          )}
          <span className="relative">{option}</span>
        </button>
      ))}
    </div>
  );
}
