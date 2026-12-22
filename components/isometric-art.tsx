import { useId } from "react";
import { Mains } from "@/components/icons";
import { cn } from "@/lib/utils";

/*
 * Small isometric line drawings in one faint color, with a single lighter piece
 * in each that lifts a little when its `group` is hovered. Everything is built
 * from flat slabs: x runs down to the right, y down to the left, z up.
 */

type Point = readonly [x: number, y: number];
type Tone = "side" | "top" | "well" | "litSide" | "litTop" | "mark" | "seam";
type Shape = { d: string; tone: Tone; clip?: string };
type Drawing = { base: Shape[]; lit: Shape[]; logo?: { center: Point; size: number } };

const COS_30 = Math.sqrt(3) / 2;
const CORNER_STEPS = 10;

const project = ([x, y]: Point, z: number): Point => [(x - y) * COS_30, (x + y) / 2 - z];
const toPath = (points: readonly Point[], z: number, close = true) =>
  points
    .map((point, index) => {
      const [x, y] = project(point, z);
      return `${index ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join("") + (close ? "Z" : "");

/** A rounded rectangle on the ground; with `r` at half its side, a circle. */
function roundedRect(x: number, y: number, w: number, d: number, r: number): Point[] {
  const corners = [
    [x + w - r, y + d - r],
    [x + r, y + d - r],
    [x + r, y + r],
    [x + w - r, y + r],
  ];
  return corners.flatMap(([cx, cy], corner) =>
    Array.from({ length: CORNER_STEPS + 1 }, (_, step): Point => {
      const angle = ((corner + step / CORNER_STEPS) * Math.PI) / 2;
      return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
    })
  );
}

/** The part of a convex outline that faces the viewer, from its left end to its right. */
function front(outline: readonly Point[]) {
  const across = outline.map(([x, y]) => x - y);
  const left = across.indexOf(Math.min(...across));
  const right = across.indexOf(Math.max(...across));
  // Outlines run from the near right side, around the front, to the left.
  const count = (left - right + outline.length) % outline.length;
  return Array.from({ length: count + 1 }, (_, step) => (left - step + outline.length) % outline.length);
}

/** A convex outline raised from `z` by `height`: the side that shows, then the top. */
function slab(outline: readonly Point[], z: number, height: number, { lit = false, seams = false } = {}): Shape[] {
  const facing = front(outline);
  const edge = facing.map((index) => outline[index]);
  const side = `${toPath(edge, z + height, false)}${toPath([...edge].reverse(), z, false).replace("M", "L")}Z`;
  const corners = facing.filter((index) => seams && [0, CORNER_STEPS].includes(index % (CORNER_STEPS + 1)));
  return [
    { d: side, tone: lit ? "litSide" : "side" },
    ...corners.map((index): Shape => {
      const [x, top] = project(outline[index], z + height);
      return { d: `M${x.toFixed(2)} ${top.toFixed(2)}v${height}`, tone: "seam" };
    }),
    { d: toPath(outline, z + height), tone: lit ? "litTop" : "top" },
  ];
}

/** A hollow in a slab's top, `depth` deep: its rim, and as much of its floor as shows. */
function well(outline: readonly Point[], z: number, depth: number): Shape[] {
  const rim = toPath(outline, z);
  return [
    { d: rim, tone: "well" },
    { d: toPath(outline, z - depth), tone: "well", clip: rim },
  ];
}

/** A chevron pointing along x, raised like a slab: two convex arms under one top. */
function chevron(x: number, y: number, w: number, d: number, weight: number, z: number, height: number): Shape[] {
  const tip: Point = [x + w + weight, y + d / 2];
  const notch: Point = [x + w, y + d / 2];
  const [farLeft, farRight]: Point[] = [[x, y], [x + weight, y]];
  const [nearLeft, nearRight]: Point[] = [[x, y + d], [x + weight, y + d]];
  // Each outline runs from its right end around the front, as `front` expects.
  const arms = [[tip, notch, farLeft, farRight], [tip, nearRight, nearLeft, notch]];
  return [
    ...arms.map((arm) => slab(arm, z, height, { lit: true })[0]),
    { d: toPath([tip, nearRight, nearLeft, notch, farLeft, farRight], z + height), tone: "litTop" },
  ];
}

const bar = (x: number, y: number, w: number, d: number) => roundedRect(x, y, w, d, d / 2);
const disc = (x: number, y: number, r: number) => roundedRect(x - r, y - r, r * 2, r * 2, r);

// ─── The drawings ────────────────────────────────────────────────────────────

/** An app window lying flat, with a prompt standing up from it. */
function terminal(): Drawing {
  return {
    base: [
      ...slab(roundedRect(0, 0, 126, 92, 12), 0, 9, { seams: true }),
      { d: toPath([[0, 20], [126, 20]], 9, false), tone: "seam" },
      ...[13, 23, 33].map((x): Shape => ({ d: toPath(disc(x, 10, 2.6), 9), tone: "well" })),
    ],
    lit: [...chevron(24, 40, 20, 24, 9, 9, 6), ...slab(bar(64, 57, 30, 7), 9, 6, { lit: true })],
  };
}

/** Three tiles in place, and a fourth on its way into its slot. */
function tiles(): Drawing {
  const size = 50;
  const step = size + 9;
  const tile = (x: number, y: number) => roundedRect(x, y, size, size, 12);
  const slot = roundedRect(5, 5, size - 10, size - 10, 8);
  const lifted = roundedRect(7, 7, size - 14, size - 14, 7);
  return {
    base: [
      ...slab(tile(0, 0), 0, 11, { seams: true }),
      ...well(slot, 11, 7),
      ...slab(tile(step, 0), 0, 11, { seams: true }),
      ...slab(tile(0, step), 0, 11, { seams: true }),
      ...slab(tile(step, step), 0, 11, { seams: true }),
    ],
    lit: slab(lifted, 36, 9, { lit: true }),
  };
}

/** Mains in the middle, and whatever speaks the protocol around it. */
function hub(): Drawing {
  const reach = 70;
  const cable = (from: Point, to: Point): Shape => ({ d: toPath([from, to], 0, false), tone: "seam" });
  const cables = [-3, 3].flatMap((offset) => [
    cable([-reach, offset], [reach, offset]),
    cable([offset, -reach], [offset, reach]),
  ]);
  const block = (x: number, y: number) => slab(roundedRect(x - 14, y - 14, 28, 28, 7), 0, 10, { seams: true });
  const drum = (x: number, y: number) => [...slab(disc(x, y, 16), 0, 10), ...well(disc(x, y, 10), 10, 4)];
  return {
    base: [...cables, ...drum(-reach, 0), ...block(0, -reach), ...block(0, reach), ...drum(reach, 0)],
    lit: slab(roundedRect(-27, -27, 54, 54, 13), 0, 16, { lit: true }),
    logo: { center: project([0, 0], 16), size: 26 },
  };
}

/** A stack of pages, the top one written on. */
function pages(): Drawing {
  const page = roundedRect(0, 0, 76, 94, 9);
  const top = 30;
  const lines = [[13, 30, 5.5], [29, 50, 3], [39, 43, 3], [49, 48, 3], [59, 26, 3]];
  return {
    base: [0, 10].flatMap((z) => slab(page, z, 3)),
    lit: [
      ...slab(page, top, 3, { lit: true }),
      ...lines.map(([y, width, weight]): Shape => ({ d: toPath(bar(13, y, width, weight), top + 3), tone: "mark" })),
    ],
  };
}

/** Where a drawing's middle is, so each sits centered in its frame. */
function middle({ base, lit }: Drawing): Point {
  const points = [...base, ...lit].flatMap(({ d }) => [...d.matchAll(/[ML](\S+) ([-\d.]+)/g)].map(([, x, y]) => [+x, +y]));
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
}

const framed = (drawing: Drawing) => ({ ...drawing, center: middle(drawing) });

const DRAWINGS = { terminal: framed(terminal()), tiles: framed(tiles()), hub: framed(hub()), pages: framed(pages()) };

export type IsometricArtName = keyof typeof DRAWINGS;

// ─── Drawing them ────────────────────────────────────────────────────────────

/** Opaque, so that nearer pieces hide the lines behind them. */
const shade = (percent: number) => `color-mix(in oklab, var(--color-primary-50) ${percent}%, var(--color-primary-950))`;

const TONES: Record<Tone, React.SVGProps<SVGPathElement>> = {
  side: { fill: shade(4), stroke: shade(24) },
  top: { fill: shade(6), stroke: shade(24) },
  well: { fill: shade(3), stroke: shade(20) },
  litSide: { fill: shade(14), stroke: shade(38) },
  litTop: { fill: shade(21), stroke: shade(38) },
  mark: { fill: shade(48) },
  seam: { fill: "none", stroke: shade(17) },
};

export function IsometricArt({ name, className }: { name: IsometricArtName; className?: string }) {
  const id = useId();
  const { base, lit, logo, center: [x, y] } = DRAWINGS[name];

  const draw = (shapes: readonly Shape[]) =>
    shapes.map(({ d, tone, clip }, index) => (
      <g key={index}>
        {clip && (
          <clipPath id={`${id}-${index}`}>
            <path d={clip} />
          </clipPath>
        )}
        <path d={d} {...TONES[tone]} clipPath={clip && `url(#${id}-${index})`} />
      </g>
    ));

  return (
    <svg
      aria-hidden
      viewBox={`${(x - 104).toFixed(2)} ${(y - 80).toFixed(2)} 208 160`}
      strokeWidth={0.8}
      strokeLinejoin="round"
      className={cn("overflow-visible", className)}
    >
      {draw(base)}
      <g className="transition-transform duration-500 ease-out group-hover:-translate-y-1 motion-reduce:transition-none">
        {draw(lit)}
        {logo && (
          <g transform={`matrix(${COS_30.toFixed(4)} 0.5 ${(-COS_30).toFixed(4)} 0.5 ${logo.center.map((n) => n.toFixed(2)).join(" ")})`}>
            <Mains x={-logo.size / 2} y={-logo.size / 2} width={logo.size} height={logo.size} style={{ color: shade(70) }} />
          </g>
        )}
      </g>
    </svg>
  );
}
