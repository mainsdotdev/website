"use client";

import { memo, useEffect, useReducer } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Shine } from "@/components/demo/spinners";
import { DownloadPill } from "@/components/download-pill";
import {
  Bolt,
  BrowserCursor,
  ChevronDown,
  Edit,
  Gmail,
  Goal,
  Gpt,
  Linear,
  Plus,
  Read,
} from "@/components/icons";
import { ImageGenerationLoader } from "@/components/image-generation-loader";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { FADE_IN_UP } from "@/lib/animations";
import { cn } from "@/lib/utils";
import dunes from "@/public/demos/dunes-at-night.webp";

/*
 * The home page's statement, after Raycast's keyboard: one familiar object
 * that fades out before the edge of the page, beside a quiet line and a way to
 * get the app. Here it's the app's composer. A request is typed and sent, and
 * what comes of it goes by just above, dimmed: a code change, an image, work
 * across apps, and the Mac itself.
 */

// ─── What gets asked ─────────────────────────────────────────────────────────

type IconType = React.FC<React.SVGProps<SVGSVGElement>>;
type Mention = { name: string; Icon: IconType; className?: string };

const GMAIL: Mention = { name: "Gmail", Icon: Gmail };
const LINEAR: Mention = { name: "Linear", Icon: Linear, className: "text-[#8b95f0]" };

type Scene = {
  prompt: readonly (string | Mention)[];
  /** The answer, in order. Each item joins the chat on its beat; beat 1 is the request itself. */
  answer: readonly { at: number; render: (beat: number) => React.ReactNode }[];
  /** How long each beat lasts, in ms, from the finished prompt (beat 0) to the hold at the end. */
  beats: readonly number[];
};

const SCENES: readonly Scene[] = [
  {
    prompt: ["Make checkout retries safe. A timeout shouldn’t charge anyone twice."],
    answer: [
      { at: 2, render: () => <Step Icon={Read}>Read 4 files, searched the code</Step> },
      { at: 3, render: () => <Diff /> },
      { at: 4, render: () => <Reply>Retries now reuse the order’s key, so a second try can’t charge again. All 14 tests pass.</Reply> },
    ],
    beats: [650, 800, 1100, 1300, 3000],
  },
  {
    prompt: ["Now an image for the launch page. Dunes at night, with a warm horizon."],
    answer: [
      { at: 2, render: (beat) => <GeneratedImage ready={beat >= 3} /> },
      { at: 4, render: () => <Reply>Here’s a first one. I kept the sky empty for the headline.</Reply> },
    ],
    beats: [650, 600, 2600, 1300, 3000],
  },
  {
    prompt: ["Find this week’s billing complaints in ", GMAIL, " and file each one in ", LINEAR, "."],
    answer: [
      { at: 2, render: (beat) => <Step Icon={Gmail} running={beat === 2}>Searched Gmail, 3 threads</Step> },
      { at: 3, render: () => <Issues /> },
      { at: 4, render: () => <Reply>Three issues, each linked to its thread.</Reply> },
    ],
    beats: [650, 700, 1500, 1500, 3000],
  },
  {
    prompt: ["Go through onboarding in the iPhone Simulator and find where it breaks."],
    answer: [
      { at: 2, render: (beat) => <Screen step={Math.min(beat - 2, 2)} running={beat < 5} /> },
      { at: 5, render: () => <Reply>It stops at the email step: the keyboard covers Continue.</Reply> },
    ],
    beats: [650, 700, 1500, 1500, 1600, 3000],
  },
];

/** A mention is typed out as `@name`, then becomes its chip. */
const segmentLength = (segment: string | Mention) =>
  typeof segment === "string" ? segment.length : segment.name.length + 2;

const PROMPT_LENGTHS = SCENES.map(({ prompt }) => prompt.reduce((total, segment) => total + segmentLength(segment), 0));

const TYPE_MS = 32;
const BEFORE_TYPING_MS = 900;

// ─── The run of the chat ─────────────────────────────────────────────────────

type Turn = { id: number; scene: number; beat: number };
type State = { turns: readonly Turn[]; typed: number };
type Action = { type: "type" | "beat" | "next" };

/** Enough finished turns to fill the space above the composer. */
const TURNS_KEPT = 3;

const lastBeat = (scene: number) => SCENES[scene].beats.length - 1;

/** Opens mid-conversation, so there's something above the composer from the start. */
const INITIAL: State = {
  turns: [
    { id: 0, scene: 2, beat: lastBeat(2) },
    { id: 1, scene: 3, beat: lastBeat(3) },
    { id: 2, scene: 0, beat: 0 },
  ],
  typed: 0,
};

function reducer(state: State, action: Action): State {
  const turn = state.turns[state.turns.length - 1];
  switch (action.type) {
    case "type":
      return { ...state, typed: state.typed + 1 };
    case "beat":
      return { ...state, turns: [...state.turns.slice(0, -1), { ...turn, beat: turn.beat + 1 }] };
    case "next": {
      const next = { id: turn.id + 1, scene: (turn.scene + 1) % SCENES.length, beat: 0 };
      return { turns: [...state.turns.slice(-TURNS_KEPT), next], typed: 0 };
    }
  }
}

export function ComposerSection() {
  const reducedMotion = usePrefersReducedMotion();
  const { ref, visible } = useInView(0.3, "0px", false);
  const [{ turns, typed }, dispatch] = useReducer(reducer, INITIAL);
  const { scene, beat } = turns[turns.length - 1];
  const playing = visible && !reducedMotion;

  useEffect(() => {
    if (!playing) return;
    const typing = beat === 0 && typed < PROMPT_LENGTHS[scene];
    const wait = !typing ? SCENES[scene].beats[beat] : typed === 0 ? BEFORE_TYPING_MS : TYPE_MS;
    const action: Action = typing ? { type: "type" } : beat < lastBeat(scene) ? { type: "beat" } : { type: "next" };
    const timer = setTimeout(() => dispatch(action), wait);
    return () => clearTimeout(timer);
  }, [playing, scene, beat, typed]);

  return (
    <section aria-labelledby="composer-title" className="overflow-x-clip pt-28 pb-16 sm:pt-36 sm:pb-24">
      <div className="mx-auto grid max-w-[84rem] grid-cols-1 gap-12 px-4 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:items-center lg:gap-14 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <motion.div {...FADE_IN_UP}>
          <h2 id="composer-title" className="max-w-[19rem] text-2xl leading-tight tracking-tight">
            <span className="block text-primary-50">Say what you need.</span>
            <span className="block text-primary-500">Then get back to what you were doing.</span>
          </h2>
          <div className="mt-8 flex empty:hidden">
            <DownloadPill />
          </div>
        </motion.div>

        <div
          ref={ref}
          role="img"
          aria-label="The Mains composer. Requests are typed one after another, and the answers go by above it: a code change, a generated image, issues opened from email, and a run through an app on the Mac."
          className="min-w-0 select-none"
        >
          <div aria-hidden className="-mr-4 mask-r-from-88% mask-r-to-100% sm:-mr-8 sm:mask-r-from-60% lg:mask-r-from-65%">
            <Transcript turns={turns} settled={reducedMotion} />
            <Composer scene={scene} typed={beat === 0 && !reducedMotion ? typed : 0} />
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── The composer ────────────────────────────────────────────────────────────

/** The column the chat and the prompt keep to, so they end about where the composer starts to fade. */
const COLUMN = "max-w-[calc(100%-1rem)] px-5 sm:max-w-[27rem] sm:px-6 xl:max-w-[29rem] xl:px-7";

/** Fine grain. The fade spans only a dozen shades, which would otherwise show as stripes. */
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  1.4 0 0 0 -0.45"/></filter><rect width="160" height="160" filter="url(#n)"/></svg>'
)}")`;

function Composer({ scene, typed }: { scene: number; typed: number }) {
  return (
    <div className="relative rounded-[1.5rem] bg-primary-50/5">
      <span className="absolute inset-0 rounded-[inherit] opacity-7" style={{ backgroundImage: GRAIN }} />
      <div className={cn(COLUMN, "min-h-[5.25rem] pt-4 text-[0.9375rem] leading-normal text-primary-50 sm:min-h-[4.25rem] sm:pt-5")}>
        {typed > 0 ? (
          <>
            <Prompt scene={scene} typed={typed} />
            <span className="ml-0.5 inline-block h-[1.1em] w-0.5 translate-y-[0.2em] rounded-full bg-primary-100" />
          </>
        ) : (
          <span className="text-primary-500">Ask a follow-up, @ to mention, / for commands</span>
        )}
      </div>
      <div className="flex items-center gap-4 px-5 pt-3 pb-4 text-primary-300 sm:px-6 sm:pb-5 xl:px-7">
        <Plus className="size-4" />
        <span className="flex items-center gap-1.5 text-[0.8125rem]">
          <Gpt className="size-4" />
          GPT 6.3 Astra
          <ChevronDown className="size-3 text-primary-500" fill="currentColor" />
        </span>
        <Bolt className="size-4" />
        <Goal className="size-4" />
      </div>
    </div>
  );
}

function Prompt({ scene, typed = Infinity }: { scene: number; typed?: number }) {
  let start = 0;
  return SCENES[scene].prompt.map((segment, index) => {
    const shown = typed - start;
    const length = segmentLength(segment);
    start += length;
    if (shown <= 0) return null;
    if (typeof segment === "string") return <span key={index}>{segment.slice(0, shown)}</span>;
    if (shown < length) return <span key={index} className="text-primary-400">{`@${segment.name}`.slice(0, shown)}</span>;
    const { Icon, name, className } = segment;
    return (
      <span key={index} className="inline-flex items-baseline gap-[0.3em] whitespace-nowrap">
        <Icon className={cn("size-[0.85em] self-center", className)} />
        {name}
      </span>
    );
  });
}

// ─── The chat above it ───────────────────────────────────────────────────────

/** Newest at the bottom; each arrival pushes the rest up and out through the fade. */
const Transcript = memo(function Transcript({ turns, settled }: { turns: readonly Turn[]; settled: boolean }) {
  return (
    <div className="flex h-[17rem] flex-col justify-end overflow-hidden mask-t-from-35% mask-t-to-100% sm:h-[19rem] xl:h-[21rem]">
      <AnimatePresence initial={false}>
        {turns.flatMap(({ id, scene, beat: reached }) => {
          const beat = settled ? lastBeat(scene) : reached;
          const items = [{ at: 1, render: () => <Request scene={scene} /> }, ...SCENES[scene].answer];
          return items.flatMap(({ at, render }) =>
            beat >= at ? [
              <motion.div
                key={`${id}-${at}`}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ transition: { duration: 0 } }}
                transition={{ duration: settled ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
                className={cn(COLUMN, "shrink-0 text-sm leading-relaxed text-primary-400")}
              >
                <div className="pb-4">{render(beat)}</div>
              </motion.div>,
            ] : []
          );
        })}
      </AnimatePresence>
    </div>
  );
});

function Request({ scene }: { scene: number }) {
  return (
    <div className="ml-auto w-fit max-w-[85%] rounded-2xl bg-primary-50/4 px-3.5 py-2 text-primary-300">
      <Prompt scene={scene} />
    </div>
  );
}

function Reply({ children }: { children: React.ReactNode }) {
  return <p className="max-w-sm text-primary-300">{children}</p>;
}

function Step({ Icon, running = false, children }: { Icon: IconType; running?: boolean; children: string }) {
  return (
    <div className="flex items-center gap-2 text-primary-500">
      <Icon className="size-3.5 shrink-0" />
      {running ? <Shine className="min-w-0">{children}</Shine> : <span className="truncate">{children}</span>}
    </div>
  );
}

function Diff() {
  return (
    <div className="max-w-xs overflow-hidden rounded-xl bg-primary-50/3 pt-2.5 pb-3">
      <div className="flex items-center gap-2 px-3.5 pb-2 text-[0.8125rem] text-primary-400">
        <Edit className="size-3.5" />
        payment-retry.ts
        <span className="ml-auto text-emerald-500/80">+18</span>
        <span className="text-red-400/70">−4</span>
      </div>
      <pre className="font-mono text-xs leading-6 text-primary-400">
        <span className="block bg-red-500/6 px-3.5">- const key = randomUUID();</span>
        <span className="block bg-emerald-500/7 px-3.5 text-primary-300">+ const key = order.idempotencyKey;</span>
      </pre>
    </div>
  );
}

function GeneratedImage({ ready }: { ready: boolean }) {
  return (
    <div className="relative aspect-3/2 w-full max-w-[17rem] overflow-hidden rounded-xl bg-primary-50/3">
      {!ready && (
        <div className="absolute inset-0 flex scale-[0.52] items-center justify-center">
          <ImageGenerationLoader />
        </div>
      )}
      <Image
        src={dunes}
        alt=""
        sizes="17rem"
        className={cn(
          "size-full object-cover transition-[opacity,filter,scale] duration-1200 ease-out motion-reduce:transition-none",
          ready ? "opacity-85" : "scale-105 opacity-0 blur-lg"
        )}
      />
    </div>
  );
}

const ISSUES = [
  ["PAY-212", "Charged twice"],
  ["PAY-213", "Missing receipt"],
  ["PAY-214", "Card won’t save"],
] as const;

function Issues() {
  return (
    <div className="max-w-xs rounded-xl bg-primary-50/3 px-3.5 py-2">
      {ISSUES.map(([id, title]) => (
        <div key={id} className="flex items-center gap-2.5 py-1 text-[0.8125rem]">
          <Linear className="size-3.5 shrink-0 text-[#8b95f0]" />
          <span className="shrink-0 text-primary-500 tabular-nums">{id}</span>
          <span className="truncate text-primary-300">{title}</span>
        </div>
      ))}
    </div>
  );
}

const SCREEN_STEPS = ["Open Simulator", "Tap Get started", "Type an email"] as const;
/** Where the agent's cursor rests at each step, in % of the screen. */
const CURSOR = [
  { left: "72%", top: "70%" },
  { left: "50%", top: "80%" },
  { left: "63%", top: "50%" },
] as const;

/** The Mac, with a phone in the Simulator and the agent's cursor at work. */
function Screen({ step, running }: { step: number; running: boolean }) {
  return (
    <div>
      <Step Icon={BrowserCursor} running={running}>{`Computer use · ${SCREEN_STEPS[step]}`}</Step>
      <div className="relative mt-2.5 aspect-16/9 w-full max-w-[17rem] overflow-hidden rounded-xl bg-primary-50/3">
        <div className="absolute inset-x-[31%] top-[12%] -bottom-4 overflow-hidden rounded-2xl bg-primary-50/6">
          <div className={cn("transition-opacity duration-500", step === 2 && "opacity-0")}>
            <span className="absolute top-[22%] left-1/2 size-9 -translate-x-1/2 rounded-xl bg-primary-50/10" />
            <span className="absolute top-[50%] left-1/2 h-1.5 w-16 -translate-x-1/2 rounded-full bg-primary-50/12" />
            <span className="absolute top-[57%] left-1/2 h-1.5 w-11 -translate-x-1/2 rounded-full bg-primary-50/7" />
          </div>
          <div className={cn("transition-opacity duration-500", step < 2 && "opacity-0")}>
            <span className="absolute top-[18%] left-[10%] h-1.5 w-12 rounded-full bg-primary-50/12" />
            <span className="absolute inset-x-[10%] top-[29%] flex h-6 items-center rounded-lg bg-primary-50/8 px-1.5 text-[0.5625rem] text-primary-300">
              ada@acme.dev
            </span>
          </div>
          <span className="absolute inset-x-[14%] bottom-[18%] h-6 rounded-full bg-primary-50/16" />
          {/* The keyboard comes up over the button, which is what the reply reports. */}
          <div
            className={cn(
              "absolute inset-x-0 bottom-0 grid h-[46%] grid-cols-6 content-start gap-1 bg-[color-mix(in_oklab,var(--color-primary-50)_12%,var(--color-primary-950))] p-1.5 transition-transform duration-500 ease-out motion-reduce:transition-none",
              step < 2 && "translate-y-full"
            )}
          >
            {Array.from({ length: 18 }, (_, index) => (
              <span key={index} className="h-2.5 rounded-[3px] bg-primary-50/9" />
            ))}
          </div>
        </div>
        <motion.span
          className="absolute"
          initial={false}
          animate={CURSOR[step]}
          transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
        >
          <BrowserCursor className="size-5 text-[#f0a37c]" />
        </motion.span>
      </div>
    </div>
  );
}
