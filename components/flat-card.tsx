import { cn } from "@/lib/utils";

/**
 * A plain dark card: one flat tone a little off the page, with no border or
 * light of its own, so any color is in what it shows. `--panel` is that tone,
 * for drawings that need to match it.
 */
export function FlatCard({ className, ...props }: React.ComponentProps<"article">) {
  return (
    <article
      {...props}
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-[1.25rem] bg-(--panel) [--panel:color-mix(in_oklab,var(--color-primary-50)_3%,var(--color-primary-950))]",
        className
      )}
    />
  );
}
