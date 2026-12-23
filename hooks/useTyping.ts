import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

/** How many of `length` letters have been typed so far, once `run` is on. */
export function useTyping(length: number, run: boolean, letterMs = 26) {
  const [typed, setTyped] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  useEffect(() => {
    if (!run || reducedMotion || typed >= length) return;
    const timer = setTimeout(() => setTyped(typed + 1), typed ? letterMs : 500);
    return () => clearTimeout(timer);
  }, [run, reducedMotion, typed, length, letterMs]);
  return reducedMotion ? length : typed;
}
