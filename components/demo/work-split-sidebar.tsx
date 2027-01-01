"use client";

import { CHAT_TABS, type ChatTabId } from "@/components/demo/chat-tabs-data";
import { useFocusedPane, useOpenPane } from "@/components/demo/split-panes";
import { WorkSidebarPanel, type WorkSidebarChat } from "@/components/demo/work-sidebar";

const chat = (id: ChatTabId, age: string): WorkSidebarChat => ({
  id,
  title: CHAT_TABS.find((tab) => tab.id === id)!.title,
  age,
});

/** Empty projects are expanded; absent ones are collapsed. */
const PROJECT_CHATS: Record<string, WorkSidebarChat[]> = {
  "Trips & Things": [],
  "Kitchen Notes": [chat("dinner", "2m")],
  "Visual Works": [chat("image", "1m")],
  "Living Room": [chat("voice", "now")],
};

/** The Work sidebar beside the split: a chat row opens its pane. */
export function WorkSplitSidebar() {
  const openPane = useOpenPane();
  const focused = useFocusedPane();
  return <WorkSidebarPanel projectChats={PROJECT_CHATS} active={focused} onOpen={openPane} />;
}
