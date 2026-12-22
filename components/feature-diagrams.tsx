"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";
import styles from "@/components/feature-diagrams.module.css";

/*
 * What Bridge, Pulse, and Tasks do, as single-color diagrams with mono labels:
 * Bridge flows, Pulse and Tasks are built from small blocks. They draw in
 * `--accent` over `--panel`, both set by the card. They move only while on
 * screen: Bridge and Tasks take `playing`, and Pulse looks for
 * `data-playing="true"` around it.
 */

const WIDTH = 360;
const HEIGHT = 250;
/** Room around the drawing, which whatever leaves the card has to cross. */
const BLEED = 16;
/** Where labels and frames start and end, in line with the card's text. */
const LEFT = 10;
const RIGHT = WIDTH - LEFT;

function Diagram({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox={`${-BLEED} -2 ${WIDTH + 2 * BLEED} ${HEIGHT}`} fill="none" aria-hidden className="block h-auto w-full text-(--accent)">
      {children}
    </svg>
  );
}

function Label({ className, ...props }: React.SVGProps<SVGTextElement>) {
  return (
    <text {...props} fill="currentColor" className={cn("font-mono text-[10.5px] tracking-[0.06em] uppercase", className)} />
  );
}

// ─── Bridge ──────────────────────────────────────────────────────────────────

const MIDDLE_Y = 142;
/** The bundle's radius where it's tightest, and how much wider it is at the card's edges. */
const WAIST = 9;
const FLARE = 71;
const STRANDS = 32;
const STEPS = 96;
/** Segments are drawn together by how bright they are, in this many steps. */
const LEVELS = 24;
/** One swell of light crosses from the laptop, then the next from the desktop. */
const CROSSING_S = 3.6;
/** With a swell on its way to the middle, for reduced motion. */
const STILL_S = 1.3;

const easeInOut = (value: number) => value * value * (3 - 2 * value);

/** Where the swell is, from 0 at the laptop's edge to 1 at the desktop's. Like water, it speeds up where it's narrow. */
function swellAt(time: number) {
  const turn = Math.floor(time / CROSSING_S);
  const progress = time / CROSSING_S - turn;
  // From just outside one edge of the card to just outside the other.
  const position = 1.3 * (progress - (0.4 / (2 * Math.PI)) * Math.sin(2 * Math.PI * progress)) - 0.15;
  return turn % 2 === 0 ? position : 1 - position;
}

/**
 * Bridge's mark as a bundle of strands: wide at each computer, twisted tight
 * in the middle, and turning slowly. What's in sync passes through as a swell.
 */
function drawBundle(context: CanvasRenderingContext2D, time: number) {
  const swell = swellAt(time);
  const swellNear = (along: number) => Math.exp(-(((along - swell) / 0.095) ** 2));
  const start = -2 * BLEED;
  const length = WIDTH - 2 * start;
  const levels = Array.from({ length: LEVELS }, () => new Path2D());

  // The same for every strand, so it's worked out once.
  const steps = Array.from({ length: STEPS + 1 }, (_, step) => {
    const x = start + (step / STEPS) * length;
    const along = x / WIDTH;
    const side = Math.max(-1.1, Math.min(1.1, 2 * along - 1));
    const lift = swellNear(along);
    return {
      x,
      lift,
      radius: WAIST + FLARE * easeInOut(Math.min(1, Math.abs(side) * 0.95)) + 13 * lift,
      twist: Math.sin(side * 1.5) * 2.4 + time * 0.32,
    };
  });

  for (let strand = 0; strand < STRANDS; strand++) {
    let from: { x: number; y: number } | undefined;
    for (const { x, lift, radius, twist } of steps) {
      const angle = (strand / STRANDS) * 2 * Math.PI + twist;
      // 0 at the back of the bundle, 1 at the front.
      const front = (Math.cos(angle) + 1) / 2;
      const to = { x: x + Math.cos(angle) * radius * 0.12, y: MIDDLE_Y + Math.sin(angle) * radius };
      if (from) {
        const brightness = 0.09 + 0.25 * front + lift * (0.16 + 0.5 * front);
        const level = levels[Math.min(LEVELS - 1, Math.floor(brightness * LEVELS))];
        level.moveTo(from.x, from.y);
        level.lineTo(to.x, to.y);
      }
      from = to;
    }
  }

  const passing = swellNear(0.5);
  const ring = (side: "back" | "front") => {
    context.globalAlpha = side === "back" ? 0.35 : 0.8 + 0.2 * passing;
    context.lineWidth = 1.25;
    context.beginPath();
    context.ellipse(WIDTH / 2, MIDDLE_Y, 5, WAIST + 9 + 13 * passing, 0, -Math.PI / 2, Math.PI / 2, side === "back");
    context.stroke();
  };

  ring("back");
  levels.forEach((level, index) => {
    const brightness = (index + 0.5) / LEVELS;
    context.globalAlpha = brightness;
    context.lineWidth = 0.85 + 0.5 * brightness;
    context.stroke(level);
  });
  ring("front");
}

export function BridgeDiagram({ playing }: { playing: boolean }) {
  const reducedMotion = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const time = useRef(STILL_S);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const draw = () => {
      const scale = canvas.width / (WIDTH + 2 * BLEED);
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.setTransform(scale, 0, 0, scale, BLEED * scale, 2 * scale);
      context.strokeStyle = getComputedStyle(canvas).color;
      drawBundle(context, time.current);
    };

    // Resizing also draws the first frame, and the theme changes the color.
    const resizeObserver = new ResizeObserver(() => {
      const density = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.round(canvas.clientWidth * density);
      canvas.height = Math.round(canvas.clientHeight * density);
      draw();
    });
    resizeObserver.observe(canvas);
    const themeObserver = new MutationObserver(draw);
    themeObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });

    let frame = 0;
    if (playing && !reducedMotion) {
      let previous: number | undefined;
      frame = requestAnimationFrame(function next(now) {
        time.current += Math.min(now - (previous ?? now), 100) / 1000;
        previous = now;
        draw();
        frame = requestAnimationFrame(next);
      });
    }

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      themeObserver.disconnect();
    };
  }, [playing, reducedMotion]);

  return (
    <div className="relative">
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full text-(--accent)" />
      <Diagram>
        <Label x={LEFT} y={34}>
          Laptop
        </Label>
        <Label x={RIGHT} y={34} textAnchor="end">
          Desktop
        </Label>
        <Label x={WIDTH / 2} y={102} textAnchor="middle">
          Encrypted
        </Label>
      </Diagram>
    </div>
  );
}

// ─── Pulse ───────────────────────────────────────────────────────────────────

const PITCH = 10;
const CELL = 7;
const BASELINE_Y = 126;
const SWEEP_S = 7.2;

/** A run on the schedule every weekday, the same distance apart. */
const SCHEDULED = [
  { column: 4, day: "Mon" },
  { column: 11, day: "Tue" },
  { column: 18, day: "Wed" },
  { column: 25, day: "Thu" },
  { column: 32, day: "Fri" },
];
const SCHEDULED_SHAPE = [1, 3, 7, 3, 1];

/** Webhooks come whenever they come. */
const WEBHOOKS = [
  { column: 8, event: "ticket.created" },
  { column: 22, event: "deploy.failed" },
];
const WEBHOOK_SHAPE = [1, 4, 1];

/** Two more columns on each side carry the baseline over the card's edges. */
const FIRST_COLUMN = -2;
const COLUMNS = Array.from({ length: WIDTH / PITCH + 4 }, (_, index) => {
  const column = index + FIRST_COLUMN;
  const reach = (peaks: readonly { column: number }[], shape: readonly number[]) =>
    Math.max(0, ...peaks.map((peak) => shape[column - peak.column + (shape.length - 1) / 2] ?? 0));
  return { column, up: reach(SCHEDULED, SCHEDULED_SHAPE), down: reach(WEBHOOKS, WEBHOOK_SHAPE) };
});

const columnX = (column: number) => column * PITCH + (PITCH - CELL) / 2;
const columnCenter = (column: number) => columnX(column) + CELL / 2;

/** Lights with its column; `lead` runs a little ahead of the beat. */
const beatAt = (column: number, lead = 0) =>
  ({
    "--sweep": `${SWEEP_S}s`,
    "--delay": `${(((column - FIRST_COLUMN) / COLUMNS.length) * SWEEP_S - SWEEP_S - lead).toFixed(2)}s`,
  }) as React.CSSProperties;

export function PulseDiagram() {
  return (
    <Diagram>
      {SCHEDULED.map(({ column, day }) => (
        <g key={day} className={styles.beat} style={beatAt(column)}>
          <Label x={columnCenter(column)} y={34} textAnchor="middle">
            {day}
          </Label>
        </g>
      ))}

      {COLUMNS.map(({ column, up, down }) => (
        <g key={column} className={styles.beat} style={beatAt(column)}>
          {Array.from({ length: up + 1 }, (_, row) => (
            <rect key={row} x={columnX(column)} y={BASELINE_Y - row * PITCH} width={CELL} height={CELL} fill="currentColor" />
          ))}
          {Array.from({ length: down }, (_, row) => (
            <HollowCell key={row} x={columnX(column)} y={BASELINE_Y + (row + 1) * PITCH} />
          ))}
        </g>
      ))}

      {WEBHOOKS.map(({ column, event }) => (
        <g key={event} className={styles.beat} style={beatAt(column, 0.35)}>
          <path d={`M${columnCenter(column)} 180l4.5 7h-9z`} fill="currentColor" />
          <Label x={columnCenter(column)} y={202} textAnchor="middle" className="normal-case">
            {event}
          </Label>
        </g>
      ))}

      <g opacity={0.85}>
        <rect x={LEFT} y={228} width={CELL} height={CELL} fill="currentColor" />
        <Label x={LEFT + 13} y={235.5}>
          Weekdays at 9:00 AM
        </Label>
        <HollowCell x={RIGHT - 61} y={228} />
        <Label x={RIGHT} y={235.5} textAnchor="end">
          Webhook
        </Label>
      </g>
    </Diagram>
  );
}

function HollowCell({ x, y }: { x: number; y: number }) {
  return <rect x={x + 0.5} y={y + 0.5} width={CELL - 1} height={CELL - 1} stroke="currentColor" />;
}

// ─── Tasks ───────────────────────────────────────────────────────────────────

/** The app's status marks (`issue-status.tsx`): an empty ring that fills as the work moves on. */
const STATUSES = [
  { name: "todo", filled: 0 },
  { name: "in_progress", filled: 0.5, inner: "M7 7V4a3 3 0 0 1 0 6z" },
  { name: "in_review", filled: 0.75, inner: "M7 7V4a3 3 0 1 1-3 3z" },
  { name: "done", filled: 1, check: "M4.5 7.2l1.7 1.7 3.4-3.6" },
] as const;

/** Every connection Tasks can read issues from. */
const SOURCES = ["GitHub", "Linear", "Jira", "GitLab", "Asana", "Trello"] as const;
type Issue = { id: string; source: (typeof SOURCES)[number] };

/** Each row works through its own pair of issues, numbered the way their source does it. */
const ROWS: readonly { start: number; issues: readonly Issue[]; width: number }[] = [
  { start: 3, issues: [{ id: "ENG-142", source: "Linear" }, { id: "WEB-87", source: "Jira" }], width: 148 },
  { start: 1, issues: [{ id: "#184", source: "GitHub" }, { id: "#57", source: "GitLab" }], width: 186 },
  { start: 2, issues: [{ id: "WEB-91", source: "Jira" }, { id: "#12", source: "Trello" }], width: 122 },
  { start: 0, issues: [{ id: "#171", source: "GitHub" }, { id: "ENG-150", source: "Linear" }], width: 168 },
  { start: 0, issues: [{ id: "#63", source: "GitLab" }, { id: "#203", source: "GitHub" }], width: 138 },
];
/** The order the rows move on in, so the eye doesn't just read down the list. */
const TURNS = [2, 0, 3, 1, 4];
const TURN_MS = 1100;

/** How often the row has moved on by `turn`; one row does each turn. */
const movesBy = (row: number, turn: number) =>
  ROWS[row].start + Math.floor((turn + ROWS.length - 1 - TURNS.indexOf(row)) / ROWS.length);

function rowAt(row: number, turn: number) {
  const moves = movesBy(row, turn);
  const { issues } = ROWS[row];
  return {
    issue: issues[Math.floor(moves / STATUSES.length) % issues.length],
    status: STATUSES[moves % STATUSES.length],
  };
}

/** Where this turn's new issue came from, on the turns that bring one. */
function arrivalAt(turn: number) {
  if (turn === 0) return;
  const { issue, status } = rowAt(TURNS[(turn - 1) % TURNS.length], turn);
  return status.name === "todo" ? issue.source : undefined;
}

const SOURCE_WIDTH = 52;
const SOURCE_PITCH = (RIGHT - LEFT - SOURCE_WIDTH) / (SOURCES.length - 1);
const sourceCenter = (index: number) => LEFT + index * SOURCE_PITCH + SOURCE_WIDTH / 2;
const BUS_Y = 58.5;
const BAR_X = LEFT + 100;

export function TasksDiagram({ playing }: { playing: boolean }) {
  const reducedMotion = usePrefersReducedMotion();
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    if (!playing || reducedMotion) return;
    const timer = setInterval(() => setTurn((current) => current + 1), TURN_MS);
    return () => clearInterval(timer);
  }, [playing, reducedMotion]);

  const arrival = arrivalAt(turn);

  return (
    <Diagram>
      {/* Every source joins one line into the list. */}
      <path
        d={`${SOURCES.map((_, index) => `M${sourceCenter(index)} 47V${BUS_Y}`).join("")}M${sourceCenter(0)} ${BUS_Y}H${sourceCenter(SOURCES.length - 1)}M${WIDTH / 2} ${BUS_Y}V78`}
        stroke="currentColor"
        opacity={0.4}
      />
      <path d={`M${WIDTH / 2} 73l-4.5-7h9z`} fill="currentColor" />
      {SOURCES.map((name, index) => (
        <g key={name}>
          <rect
            x={sourceCenter(index) - SOURCE_WIDTH / 2 + 0.5}
            y={24.5}
            width={SOURCE_WIDTH - 1}
            height={22}
            stroke="currentColor"
            fill="currentColor"
            fillOpacity={name === arrival ? 1 : 0}
            className={styles.source}
          />
          <Label
            x={sourceCenter(index)}
            y={39}
            textAnchor="middle"
            className={cn("tracking-normal", styles.source, name === arrival && "text-(--panel)")}
          >
            {name}
          </Label>
        </g>
      ))}

      {/* One list, running off the card's edge. */}
      <path d={`M${WIDTH + 2 * BLEED} 78.5H${LEFT + 0.5}V238.5H${WIDTH + 2 * BLEED}`} stroke="currentColor" opacity={0.6} />

      {ROWS.map(({ width }, row) => {
        const { issue, status } = rowAt(row, turn);
        const y = 88 + row * 29;
        return (
          // Keyed by issue: a finished one makes way for the next.
          <g key={issue.id} className={styles.row}>
            <svg x={LEFT + 16} y={y + 5} width={14} height={14} viewBox="0 0 14 14">
              <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.3" />
              {"inner" in status && <path d={status.inner} fill="currentColor" />}
              {"check" in status && <path d={status.check} stroke="currentColor" strokeWidth="1.3" />}
            </svg>
            <Label x={LEFT + 39} y={y + 15.5} opacity={0.85}>
              {issue.id}
            </Label>
            <rect x={BAR_X + 0.5} y={y + 5.5} width={width} height={13} stroke="currentColor" opacity={0.6} />
            <rect
              x={BAR_X}
              y={y + 5}
              width={width + 1}
              height={14}
              fill="currentColor"
              className={styles.fill}
              style={{ transform: `scaleX(${status.filled})` }}
            />
          </g>
        );
      })}
    </Diagram>
  );
}
