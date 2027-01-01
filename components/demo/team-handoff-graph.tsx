import { motion } from "framer-motion";
import { SquareSpinner } from "@/components/demo/spinners";
import { AssistantSteps, Bell, Chat, Check, ChevronDown, Layers } from "@/components/icons";
import ClockPlay from "@/components/icons/clock-play";
import Condition from "@/components/icons/condition";
import DocumentSparkle from "@/components/icons/document-sparkle";
import { cn } from "@/lib/utils";

export const HANDOFF_TITLE = "Team handoff";
const CARD_WIDTH = 180;
const CARD_HEIGHT = 86;
const CARD_HEADER = 20;
const PORT_Y = CARD_HEIGHT / 2;
const PORT_RADIUS = 3.5;
const ARROW_LEAD = 8;
const ARROW_LENGTH = 5.5;
const ARROW_HALF_HEIGHT = 2.75;
const IDLE_EDGE = "#9b9996";
const ROUTE_PORTS = { Blocked: 22, Update: 43, Quiet: 64 };

const STEP_STYLES = {
  entry: { title: "Entry", Icon: ClockPlay, color: "text-sky-400" },
  mate: { title: "Mate", Icon: AssistantSteps, color: "text-emerald-400" },
  condition: { title: "Condition", Icon: Condition, color: "text-violet-400" },
  run: { title: "Run", Icon: Chat, color: "text-sky-400" },
  output: { title: "Output", Icon: DocumentSparkle, color: "text-rose-400" },
};

// Team handoff from Desktop's Playbook library, fitted to the web demo canvas.
const STEPS = {
  morning: { kind: "entry", x: 18, y: 133, description: "Weekdays at 9:00 AM", detail: "Morning priorities" },
  plan: { kind: "mate", x: 235, y: 133, description: "Prepare the morning handoff. Check assigned tasks due today and unresolved blockers. Include owners, deadlines and source links. Report missing access explicitly. If you verified that nothing needs attention, say so.", detail: "Morning Mate" },
  evening: { kind: "entry", x: 18, y: 311, description: "Weekdays at 5:00 PM", detail: "Evening recap" },
  recap: { kind: "mate", x: 235, y: 311, description: "Prepare the evening handoff. Check today’s completed tasks, open blockers and work carrying over to tomorrow. Include owners and source links. Report missing access explicitly. If you verified there are no changes, say so.", detail: "Evening Mate" },
  route: { kind: "condition", x: 452, y: 222, description: "Choose Blocked first if a task is blocked, overdue or missing an owner, or the Mate could not check its sources. Choose Update for verified priorities or progress. Choose Quiet only for a verified empty handoff.", detail: "Agent decision" },
  alert: { kind: "output", x: 669, y: 133, description: "In-app notification", detail: "Team handoff needs attention" },
  summary: { kind: "run", x: 669, y: 311, description: "Write a short handoff for the next shift using only the Mate’s report. Preserve the morning or evening label, owners, deadlines and source links. End with the next action.", detail: "Codex" },
  page: { kind: "output", x: 886, y: 311, description: "Atlas page", detail: HANDOFF_TITLE },
} as const;

type StepId = keyof typeof STEPS;

const EDGES: ReadonlyArray<readonly [from: StepId, to: StepId, output?: keyof typeof ROUTE_PORTS]> = [
  ["morning", "plan"],
  ["evening", "recap"],
  ["plan", "route"],
  ["recap", "route"],
  ["route", "alert", "Blocked"],
  ["route", "summary", "Update"],
  ["summary", "page"],
];

function portPosition(id: StepId, side: "input" | "output", offset = PORT_Y) {
  const step = STEPS[id];
  return {
    x: step.x + (side === "output" ? CARD_WIDTH : 0),
    y: step.y + CARD_HEADER + offset,
  };
}

const CONNECTIONS = EDGES.map(([from, to, port]) => {
  const start = portPosition(from, "output", port ? ROUTE_PORTS[port] : PORT_Y);
  const end = portPosition(to, "input");
  const startX = start.x + PORT_RADIUS;
  const joinX = end.x - PORT_RADIUS - ARROW_LEAD;
  const mid = (startX + joinX) / 2;

  return {
    from,
    to,
    start,
    curve: `M ${startX} ${start.y} C ${mid} ${start.y}, ${mid} ${end.y}, ${joinX} ${end.y}`,
    color: port === "Blocked" ? "#fcd34d" : "#6ee7b7",
  };
});

const INPUTS = Array.from(new Set(CONNECTIONS.map(({ to }) => to)), (id) => ({
  id,
  ...portPosition(id, "input"),
}));
const SOCKETS = [
  ...INPUTS,
  ...CONNECTIONS.map(({ start }) => start),
  portPosition("route", "output", ROUTE_PORTS.Quiet),
];

export const HANDOFF_ENTRIES = ["morning", "evening"] as const;
export type HandoffEntry = (typeof HANDOFF_ENTRIES)[number];

export const HANDOFF_RUNS = {
  morning: {
    label: STEPS.morning.detail,
    schedule: STEPS.morning.description,
    path: ["morning", "plan", "route", "alert"],
    result: "Notification sent · Team handoff needs attention",
    Icon: Bell,
  },
  evening: {
    label: STEPS.evening.detail,
    schedule: STEPS.evening.description,
    path: ["evening", "recap", "route", "summary", "page"],
    result: "Team handoff saved to Atlas",
    Icon: DocumentSparkle,
  },
} as const satisfies Record<HandoffEntry, { label: string; schedule: string; path: readonly StepId[]; result: string; Icon: typeof DocumentSparkle }>;

const HANDOFF_STEP_TIMING: Record<StepId, { label: string; delay: number }> = {
  morning: { label: "Starting morning priorities…", delay: 420 },
  evening: { label: "Starting evening recap…", delay: 420 },
  plan: { label: "Mate is checking priorities and blockers…", delay: 1250 },
  recap: { label: "Mate is reviewing the day’s progress…", delay: 1250 },
  route: { label: "Checking whether the handoff needs attention…", delay: 800 },
  alert: { label: "Sending a notification…", delay: 650 },
  summary: { label: "Writing the next shift’s handoff…", delay: 1100 },
  page: { label: "Saving the handoff to Atlas…", delay: 680 },
};

export function getHandoffProgress(entry: HandoffEntry, elapsed: number) {
  const sample = HANDOFF_RUNS[entry];
  const path: readonly StepId[] = sample.path;
  let stepEnd = 0;
  const stepIndex = path.findIndex((step) => {
    stepEnd += HANDOFF_STEP_TIMING[step].delay;
    return elapsed < stepEnd;
  });
  const complete = stepIndex < 0;

  return {
    entry,
    path,
    stepIndex: complete ? path.length : stepIndex,
    nextAt: complete ? Infinity : stepEnd,
    complete,
    status: complete ? sample.result : HANDOFF_STEP_TIMING[path[stepIndex]].label,
  };
}

const groups = [
  { entry: "morning", y: 101, color: "border-orange-400/30 bg-orange-400/4 text-orange-400" },
  { entry: "evening", y: 279, color: "border-blue-400/30 bg-blue-400/4 text-blue-400" },
] as const;

export function TeamHandoffGraph({
  progress, reducedMotion,
}: {
  progress: readonly ReturnType<typeof getHandoffProgress>[];
  reducedMotion: boolean;
}) {
  const connections = CONNECTIONS.map((edge) => ({
    ...edge,
    active: progress.some(({ path, stepIndex }) => {
      const index = path.indexOf(edge.to);
      return index > 0 && index <= stepIndex && path[index - 1] === edge.from;
    }),
  }));
  const activeInputs = new Map(connections.filter(({ active }) => active).map(({ to, color }) => [to, color]));

  return (
    <div className="relative h-[427px] w-[1088px] shrink-0">
      <p className="absolute top-0 left-[18px] w-[180px] rounded-xs bg-[#c8ad73] p-2.5 text-[10px] leading-snug text-[#17131a] shadow-sm">
        Assign both Mates and choose a Run model. Set the Agent Condition model in Settings → Playbooks. Try either Entry from Run before enabling the schedule.
      </p>

      {groups.map(({ entry, y, color }) => (
        <div
          key={entry}
          className={cn("absolute left-0 flex h-[142px] w-[432px] items-start gap-1.5 rounded-2xl border px-3 py-2 text-[11px] font-medium", color)}
          style={{ top: y }}
        >
          <Layers aria-hidden className="size-3.5" />
          <span className="text-primary-300">{HANDOFF_RUNS[entry].label}</span>
        </div>
      ))}

      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible" fill="none">
        {connections.map(({ from, to, curve, active, color }) => (
          <g key={`${from}-${to}`} strokeWidth={1.4} strokeLinecap="round">
            <path d={curve} stroke={IDLE_EDGE} />
            {active && (
              <motion.path
                d={curve}
                stroke={color}
                initial={reducedMotion ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: reducedMotion ? 0 : 0.4 }}
              />
            )}
          </g>
        ))}
        {INPUTS.map(({ id, x, y }) => {
          // Incoming curves share one straight segment and arrow at each socket.
          const tipX = x - PORT_RADIUS;
          const baseX = tipX - ARROW_LENGTH;
          const color = activeInputs.get(id);

          return (
            <g
              key={id}
              className={cn("motion-safe:transition-colors motion-safe:duration-[80ms]", color && "motion-safe:delay-[320ms]")}
              style={{ color: color ?? IDLE_EDGE }}
            >
              <path d={`M ${tipX - ARROW_LEAD} ${y} H ${baseX + 1}`} stroke="currentColor" strokeWidth={1.4} />
              <path d={`M ${baseX} ${y - ARROW_HALF_HEIGHT} L ${tipX} ${y} L ${baseX} ${y + ARROW_HALF_HEIGHT} Z`} fill="currentColor" />
            </g>
          );
        })}
      </svg>

      <ol>
        {(Object.keys(STEPS) as StepId[]).map((id) => {
          const { kind, x, y, description, detail } = STEPS[id];
          const { title, Icon, color } = STEP_STYLES[kind];
          const running = progress.some(({ path, stepIndex }) => path[stepIndex] === id);
          const done = !running && progress.some(({ path, stepIndex }) => {
            const index = path.indexOf(id);
            return index >= 0 && index < stepIndex;
          });
          return (
            <li key={id} aria-busy={running || undefined} className="absolute" style={{ left: x, top: y, width: CARD_WIDTH }}>
              <div className="flex items-center gap-1.5 px-0.5 text-[11px] font-medium text-primary-100" style={{ height: CARD_HEADER }}>
                <Icon aria-hidden className={cn("size-3.5", color)} />
                {id === "morning" ? "Entry 1" : id === "evening" ? "Entry 2" : title}
                {running && <SquareSpinner className="ml-auto size-2.5" />}
                {done && <Check aria-label="Completed" className="ml-auto size-3 text-emerald-300" />}
                {kind === "entry" && !running && !done && <span className="ml-auto text-[9px] font-normal text-primary-400">Draft schedule</span>}
              </div>
              <div className={cn(
                "relative flex flex-col justify-center gap-1 rounded-[13px] border bg-[#121017] p-1.5 text-[10px] leading-snug text-primary-100 transition-colors motion-reduce:transition-none",
                running ? "border-emerald-300/55" : "border-primary-50/10",
              )} style={{ height: CARD_HEIGHT }}>
                {kind === "condition" ? (
                  <>
                    <span className="pl-1 text-[9px] text-primary-400">{detail}</span>
                    <p className="line-clamp-4 w-[71%] pl-1" title={description}>{description}</p>
                  </>
                ) : kind === "entry" ? (
                  <p className="px-1 font-medium tabular-nums">{description}</p>
                ) : (
                  <>
                    <div className="rounded-lg bg-white/5 px-2 py-1.5">
                      <p className="line-clamp-3" title={description}>{description}</p>
                    </div>
                    <span className="flex items-center justify-between gap-1 px-2 text-[9px] text-primary-300">
                      {detail}
                      {kind !== "output" && <ChevronDown aria-hidden className="size-2.5" />}
                    </span>
                  </>
                )}
              </div>
              {kind === "condition" && Object.entries(ROUTE_PORTS).map(([port, top]) => (
                <span key={port} className="absolute right-2.5 -translate-y-1/2 text-[9px] text-primary-400" style={{ top: CARD_HEADER + top }}>
                  {port}
                </span>
              ))}
            </li>
          );
        })}
      </ol>
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
        {SOCKETS.map(({ x, y }) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={PORT_RADIUS} fill="#a7a4a0" stroke="#121017" />
        ))}
      </svg>
    </div>
  );
}
