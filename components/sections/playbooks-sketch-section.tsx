"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { PlaybookFlow, type Flow } from "@/components/demo/playbook-flow";
import { ToolArtwork } from "@/components/demo/playbook-tool-artwork";
import artwork from "@/components/demo/playbook-tool-artwork.module.css";
import { ScaleToFit } from "@/components/demo/scale-to-fit";
import { DownloadPill } from "@/components/download-pill";
import { FOCUS } from "@/components/feature-card";
import { FlatCard } from "@/components/flat-card";
import { BrowserCursor, Undo } from "@/components/icons";
import { useInView } from "@/hooks/useInView";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { FADE_IN_UP } from "@/lib/animations";
import { cn } from "@/lib/utils";

/*
 * The app's "Side B poster" template, with its own sketches. The pen and the
 * notes work here as they do there.
 */

type Point = readonly [x: number, y: number];
const PIGMENTS = { yellow: "#c98500", orange: "#d95926", pink: "#d55181", blue: "#3987e5", green: "#199e70" };
type Color = keyof typeof PIGMENTS;
const COLORS = Object.keys(PIGMENTS) as Color[];
const ink = (color: Color) => `color-mix(in srgb, ${PIGMENTS[color]} 65%, #fff)`;
const paper = (color: Color) => `color-mix(in srgb, ${PIGMENTS[color]} 39%, #fff)`;

const WIDTH = 1120;
const HEIGHT = 660;

/** A line through the points, rounded where it turns. */
function strokePath(points: readonly Point[]) {
  const [first, ...rest] = points;
  if (!rest.length) return `M${first[0]} ${first[1]}h0.01`;
  let path = `M${first[0]} ${first[1]}`;
  rest.forEach(([x, y], index) => {
    const next = rest[index + 1];
    path += next ? `Q${x} ${y} ${(x + next[0]) / 2} ${(y + next[1]) / 2}` : `L${x} ${y}`;
  });
  return path;
}

const place = (points: readonly Point[], dx: number, dy: number, scale: number) =>
  strokePath(points.map(([x, y]) => [x * scale + dx, y * scale + dy] as const));

// The template's drawings, moved closer together. `after` is when each is drawn.
const SKETCHES: readonly { path: string; color: Color; width: number; opacity?: number; after: number; takes: number }[] = [
  { color: "pink", width: 20, opacity: 0.55, after: 0.3, takes: 0.5,
    path: place([[12, -78], [48, -82], [102, -85], [143, -84], [101, -79], [34, -73]], 40, 326, 1.62) },
  { color: "orange", width: 7, after: 0.7, takes: 1.5,
    path: place([[199, -138], [235, -139], [253, -143], [262, -156], [270, -119], [280, -168], [291, -108], [302, -184], [315, -92], [327, -163], [339, -122], [352, -145], [369, -139], [384, -139], [396, -172], [410, -95], [424, -222], [439, -64], [453, -192], [465, -106], [479, -157], [493, -127], [502, -140], [526, -142], [539, -160], [549, -116], [562, -150], [576, -137], [649, -139]], 104, 292, 1.12) },
  { color: "yellow", width: 6, after: 2, takes: 0.8,
    path: place([[230, 295], [192, 311], [149, 313], [120, 300], [116, 280], [132, 269], [153, 273], [153, 292], [135, 300], [104, 289], [81, 265], [73, 229], [84, 192], [101, 169], [67, 184], [101, 169], [103, 204]], 62, 212, 1) },
  { color: "orange", width: 6, after: 2.6, takes: 1.8,
    path: place([[823, 288], [822, 264], [828, 242], [843, 220], [870, 203], [903, 199], [934, 206], [957, 223], [971, 247], [975, 272], [970, 306], [957, 319], [939, 314], [946, 267], [954, 260], [973, 267], [972, 280], [966, 255], [952, 233], [929, 218], [900, 213], [871, 218], [846, 234], [832, 255], [827, 280], [837, 268], [852, 265], [859, 312], [851, 322], [833, 316], [823, 292], [834, 313], [842, 340], [870, 354], [913, 351], [979, 331], [1008, 335], [1012, 350], [997, 360], [976, 349], [995, 337], [1033, 339], [1076, 354]], -222, 206, 1) },
  { color: "green", width: 6, after: 4.2, takes: 0.7,
    path: place([[2112, -137], [2150, -144], [2160, -188], [2175, -150], [2216, -154], [2181, -127], [2199, -90], [2164, -111], [2131, -82], [2143, -119], [2110, -137]], -440, 402, 0.7) },
];

const FLOW: Flow = {
  steps: [
    { id: "event", kind: "prompt", col: 0, row: 0, text: "Side B is a vinyl swap at Studio 12 this Friday. Doors at 8 PM." },
    { id: "words", kind: "run", col: 1, row: 0, text: "Write the poster copy. Lead with the event name.", detail: "Claude" },
    { id: "proof", kind: "approval", col: 2, row: 0, text: "Save the poster copy to Atlas?" },
    { id: "page", kind: "output", col: 3, row: 0, text: "Atlas page", detail: "Side B poster brief" },
  ],
  links: [["event", "words"], ["words", "proof"], ["proof", "page"]],
};
// One element for good, so a moving pen never draws the steps again.
const STEPS = <PlaybookFlow flow={FLOW} size="small" status={{}} />;

type Note = { id: number; x: number; y: number; width: number; height: number; color: Color; text: string; big?: boolean; mine?: boolean };
const NOTES: readonly Note[] = [
  { id: 1, x: 884, y: 44, width: 184, height: 148, color: "pink", text: "Bring one.\nSpin one.\nSwap one.", big: true },
  { id: 2, x: 302, y: 428, width: 214, height: 118, color: "yellow", text: "Doors moved to 8 PM.\nI fixed the brief.\nCheck the proof!" },
  { id: 3, x: 878, y: 440, width: 196, height: 118, color: "blue", text: "Let the cable trail off the page. Keep that little loop." },
];
const NEW_NOTE_COLORS: readonly Color[] = ["green", "yellow", "pink", "blue"];

type Stroke = { id: number; color: Color; points: readonly Point[] };
type Tool = "select" | "pen";

export function PlaybooksSketchSection() {
  return (
    <section aria-labelledby="playbooks-sketch-title" className="mx-auto max-w-[73.5rem] px-4 pt-20 pb-24 sm:px-8 sm:pt-28 sm:pb-36">
      <motion.div {...FADE_IN_UP} className="max-w-xl">
        <h2 id="playbooks-sketch-title" className="text-3xl leading-[1.1] tracking-tight text-primary-50 sm:text-4xl">
          Think it through first.
          <span className="block text-primary-500">The canvas has pens.</span>
        </h2>
        <p className="mt-4 text-base leading-relaxed text-pretty text-primary-400">
          Sketch, stick notes, and drop in pictures around the steps. They stay with the playbook. Go ahead, this one is yours to draw on.
        </p>
      </motion.div>

      <motion.div {...FADE_IN_UP} className="mt-10 sm:mt-12">
        <SketchCanvas />
      </motion.div>

      <div className="mt-14 flex justify-center sm:mt-16">
        <DownloadPill />
      </div>
    </section>
  );
}

function SketchCanvas() {
  const surface = useRef<HTMLDivElement>(null);
  const nextId = useRef(10);
  const dragged = useRef<{ id: number; dx: number; dy: number } | null>(null);
  const drawing = useRef<number | null>(null);
  const [picked, setPicked] = useState<Tool | null>(null);
  const [color, setColor] = useState<Color>("green");
  const [strokes, setStrokes] = useState<readonly Stroke[]>([]);
  const [notes, setNotes] = useState(NOTES);
  /** What the visitor added, newest last, for Undo. */
  const [added, setAdded] = useState<readonly number[]>([]);
  const { ref, visible } = useInView(0.35);
  const reducedMotion = usePrefersReducedMotion();
  // A finger has to be able to scroll past, so there the pen waits to be picked.
  const mouse = useMediaQuery("(hover: hover) and (pointer: fine)");
  const tool = picked ?? (mouse ? "pen" : "select");

  const at = (event: React.PointerEvent): Point => {
    const box = surface.current!.getBoundingClientRect();
    const scale = WIDTH / box.width;
    return [Math.round((event.clientX - box.left) * scale * 10) / 10, Math.round((event.clientY - box.top) * scale * 10) / 10];
  };

  function startStroke(event: React.PointerEvent) {
    if (tool !== "pen" || event.button !== 0) return;
    const id = nextId.current++;
    drawing.current = id;
    event.currentTarget.setPointerCapture(event.pointerId);
    setStrokes((current) => [...current, { id, color, points: [at(event)] }]);
    setAdded((current) => [...current, id]);
  }

  function move(event: React.PointerEvent) {
    const [x, y] = at(event);
    if (drawing.current !== null) {
      setStrokes((current) => current.map((stroke) => {
        if (stroke.id !== drawing.current) return stroke;
        const [lastX, lastY] = stroke.points[stroke.points.length - 1];
        return Math.hypot(x - lastX, y - lastY) < 2.5 ? stroke : { ...stroke, points: [...stroke.points, [x, y]] };
      }));
    } else if (dragged.current) {
      const { id, dx, dy } = dragged.current;
      setNotes((current) => current.map((note) => note.id !== id ? note : {
        ...note,
        x: Math.max(-note.width / 2, Math.min(WIDTH - note.width / 2, x - dx)),
        y: Math.max(-20, Math.min(HEIGHT - note.height / 2, y - dy)),
      }));
    }
  }

  function stop() {
    drawing.current = null;
    dragged.current = null;
  }

  function addNote() {
    const id = nextId.current++;
    const count = notes.length - NOTES.length;
    setPicked("select");
    setNotes([...notes, {
      id, mine: true, text: "", width: 190, height: 112,
      x: 560 + (count % 4) * 34, y: 84 + (count % 4) * 30, color: NEW_NOTE_COLORS[count % NEW_NOTE_COLORS.length],
    }]);
    setAdded([...added, id]);
  }

  function undo() {
    const last = added[added.length - 1];
    setStrokes(strokes.filter((stroke) => stroke.id !== last));
    setNotes(notes.filter((note) => note.id !== last));
    setAdded(added.slice(0, -1));
  }

  return (
    <FlatCard ref={ref} className="relative bg-[radial-gradient(circle,rgb(242_240_229/0.09)_1px,transparent_1px)] bg-size-[22px_22px]">
      <div className="overflow-x-auto overflow-y-hidden overscroll-x-contain noscrollbar">
        <div className="min-w-[46rem]">
          <ScaleToFit designWidth={WIDTH} designHeight={HEIGHT}>
            <div
              ref={surface}
              onPointerDown={startStroke}
              onPointerMove={move}
              onPointerUp={stop}
              onPointerCancel={stop}
              style={{ touchAction: tool === "pen" ? "none" : undefined }}
              className={cn("relative size-full text-left select-none", tool === "pen" && "cursor-crosshair")}
            >
              <div aria-hidden className="absolute top-14 left-14 leading-none font-bold">
                <p style={{ color: ink("pink") }} className="text-2xl line-through">Spin Club</p>
                <p className="mt-3 text-[4rem] tracking-tight text-primary-100">SIDE B</p>
              </div>

              <div className="pointer-events-none absolute top-65 left-14">{STEPS}</div>

              <svg aria-hidden viewBox={`0 0 ${WIDTH} ${HEIGHT}`} fill="none" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute inset-0 size-full">
                {SKETCHES.map(({ path, color: pigment, width, opacity = 1, after, takes }) => (
                  <motion.path
                    key={path}
                    d={path}
                    stroke={ink(pigment)}
                    strokeWidth={width}
                    initial={false}
                    animate={visible || reducedMotion ? { pathLength: 1, opacity } : { pathLength: 0, opacity: 0 }}
                    transition={reducedMotion ? { duration: 0 } : { pathLength: { duration: takes, delay: after, ease: "easeInOut" }, opacity: { duration: 0.01, delay: after } }}
                  />
                ))}
              </svg>

              {notes.map((note) => (
                <div
                  key={note.id}
                  onPointerDown={(event) => {
                    if (tool !== "select" || event.button !== 0) return;
                    const [x, y] = at(event);
                    dragged.current = { id: note.id, dx: x - note.x, dy: y - note.y };
                    surface.current!.setPointerCapture(event.pointerId);
                    if (note.mine) event.currentTarget.querySelector("textarea")?.focus();
                  }}
                  style={{ left: note.x, top: note.y, width: note.width, height: note.height, background: paper(note.color), touchAction: "none" }}
                  className={cn(
                    "absolute rounded-xs p-4 whitespace-pre-line text-[#141414] shadow-[0_0.3rem_0.9rem_rgb(0_0_0/0.18)]",
                    note.big ? "text-[1.6rem] leading-[1.3] font-bold" : "text-base leading-snug",
                    tool === "select" ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"
                  )}
                >
                  {note.mine ? (
                    <textarea
                      autoFocus
                      aria-label="Your note"
                      placeholder="Write something"
                      maxLength={80}
                      onPointerDown={(event) => event.preventDefault()}
                      className="size-full cursor-grab resize-none bg-transparent text-base leading-snug placeholder:text-[#141414]/45 focus:outline-none active:cursor-grabbing"
                    />
                  ) : note.text}
                </div>
              ))}

              <svg aria-hidden viewBox={`0 0 ${WIDTH} ${HEIGHT}`} fill="none" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute inset-0 size-full">
                {strokes.map(({ id, color: pigment, points }) => (
                  <path key={id} d={strokePath(points)} stroke={ink(pigment)} strokeWidth={6} />
                ))}
              </svg>
            </div>
          </ScaleToFit>
        </div>
      </div>

      <div role="toolbar" aria-label="Canvas tools" className="absolute bottom-4 left-1/2 flex h-12 -translate-x-1/2 items-center gap-0.5 overflow-clip rounded-2xl bg-[color-mix(in_oklab,var(--color-primary-50)_12%,var(--color-primary-950))] px-1.5 sm:bottom-5 sm:gap-1 sm:px-2">
        <button
          type="button"
          aria-label="Move notes"
          aria-pressed={tool === "select"}
          onClick={() => setPicked("select")}
          className={cn("grid size-9 cursor-pointer place-items-center rounded-[10px] text-primary-200 transition-colors", FOCUS, tool === "select" ? "bg-primary-50/12 text-primary-50" : "hover:bg-primary-50/6")}
        >
          <BrowserCursor aria-hidden className="size-5" />
        </button>
        <ArtTool kind="pen" label="Draw" pressed={tool === "pen"} onClick={() => setPicked("pen")} />
        <ArtTool kind="sticky" label="Add a note" onClick={addNote} />
        <span aria-hidden className="mx-1.5 hidden h-6 w-px bg-primary-50/12 sm:block" />
        {COLORS.map((option) => (
          <button
            key={option}
            type="button"
            aria-label={`Draw in ${option}`}
            aria-pressed={tool === "pen" && option === color}
            onClick={() => {
              setColor(option);
              setPicked("pen");
            }}
            className={cn("grid h-9 w-6 cursor-pointer place-items-center rounded-lg sm:w-8", FOCUS)}
          >
            <span
              style={{ background: ink(option) }}
              className={cn("size-4 rounded-full outline-2 outline-offset-2 transition-[outline-color]", tool === "pen" && option === color ? "outline-primary-50/80" : "outline-transparent")}
            />
          </button>
        ))}
        <span aria-hidden className="mx-1.5 hidden h-6 w-px bg-primary-50/12 sm:block" />
        <button
          type="button"
          aria-label="Undo"
          disabled={!added.length}
          onClick={undo}
          className={cn("grid size-9 cursor-pointer place-items-center rounded-[10px] text-primary-200 transition-[background-color,opacity] enabled:hover:bg-primary-50/6 disabled:cursor-default disabled:opacity-35", FOCUS)}
        >
          <Undo aria-hidden className="size-4.5" />
        </button>
      </div>
    </FlatCard>
  );
}

/** A tool drawn as the thing itself, standing a little taller while it is in use. */
function ArtTool({ kind, label, pressed, onClick }: { kind: "pen" | "sticky"; label: string; pressed?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        artwork.artwork, "relative flex h-12 w-10 cursor-pointer justify-center rounded-lg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#fff]",
        "sm:w-12 [&>svg]:transition-transform [&>svg]:duration-200 [&>svg]:motion-reduce:transition-none",
        pressed ? "[&>svg]:-translate-y-2" : "hover:[&>svg]:-translate-y-1.5"
      )}
    >
      <ToolArtwork kind={kind} />
    </button>
  );
}
