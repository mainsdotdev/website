"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CLAUDE_ICON, CODEX_ICON, SidebarHeader, WindowTitle } from "@/components/demo/dev-window-chrome";
import { SquareSpinner } from "@/components/demo/spinners";
import { WindowFrame } from "@/components/demo/work-window";
import { ArrowUp, Bridge, Check, Edit, Lock, Plus } from "@/components/icons";
import { cn } from "@/lib/utils";

/*
 * The app's chats as Bridge shows them: the same list on every Mac, a mark on
 * the ones that live on another, and a lock where you would type in those.
 */

export type MacName = "MacBook Pro" | "Mac mini" | "iMac";

export type BridgeChat = {
  title: string;
  icon: React.ReactNode;
  /** The Mac it runs on. */
  on: MacName;
  ask: string;
  done: readonly string[];
  answer: string;
};

export const BRIDGE_CHATS: readonly BridgeChat[] = [
  {
    title: "Sort the photo library",
    icon: CLAUDE_ICON,
    on: "Mac mini",
    ask: "Sort the summer photos by place, and set the blurry ones aside.",
    done: ["Looked at 1,204 photos", "Found where 1,130 of them were taken", "Moved 318 to Lisbon", "Moved 402 to Porto", "Moved 410 to Coimbra", "Set 41 blurry ones aside"],
    answer: "All sorted. The 74 without a place are in their own folder, so you can go through them.",
  },
  {
    title: "Compare bike racks",
    icon: CODEX_ICON,
    on: "MacBook Pro",
    ask: "Which of these three racks fits two bikes with wide tires?",
    done: ["Read 3 product pages"],
    answer: "Only the second one. Its trays take tires up to 7.5 cm, and the other two stop at 5.5.",
  },
  {
    title: "Find the slow test",
    icon: CODEX_ICON,
    on: "iMac",
    ask: "One of the tests takes most of the time. Which one is it?",
    done: ["Ran 212 tests", "Read checkout.test.ts"],
    answer: "It’s the checkout test. It waits ten seconds for an email that never comes.",
  },
  {
    title: "Reply to the landlord",
    icon: CLAUDE_ICON,
    on: "MacBook Pro",
    ask: "Write a short reply. The kitchen tap still drips.",
    done: ["Read their last email"],
    answer: "“Thanks for sending someone on Monday. The kitchen tap still drips, so could they come by once more?”",
  },
  {
    title: "Clean up the downloads",
    icon: CLAUDE_ICON,
    on: "Mac mini",
    ask: "Go through Downloads and tell me what I can delete.",
    done: ["Looked at 366 files", "Found 58 installers"],
    answer: "The installers are safe to delete, and they take up most of the space. I haven’t removed anything yet.",
  },
];

/** The chat still going, and how it goes: a line every few seconds. */
const RUNNING = BRIDGE_CHATS[0];
const STARTED_S = 252;
const STARTED_LINES = 3;
const STEP_S = 4;
export const BRIDGE_RUN_S = (RUNNING.done.length - STARTED_LINES + 1) * STEP_S;

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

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
  const lines = live ? chat.done.slice(0, STARTED_LINES + Math.floor(seconds / STEP_S)) : chat.done;
  const remote = chat.on !== mac;

  return (
    <WindowFrame
      title={<WindowTitle icon={chat.icon}>{chat.title}</WindowTitle>}
      sidebar={
        <div className="flex min-w-0 flex-1 flex-col pr-2 pb-2">
          <SidebarHeader mode="chat" />
          <div className="mt-2 flex items-center gap-2 rounded-lg px-1.5 py-1 text-[10px] text-primary-100">
            <Edit className="size-3" />
            New chat
            <span className="ml-auto text-[9px] text-primary-400">⌘N</span>
          </div>
          <p className="mt-3 px-1.5 py-1 text-[10px] font-medium text-primary-500">Chats</p>
          {BRIDGE_CHATS.map((other) => (
            <button
              key={other.title}
              type="button"
              aria-pressed={other === chat}
              onClick={() => onOpen(other)}
              className={cn(
                "flex h-6.5 cursor-pointer items-center gap-1.5 rounded-lg px-1.5 text-left text-[10px] focus-visible:outline-1 focus-visible:outline-primary-400",
                other === chat ? "bg-primary-50/5 text-primary-50 glass-outline" : "text-primary-100 hover:bg-primary-50/5"
              )}
            >
              {other.icon}
              <span className="min-w-0 flex-1 truncate">{other.title}</span>
              {other === RUNNING && running && other.on === mac && <SquareSpinner className="size-2.5 text-primary-300" />}
              <motion.span
                initial={false}
                animate={other.on === mac ? { opacity: 0, scale: 0.6 } : { opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className={cn("grid size-4.5 shrink-0 place-items-center rounded-md bg-primary-800/50", other.on === mac && "absolute")}
              >
                <Bridge aria-hidden className="size-3 text-emerald-400" />
              </motion.span>
            </button>
          ))}
        </div>
      }
    >
      <div className="mx-auto flex min-h-0 w-full max-w-120 flex-1 flex-col pt-7 pb-4 text-[11px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={chat.title}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="min-h-0 flex-1"
          >
            <p className="ml-auto w-fit max-w-[80%] rounded-2xl bg-primary-900/50 px-3 py-2 leading-relaxed text-primary-100">{chat.ask}</p>
            <div className="mt-5 flex flex-col gap-2.5">
              {lines.map((line, index) => (
                <motion.p
                  key={line}
                  initial={live && index >= STARTED_LINES ? { opacity: 0, y: 6 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 text-primary-400"
                >
                  {live && index === lines.length - 1 ? <SquareSpinner className="size-2.5 text-primary-200" /> : <Check aria-hidden className="size-2.5" />}
                  {line}
                </motion.p>
              ))}
              {!live && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-1.5 leading-relaxed text-primary-100">
                  {chat.answer}
                </motion.p>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="relative h-13 shrink-0 rounded-[18px] bg-primary-900/60">
          <AnimatePresence initial={false}>
            <motion.div
              key={remote ? chat.on : "here"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 flex items-center gap-2.5 pr-2.5 pl-3.5"
            >
              {remote ? (
                <>
                  <Lock aria-hidden className="size-3.5 shrink-0 text-primary-500" />
                  <div className="min-w-0 flex-1 leading-snug">
                    <p className="truncate text-primary-100">Read-only · runs on {chat.on}</p>
                    <p className="flex items-center gap-1.5 text-[9px] text-primary-400 tabular-nums">
                      {live ? <SquareSpinner className="size-2" /> : <span className="size-1.25 rounded-full bg-emerald-400" />}
                      {live ? `Running · ${clock(STARTED_S + seconds)}` : "Online"}
                    </p>
                  </div>
                  <span className="rounded-lg bg-primary-50 px-2.5 py-1.5 text-[10px] font-medium text-primary-950">
                    Continue with remote control
                  </span>
                </>
              ) : (
                <>
                  <Plus aria-hidden className="size-3.5 text-primary-300" />
                  <p className="flex-1 text-primary-500">Ask for a follow-up…</p>
                  <span className={cn("grid size-6.5 place-items-center rounded-full", live ? "bg-primary-50" : "bg-primary-700 text-primary-300")}>
                    {live ? <span className="size-2 rounded-xs bg-primary-950" /> : <ArrowUp className="size-3" />}
                  </span>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </WindowFrame>
  );
}
