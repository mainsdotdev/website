import { AtlasPagePane } from "@/components/demo/atlas-page-pane";
import { BrowserPanel, type BrowserPage } from "@/components/demo/browser-panel";
import { CompareLayoutsChat } from "@/components/demo/compare-layouts-chat";
import { DiffStat } from "@/components/demo/diff-stat";
import { FullAccessChat } from "@/components/demo/full-access-chat";
import { CLAUDE_ICON, CODEX_ICON, DevChrome, WindowTitle, sidebarProjects } from "@/components/demo/dev-window-chrome";
import { PrFlowColumn, PrFlowDialog, PrFlowProvider, SessionPanelToggle } from "@/components/demo/pr-flow";
import { ScaleToFit } from "@/components/demo/scale-to-fit";
import { SessionPanel } from "@/components/demo/session-panel";
import { SplitPaneGroup, SplitProvider, SplitStage, SplitTray, type SplitPaneSpec } from "@/components/demo/split-panes";
import { MainsStroke, Page, TerminalPanel, Web } from "@/components/icons";
import { cn } from "@/lib/utils";

/**
 * The developer page's replica of the Mains window, after the app's 1.2
 * layout: the Mains mark over a floating glass rail, a sidebar of projects
 * and their chats, and the Code workspace split into side-by-side panes — a
 * finished Codex chat beside a Claude Code chat that is still working, with
 * a browser tab and an Atlas page minimized to the title bar. Panes fold in
 * and out with the app's genie effect, up to three at a time.
 *
 * With `sessionPanel`, the window shows the Codex chat alone, with the
 * session panel open to create a pull request.
 */

const MAIN_CHAT = "Confirm Full Access modal";
const SIDE_CHAT = "Compare Floating Chat layouts";

const PROJECTS = sidebarProjects("mains", [
  { title: MAIN_CHAT, icon: CODEX_ICON, age: "6m", active: true },
  { title: SIDE_CHAT, icon: CLAUDE_ICON, running: true },
  { title: "Compact from the context meter", icon: CODEX_ICON, age: "2h" },
  { title: "Playbook webhook retries", icon: CLAUDE_ICON, age: "1d" },
]);

/** The workspace a chat runs in, pinned to the top right of its surface. */
function WorkspaceChip() {
  return (
    <span className="absolute top-2 right-2 z-10 flex items-center gap-1 rounded-lg bg-(--demo-content) px-1.5 py-1 text-[9px] text-primary-100 glass-outline">
      <MainsStroke className="size-2.5 text-(--color-accent,var(--color-blue-400))" />
      <span>
        mains<span className="text-primary-400">/feat/atlas</span>
      </span>
      <DiffStat additions={228} deletions={7} className="font-mono text-[8px]" />
    </span>
  );
}

/** The developer home page, as the browser pane's page. */
const DEV_PAGE: BrowserPage = {
  light: "/demos/browser-mains-dev.webp",
  dark: "/demos/browser-mains-dev.webp",
  alt: "The mains.dev developer home page open in a Mains browser pane",
  width: 1600,
  height: 985,
};

/** A chat pane's body: the workspace chip over a centered transcript. */
function ChatBody({ children }: { children: React.ReactNode }) {
  return (
    <>
      <WorkspaceChip />
      <div className="mx-auto flex min-h-0 w-full max-w-160 flex-1 flex-col px-7 pt-5">{children}</div>
    </>
  );
}

const SPLIT_PANES: SplitPaneSpec[] = [
  {
    id: "codex",
    title: MAIN_CHAT,
    icon: CODEX_ICON,
    weight: 1.35,
    thumb: "chat",
    content: <ChatBody><FullAccessChat /></ChatBody>,
  },
  {
    id: "claude",
    title: SIDE_CHAT,
    icon: CLAUDE_ICON,
    weight: 1,
    thumb: "chat",
    content: <ChatBody><CompareLayoutsChat /></ChatBody>,
  },
  {
    id: "browser",
    title: "Mains — localhost:3000",
    icon: <Web className="size-3 shrink-0 text-primary-200" />,
    weight: 1.1,
    thumb: "browser",
    content: <BrowserPanel url="http://localhost:3000/" page={DEV_PAGE} className="rounded-none" />,
  },
  {
    id: "atlas",
    title: "Mains 1.2 release notes",
    icon: <Page className="size-3 shrink-0 text-primary-200" />,
    weight: 1,
    thumb: "page",
    content: <AtlasPagePane />,
  },
];

/** The size the mockup is drawn at; ScaleToFit fits it to the container. */
const DESIGN_WIDTH = 1152;
const DESIGN_HEIGHT = 684;

/**
 * The content surface adds right padding when the session panel is open.
 */
const CONTENT_COLUMN =
  "relative mr-1 mb-1 flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl bg-(--demo-content) pl-11";

export function DevAppWindow({
  className,
  sessionPanel = false,
  designHeight = DESIGN_HEIGHT,
  autoplay = false,
}: {
  className?: string;
  /**
   * Once loaded and in view, fold the Claude chat into the title bar and
   * bring it back, to show the split's minimize. The hero's window only.
   */
  autoplay?: boolean;
  /** Open the session panel on Create pull request, beside the chat. */
  sessionPanel?: boolean;
  /** 648 draws it at 16:9, to fill a video-shaped frame. */
  designHeight?: number;
}) {
  const chrome = (content: React.ReactNode) =>
    sessionPanel ? (
      <DevChrome
        projects={PROJECTS}
        title={<WindowTitle icon={CODEX_ICON}>{MAIN_CHAT}</WindowTitle>}
        actions={
          <>
            {/* Filled while the session panel is open, as in the app. */}
            <SessionPanelToggle />
            <TerminalPanel className="size-3.5" />
          </>
        }
      >
        {content}
      </DevChrome>
    ) : (
      <DevChrome projects={PROJECTS} title={<SplitPaneGroup />} actions={<SplitTray />}>
        {content}
      </DevChrome>
    );

  return (
    <ScaleToFit
      designWidth={DESIGN_WIDTH}
      designHeight={designHeight}
      // Below `lg` the whole window is a picture: at that scale its controls
      // are too small to hit, and its scroll area would swallow page swipes.
      className={cn("pointer-events-none lg:pointer-events-auto", className)}
    >
      <div className="relative h-full w-full bg-primary-950">
        <div
          role="group"
          aria-label={
            sessionPanel
              ? "The Mains desktop app with the session panel open to create a pull request from a Codex chat"
              : "The Mains desktop app with a finished Codex chat and a running Claude Code chat side by side"
          }
          // `text-left` is load-bearing: the hero centers its column.
          className="absolute inset-0 overflow-hidden text-left text-primary-200 select-none glass-outline"
        >
          {sessionPanel ? (
            // The pull request flow: the panel's form grows into the dialog,
            // which is drawn over the whole window from its root.
            <PrFlowProvider>
              {chrome(
                <PrFlowColumn className={CONTENT_COLUMN} panel={<SessionPanel />}>
                  <div className="mx-auto flex min-h-0 w-full max-w-160 flex-1 flex-col">
                    <FullAccessChat />
                  </div>
                </PrFlowColumn>
              )}
              <PrFlowDialog />
            </PrFlowProvider>
          ) : (
            // Two chats open; the browser tab and the Atlas page wait in the
            // title bar until a click pours them back out.
            <SplitProvider panes={SPLIT_PANES} initialVisible={["codex", "claude"]} autoplay={autoplay ? "browser" : undefined}>
              {chrome(<SplitStage className="mr-1 mb-1 flex-1" />)}
            </SplitProvider>
          )}
        </div>
      </div>
    </ScaleToFit>
  );
}
