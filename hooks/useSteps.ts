import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

/** Moves one step on after each delay, once `run` is on; reduced motion starts at the end. */
export function useSteps(delays: readonly number[], run: boolean) {
  const [step, setStep] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  useEffect(() => {
    if (!run || step >= delays.length) return;
    const timer = setTimeout(() => setStep(step + 1), delays[step]);
    return () => clearTimeout(timer);
  }, [run, step, delays]);
  return reducedMotion ? delays.length : step;
}
