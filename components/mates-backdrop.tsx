import { MATE_OUTLINE } from "@/components/icons/assistant-steps";
import { cn } from "@/lib/utils";

// Echo the desktop rail icon's stepped contour, like Bridge echoes its lanes.
const CONTOURS = Array.from({ length: 23 }, (_, index) => 12 + index * 4);

export function MatesBackdrop({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1200 550"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      stroke="currentColor"
      strokeWidth={0.75}
      className={cn("pointer-events-none absolute inset-0 h-full w-full text-primary-50/12", className)}
      style={{ maskImage: "radial-gradient(ellipse 42% 62% at 50% 45%, transparent 8%, #000 100%)" }}
    >
      <g transform="translate(580 310) rotate(-16)">
        {CONTOURS.map((scale) => (
          <path
            key={scale}
            d={MATE_OUTLINE}
            transform={`scale(${scale}) translate(-12 -12)`}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>
    </svg>
  );
}
