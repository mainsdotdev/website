"use client";

import { DevChrome, WindowTitle } from "@/components/demo/dev-window-chrome";
import { WorkSidebarPanel } from "@/components/demo/work-sidebar";
import { Codex } from "@/components/icons";
import { cn } from "@/lib/utils";

export { WORK_PROJECTS } from "@/components/demo/work-projects";

/**
 * The Mains 1.2 window's frame, for any Work-mode surface: the title bar
 * (window controls, the title, actions and New), the glass rail and a
 * sidebar beside an opaque content card. The callers fill in the title, the
 * sidebar and the content.
 */
export function WindowFrame({
  title,
  actions,
  activeLabel,
  voiceSlot,
  sidebar,
  contentClassName,
  children,
}: {
  /** The window's title; usually a `WindowTitle`. */
  title?: React.ReactNode;
  /** The title bar's icons, left of New. */
  actions?: React.ReactNode;
  /** The rail's current destination. */
  activeLabel?: string;
  voiceSlot?: React.ReactNode;
  /** The sidebar panel beside the rail; without one it is collapsed. */
  sidebar?: React.ReactNode;
  contentClassName?: string;
  /** The content card's contents. */
  children: React.ReactNode;
}) {
  return (
    <div className="relative h-full w-full bg-primary-950">
      <div className="absolute inset-0 overflow-hidden text-left text-primary-200 select-none glass-outline">
        <DevChrome title={title} actions={actions} sidebar={sidebar} activeLabel={activeLabel} voiceSlot={voiceSlot}>
          <div
            className={cn(
              "relative mr-1 mb-1 flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl bg-(--demo-content)",
              contentClassName,
            )}
          >
            {children}
          </div>
        </DevChrome>
      </div>
    </div>
  );
}

/** A Work-mode chat window: one Codex chat, filed under Recents once it exists. */
export function WorkWindow({
  tabTitle,
  recents,
  children,
}: {
  /** The chat on screen; highlighted in Recents when it is there. */
  tabTitle: string;
  /** Chats in Recents, newest first, as the app lists them. */
  recents: string[];
  /** The content card's contents. */
  children: React.ReactNode;
}) {
  return (
    <WindowFrame
      title={<WindowTitle icon={<Codex className="size-3 shrink-0 text-primary-200" />}>{tabTitle}</WindowTitle>}
      sidebar={
        <WorkSidebarPanel
          recents={recents.map((title) => ({ id: title, title, age: title === tabTitle ? "now" : undefined }))}
          active={tabTitle}
        />
      }
    >
      {children}
    </WindowFrame>
  );
}
