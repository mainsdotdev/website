import { useEffect, useState } from "react";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

/**
 * A row of items that take turns being active: the turn moves on every
 * `intervalMs` while the group is on screen, or after each item's own time when
 * given a list. Hovering or focusing an item takes the turn and holds it until
 * the pointer or focus leaves the group. There are no turns under reduced
 * motion; the visitor picks.
 *
 * Spread `groupProps` on the element around the items (a `div`) and
 * `itemProps(index)` on each item.
 */
export function useTakingTurns(count: number, intervalMs: number | readonly number[], threshold = 0.5) {
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const { ref, visible } = useInView(threshold, "0px", false);
  const playing = visible && !held && !reducedMotion;
  const turnMs = typeof intervalMs === "number" ? intervalMs : intervalMs[active];

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setActive((index) => (index + 1) % count), turnMs);
    return () => clearTimeout(timer);
  }, [playing, active, count, turnMs]);

  const take = (index: number) => {
    setActive(index);
    setHeld(true);
  };

  return {
    active,
    /** Whether the turns are running, for a timeline that fills while they do. */
    playing,
    /** Whether the group is on screen. */
    visible,
    groupProps: {
      ref,
      onPointerLeave: () => setHeld(false),
      onBlur: (event: React.FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHeld(false);
      },
    },
    itemProps: (index: number) => ({
      onPointerEnter: () => take(index),
      onFocus: () => take(index),
      onClick: () => setActive(index),
    }),
  };
}
