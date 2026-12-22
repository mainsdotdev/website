import type { ReactNode } from "react"

import { MAINS_MARK_PATH } from "@/components/icons/mains"

/*
 * Line drawings for the release cards: one idea each, in a few hairlines of
 * one color. The subject is brighter than what leads up to it.
 */
const MAIN = 0.6
const SOFT = 0.3

const W = 352
const H = 198
const CX = W / 2
const CY = H / 2

function Drawing({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="absolute inset-0 size-full text-primary-50 opacity-80 transition-opacity duration-300 group-hover:opacity-100 [&_*]:[vector-effect:non-scaling-stroke]"
    >
      {children}
    </svg>
  )
}

/** Three panes side by side, with a Playbook's steps joined across them. */
function SplitPanes() {
  const pane = { w: 62, h: 92, gap: 10 }
  const centers = [-1, 0, 1].map((i) => CX + i * (pane.w + pane.gap))
  const dot = 4

  return (
    <Drawing>
      <g strokeOpacity={MAIN}>
        {centers.map((x) => (
          <rect
            key={x}
            x={x - pane.w / 2}
            y={CY - pane.h / 2}
            width={pane.w}
            height={pane.h}
            rx={10}
          />
        ))}
        {centers.map((x) => (
          <circle key={x} cx={x} cy={CY} r={dot} />
        ))}
      </g>
      <path
        d={[0, 1].map((i) => `M${centers[i] + dot} ${CY}H${centers[i + 1] - dot}`).join("")}
        strokeOpacity={SOFT}
      />
    </Drawing>
  )
}

/** Bridge's lines closing in on a lock. */
function LockedLines() {
  const body = { w: 60, h: 46 }
  // The shackle sits on top, so the body drops to keep the lock centered.
  const cy = CY + 14
  const edge = CX - body.w / 2

  return (
    <Drawing>
      <defs>
        <linearGradient id="release-lines" gradientUnits="userSpaceOnUse" x1={0} x2={W} y1={0} y2={0}>
          <stop offset="0" stopColor="currentColor" stopOpacity={0} />
          <stop offset="0.4" stopColor="currentColor" stopOpacity={SOFT} />
          <stop offset="0.6" stopColor="currentColor" stopOpacity={SOFT} />
          <stop offset="1" stopColor="currentColor" stopOpacity={0} />
        </linearGradient>
      </defs>
      <g stroke="url(#release-lines)">
        {[-2, -1, 0, 1, 2].map((n) => {
          const far = CY + n * 34
          const near = cy + n * 6
          return (
            <path
              key={n}
              d={`M0 ${far}C70 ${far} 84 ${near} ${edge} ${near}M${W} ${far}C${W - 70} ${far} ${W - 84} ${near} ${W - edge} ${near}`}
            />
          )
        })}
      </g>
      <g strokeOpacity={MAIN}>
        <rect x={edge} y={cy - body.h / 2} width={body.w} height={body.h} rx={12} />
        <path d={`M${CX - 17} ${cy - body.h / 2}v-11a17 17 0 0 1 34 0v11`} />
        <circle cx={CX} cy={cy} r={4} />
      </g>
    </Drawing>
  )
}

/** The Mains mark between code brackets. */
function OpenMark() {
  const width = 84
  const scale = width / 648
  const half = { x: width / 2, y: (534 * scale) / 2 }
  // Brackets: how far out the open ends and the points sit.
  const open = 76
  const point = 108

  return (
    <Drawing>
      <path
        d={MAINS_MARK_PATH}
        transform={`translate(${CX - half.x} ${CY - half.y}) scale(${scale})`}
        strokeOpacity={MAIN}
      />
      <path
        d={[-1, 1]
          .map((s) => `M${CX + s * open} ${CY - half.y}L${CX + s * point} ${CY}L${CX + s * open} ${CY + half.y}`)
          .join("")}
        strokeOpacity={SOFT}
      />
    </Drawing>
  )
}

const ART: Record<string, () => ReactNode> = {
  "1.2.0": SplitPanes,
  "1.1.0": LockedLines,
  "1.0.0": OpenMark,
}

/** The drawing for a release, or null when it doesn't have one. */
export function releaseArt(version?: string): ReactNode {
  const Art = version ? ART[version] : undefined
  return Art ? <Art /> : null
}
