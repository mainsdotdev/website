"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Composer } from "@/components/demo/chat-composer";
import { AgentTurn, ToolGroup, TurnMeta, UserTurn } from "@/components/demo/chat-turn";
import { CLAUDE_ICON, CODEX_ICON, SidebarHeader, WindowTitle } from "@/components/demo/dev-window-chrome";
import { Shine, SquareSpinner } from "@/components/demo/spinners";
import { WorkAccordion } from "@/components/demo/work-accordion";
import { WindowFrame } from "@/components/demo/work-window";
import {
  Bash,
  Bolt,
  Bridge,
  ChevronDown,
  ClaudeMark,
  Edit,
  Glob,
  Gmail,
  Goal,
  Gpt,
  Lock,
  Picture,
  Read,
  Web,
} from "@/components/icons";
import { cn } from "@/lib/utils";

/*
 * The app's Work chats as Bridge shows them: the same list on every Mac, a
 * mark on the ones that live on another, and the app's `ReplicaComposerBar`
 * where the composer would be in those. The transcripts are laid out like any
 * other chat: a finished turn folds its steps over the answer, and a running
 * one lists them, ending with what the agent is up to.
 */

export type MacName = "MacBook Pro" | "Mac mini" | "iMac";

type IconComponent = React.FC<React.SVGProps<SVGSVGElement>>;

/** What the agent says between its tool calls, or a run of those calls. */
type Step = string | { icons: readonly IconComponent[]; summary: string };

export type BridgeChat = {
  title: string;
  agent: "claude" | "codex";
  /** The Mac it runs on. */
  on: MacName;
  ask: string;
  steps: readonly Step[];
  toolCalls: number;
  answer: string;
  duration: string;
};

const AGENTS = {
  claude: {
    icon: CLAUDE_ICON,
    // Voice chats and goals are Codex's.
    voice: "none",
    controls: (
      <span className="flex shrink-0 items-center gap-1 text-[10px] text-primary-50">
        <ClaudeMark className="size-3 text-[#d97757]" />
        <span>
          Sonnet 5.5 <span className="text-primary-400">Medium</span>
        </span>
        <ChevronDown className="size-2.5 text-primary-400" fill="currentColor" />
      </span>
    ),
  },
  codex: {
    icon: CODEX_ICON,
    voice: "idle",
    controls: (
      <>
        <span className="flex shrink-0 items-center gap-1 text-[10px] text-primary-50">
          <Gpt className="size-3" />
          <span>
            GPT 6.3 Astra <span className="text-primary-400">Medium</span>
          </span>
          <ChevronDown className="size-2.5 text-primary-400" fill="currentColor" />
        </span>
        <Bolt className="size-3 shrink-0" />
        <Goal className="size-3 shrink-0" />
      </>
    ),
  },
} as const;

export const BRIDGE_CHATS: readonly BridgeChat[] = [
  {
    title: "Sort the photo library",
    agent: "claude",
    on: "Mac mini",
    ask: "Sort the summer photos by place, and set the blurry ones aside.",
    steps: [
      "I’ll check where each photo was taken, then give every place its own folder.",
      { icons: [Glob, Bash], summary: "Looked for files, ran commands" },
      "1,130 of the 1,204 photos have a location, in Lisbon, Porto, or Coimbra. I’ll move those first.",
      { icons: [Bash], summary: "Ran commands" },
      "Every place has its folder now. Next, the blurry ones.",
      { icons: [Picture, Bash], summary: "Viewed 46 images, ran a command" },
    ],
    toolCalls: 54,
    answer:
      "All sorted: 318 photos in Lisbon, 402 in Porto, and 410 in Coimbra. I set 41 blurry ones aside, and the 74 without a place are in their own folder, so you can go through them.",
    duration: "4m 28s",
  },
  {
    title: "Compare bike racks",
    agent: "codex",
    on: "MacBook Pro",
    ask: "Which of these three racks fits two bikes with wide tires?",
    steps: [
      "I’ll open the three product pages and compare how wide a tire each one takes.",
      { icons: [Web], summary: "Read pages" },
    ],
    toolCalls: 3,
    answer: "Only the second one. Its trays take tires up to 7.5 cm, and the other two stop at 5.5.",
    duration: "31s",
  },
  {
    title: "Find the slow test",
    agent: "codex",
    on: "iMac",
    ask: "One of the tests takes most of the time. Which one is it?",
    steps: [
      "I’ll time the whole suite, then read the one that stands out.",
      { icons: [Bash, Read], summary: "Read a file, ran a command" },
    ],
    toolCalls: 2,
    answer: "It’s the checkout test. It waits ten seconds for an email that never comes.",
    duration: "1m 12s",
  },
  {
    title: "Reply to the landlord",
    agent: "claude",
    on: "MacBook Pro",
    ask: "Write a short reply. The kitchen tap still drips.",
    steps: ["Let me find their last email first.", { icons: [Gmail], summary: "Used the Gmail integration" }],
    toolCalls: 2,
    answer:
      "“Thanks for sending someone on Monday. The kitchen tap still drips, so could they come by once more?”",
    duration: "18s",
  },
  {
    title: "Clean up the downloads",
    agent: "claude",
    on: "Mac mini",
    ask: "Go through Downloads and tell me what I can delete.",
    steps: [
      "I’ll look at what’s in there. I won’t delete anything yet.",
      { icons: [Glob, Bash], summary: "Looked for files, ran commands" },
    ],
    toolCalls: 4,
    answer:
      "Of the 366 files, 58 are installers. Those are safe to delete, and they take up most of the space. I haven’t removed anything yet.",
    duration: "42s",
  },
];

/** The chat still going, and how it goes: a step every few seconds, and what it's on meanwhile. */
const RUNNING = BRIDGE_CHATS[0];
const STARTED_S = 252;
const STARTED_STEPS = 3;
const STEP_S = 4;
const ACTIVITY = [
  "Moving photos into their folders",
  "Checking that nothing was left behind",
  "Looking for blurry photos",
  "Setting the blurry ones aside",
] as const;
/** Ends at the chat's `duration`. */
export const BRIDGE_RUN_S = ACTIVITY.length * STEP_S;

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

function StepRow({ step }: { step: Step }) {
  if (typeof step === "string") return <AgentTurn>{step}</AgentTurn>;
  return (
    <ToolGroup
      icons={step.icons.map((Icon, index) => <Icon key={index} className="size-3 shrink-0" />)}
      summary={step.summary}
    />
  );
}

function foldLabel({ steps, toolCalls }: BridgeChat) {
  const messages = steps.filter((step) => typeof step === "string").length;
  return `${messages} ${messages === 1 ? "message" : "messages"} · ${toolCalls} tool calls`;
}

export function BridgeWindow({ mac, chat, seconds, onOpen }: {
  /** The Mac you are sitting at. */
  mac: MacName;
  chat: BridgeChat;
  /** How long the running chat has been going since it came into view. */
  seconds: number;
  onOpen: (chat: BridgeChat) => void;
}) {
  const running = seconds < BRIDGE_RUN_S;
  const live = chat === RUNNING && running;
  const beat = Math.floor(seconds / STEP_S);
  const remote = chat.on !== mac;
  const agent = AGENTS[chat.agent];

  return (
    <WindowFrame
      title={<WindowTitle icon={agent.icon}>{chat.title}</WindowTitle>}
      sidebar={
        <div className="flex min-w-0 flex-1 flex-col pr-2 pb-2">
          <SidebarHeader mode="work" />
          <div className="mt-2 flex items-center gap-2 rounded-lg px-1.5 py-1 text-[10px] text-primary-100">
            <Edit className="size-3" />
            New chat
            <span className="ml-auto text-[9px] text-primary-400">⌘N</span>
          </div>
          <p className="mt-3 px-1.5 py-1 text-[10px] font-medium text-primary-500">Recents</p>
          {BRIDGE_CHATS.map((other) => (
            <button
              key={other.title}
              type="button"
              aria-pressed={other === chat}
              onClick={() => onOpen(other)}
              className={cn(
                "relative flex h-6.5 cursor-pointer items-center gap-1.5 rounded-lg px-1.5 text-left text-[10px] focus-visible:outline-1 focus-visible:outline-primary-400",
                other === chat ? "bg-primary-50/5 text-primary-50 glass-outline" : "text-primary-100 hover:bg-primary-50/5"
              )}
            >
              {other === RUNNING && running && <SquareSpinner className="size-2.5 text-[#d97757]" />}
              {AGENTS[other.agent].icon}
              <span className="min-w-0 flex-1 truncate">{other.title}</span>
              <motion.span
                initial={false}
                animate={other.on === mac ? { opacity: 0, scale: 0.6 } : { opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className={cn("grid size-4.5 shrink-0 place-items-center rounded-md bg-primary-800/50", other.on === mac && "absolute right-1.5")}
              >
                <Bridge aria-hidden className="size-3 text-emerald-400" />
              </motion.span>
            </button>
          ))}
        </div>
      }
    >
      <div className="mx-auto flex min-h-0 w-full max-w-120 flex-1 flex-col">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={chat.title}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pt-7 pb-5 noscrollbar"
          >
            <UserTurn>{chat.ask}</UserTurn>
            {live ? (
              <>
                {chat.steps.slice(0, STARTED_STEPS + beat).map((step, index) => (
                  <motion.div
                    key={index}
                    initial={index >= STARTED_STEPS ? { opacity: 0, y: 6 } : false}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <StepRow step={step} />
                  </motion.div>
                ))}
                <Shine className="w-fit max-w-full text-[10px] leading-5">{ACTIVITY[beat]}</Shine>
              </>
            ) : (
              <>
                <WorkAccordion label={foldLabel(chat)}>
                  {chat.steps.map((step, index) => <StepRow key={index} step={step} />)}
                </WorkAccordion>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-2.5">
                  <AgentTurn>{chat.answer}</AgentTurn>
                  <TurnMeta duration={chat.duration} fork={!remote} />
                </motion.div>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* The composer and the bar that takes its place share a spot, resting on the same line. */}
        <div className="grid shrink-0 items-end">
          <AnimatePresence initial={false}>
            <motion.div
              key={remote ? chat.on : `here-${chat.agent}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="min-w-0 [grid-area:1/1]"
            >
              {remote ? (
                <div className="mb-4 flex items-center gap-2.5 rounded-[18px] bg-primary-900/20 py-2.5 pr-2.5 pl-3.5 glass-card">
                  <Lock aria-hidden className="size-3 shrink-0 text-primary-500" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[10px] font-medium text-primary-100">Read-only · runs on {chat.on}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[9px] text-primary-400 tabular-nums">
                      {live ? <SquareSpinner className="size-2 text-[#d97757]" /> : <span className="size-1.25 rounded-full bg-emerald-400" />}
                      {live ? `Running · ${clock(STARTED_S + seconds)}` : "Online"}
                    </p>
                  </div>
                  <span className="rounded-lg bg-primary-50 px-2.5 py-1.5 text-[10px] font-medium text-primary-950">
                    Continue with remote control
                  </span>
                </div>
              ) : (
                <Composer voice={live ? "running" : agent.voice} controls={agent.controls} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </WindowFrame>
  );
}
