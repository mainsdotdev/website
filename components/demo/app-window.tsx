import { CHAT_TABS, type ChatTabId } from "@/components/demo/chat-tabs-data";
import { DevChrome } from "@/components/demo/dev-window-chrome";
import { ScaleToFit } from "@/components/demo/scale-to-fit";
import { SplitPaneGroup, SplitProvider, SplitStage, SplitTray, type SplitPaneSpec } from "@/components/demo/split-panes";
import { DailyPlanChat, DinnerPlanChat, ImageChat } from "@/components/demo/voice-chats";
import { WorkSplitSidebar } from "@/components/demo/work-split-sidebar";
import { Codex } from "@/components/icons";
import { cn } from "@/lib/utils";

/**
 * A scaled replica of the Mains 1.2 window in Work mode, used in the Work
 * page's hero: the glass rail, the Work sidebar of projects and their chats,
 * and the voice chat split beside the chats it handed work to. "Open chat"
 * and the sidebar pour a minimized chat back out of the title bar.
 */

const CODEX_ICON = <Codex className="size-3 shrink-0 text-primary-100" />;

/** A chat's column inside its pane, at the measure the app caps it to. */
function ChatBody({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto flex min-h-0 w-full max-w-160 flex-1 flex-col px-7">{children}</div>;
}

const CONTENT: Record<ChatTabId, { weight: number; chat: React.ReactNode }> = {
  voice: { weight: 1.35, chat: <DailyPlanChat /> },
  dinner: { weight: 1, chat: <DinnerPlanChat /> },
  image: { weight: 1, chat: <ImageChat /> },
};

const SPLIT_PANES: SplitPaneSpec[] = CHAT_TABS.map(({ id, title }) => ({
  id,
  title,
  icon: CODEX_ICON,
  weight: CONTENT[id].weight,
  thumb: "chat",
  content: <ChatBody>{CONTENT[id].chat}</ChatBody>,
}));

/** The size the mockup is drawn at; ScaleToFit fits it to the container. */
const DESIGN_WIDTH = 1152;
const DESIGN_HEIGHT = 684;

export function AppWindow({ className, autoplay = false }: { className?: string; autoplay?: boolean }) {
  return (
    <ScaleToFit
      designWidth={DESIGN_WIDTH}
      designHeight={DESIGN_HEIGHT}
      // Below `lg` the whole window is a picture: at that scale its controls
      // are too small to hit, and its scroll area would swallow page swipes.
      className={cn("pointer-events-none lg:pointer-events-auto", className)}
    >
      <div className="relative h-full w-full bg-primary-950">
        <div
          role="group"
          aria-label="The Mains desktop app in a Codex voice chat, split beside the chat it handed the dinner plan to"
          className={cn(
            // `text-left` is load-bearing: the hero centers its column, and an
            // app window that inherits that centering stops looking like an app.
            "absolute inset-0 overflow-hidden text-left text-primary-200 select-none glass-outline",
          )}
        >
          {/* The voice chat and the dinner plan side by side; the wallpaper
              chat waits in the title bar until "Open chat" pours it out. */}
          <SplitProvider panes={SPLIT_PANES} initialVisible={["voice", "dinner"]} autoplay={autoplay ? "image" : undefined}>
            <DevChrome title={<SplitPaneGroup />} actions={<SplitTray />} sidebar={<WorkSplitSidebar />}>
              <SplitStage className="mr-1 mb-1 flex-1" />
            </DevChrome>
          </SplitProvider>
        </div>
      </div>
    </ScaleToFit>
  );
}
