"use client";

import { useLayoutEffect, useRef } from "react";
import { type ChatTabId } from "@/components/demo/chat-tabs-data";
import { useOpenPane } from "@/components/demo/split-panes";

/** The delegated-chat card's button: pours that chat out as a split pane. */
export function OpenChatButton({ chat }: { chat: ChatTabId }) {
  const openPane = useOpenPane();

  return (
    <button
      type="button"
      onClick={() => openPane?.(chat)}
      className="shrink-0 cursor-pointer rounded-full bg-primary-800 px-2.5 py-1 text-[9px] font-medium text-primary-200 transition-colors hover:bg-primary-500"
    >
      Open chat
    </button>
  );
}

/**
 * A chat's scroll area, parked at the bottom when it opens — the way a live
 * session sits, with its history above the fold to scroll back through.
 */
export function ChatScroll({ children }: { children: React.ReactNode }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

  return (
    <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto noscrollbar">
      {children}
    </div>
  );
}
