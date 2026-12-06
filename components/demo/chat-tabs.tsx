"use client";

import { useLayoutEffect, useRef } from "react";
import { CHAT_TABS, type ChatTabId } from "@/components/demo/chat-tabs-data";
import { useWindowState } from "@/components/demo/window-state";
import { WindowTab } from "@/components/demo/window-tab";
import { Codex } from "@/components/icons";

export function ChatTabStrip() {
  const { activeChat, openChats, setActiveChat } = useWindowState();

  return (
    <div role="tablist" aria-label="Chats" className="flex min-w-0 items-center gap-1">
      {openChats.map((id) => {
        const { title } = CHAT_TABS.find((tab) => tab.id === id)!;
        return (
          <WindowTab
            key={id}
            tab={{ id: `work-chat-tab-${id}`, panelId: `work-chat-panel-${id}` }}
            title={title}
            icon={<Codex className="size-3 shrink-0" />}
            active={id === activeChat}
            onClick={() => setActiveChat(id)}
            className="w-36"
          />
        );
      })}
    </div>
  );
}

/**
 * Shows the selected chat. Each one is rendered on the server and handed in
 * here, so its markdown never reaches the client bundle; only the switch does.
 */
export function ChatPanels({ panels }: { panels: Record<ChatTabId, React.ReactNode> }) {
  const { activeChat } = useWindowState();
  return (
    <div
      role="tabpanel"
      id={`work-chat-panel-${activeChat}`}
      aria-labelledby={`work-chat-tab-${activeChat}`}
      className="flex min-h-0 flex-1 flex-col"
    >
      {panels[activeChat]}
    </div>
  );
}

/** The delegated-chat card's button: opens that chat in its tab. */
export function OpenChatButton({ chat }: { chat: ChatTabId }) {
  const { openChat } = useWindowState();

  return (
    <button
      type="button"
      onClick={() => openChat(chat)}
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
