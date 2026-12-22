import type { ReactNode } from "react";
import { IsometricArt, type IsometricArtName } from "@/components/isometric-art";

/* The drawings on the release cards: one idea from each release. */
const ART: Record<string, IsometricArtName> = {
  "1.2.0": "panes",
  "1.1.0": "lockedLine",
  "1.0.0": "openMark",
};

/** The drawing for a release, or null when it doesn't have one. */
export function releaseArt(version?: string): ReactNode {
  const name = version ? ART[version] : undefined;
  return name ? <IsometricArt name={name} className="absolute inset-0 size-full" /> : null;
}
