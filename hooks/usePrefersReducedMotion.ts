import { useMediaQuery } from "@/hooks/useMediaQuery";

/**
 * Whether the visitor asked for less motion. Unlike Framer Motion's
 * `useReducedMotion`, it reads `false` while hydrating, so a component that
 * renders something different under reduced motion still matches the server's HTML.
 */
export function usePrefersReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
