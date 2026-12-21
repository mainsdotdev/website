import { GoLesson } from "@/components/demo/go-lesson";
import { ChromeTitleBar, SIDEBAR_WIDTH, WindowTitle } from "@/components/demo/dev-window-chrome";
import { GlassNavigationRail } from "@/components/demo/navigation-rail";
import { ScaleToFit } from "@/components/demo/scale-to-fit";
import { Composer, TurnMeta, UserTurn } from "@/components/demo/voice-chats";
import { WorkSidebarPanel } from "@/components/demo/work-sidebar";
import { ArrowUp, Bolt, ChevronDown, Codex, Document, Gallery, Goal, Menu, Web } from "@/components/icons";
import { OrbFlightSlot } from "@/components/orb-flight";
import { cn } from "@/lib/utils";

const GO_CHAT = { id: "go", title: "Learn To Play Go", age: "now" };

const CONTROLS = (
  <>
    <span className="flex items-center gap-1 text-[10px]">
      <Codex className="size-3" />
      <span className="text-primary-50">GPT 6.3 Astra</span>
      <span className="text-primary-400">Extra High</span>
      <ChevronDown className="size-2.5 text-primary-400" fill="currentColor" />
    </span>
    <Bolt className="size-3 text-primary-400" />
    <Goal className="size-3 text-primary-400" />
    <span className="flex items-center gap-1.5 text-[10px] text-primary-400">
      <span aria-hidden className="flex -space-x-1">
        {['bg-blue-500', 'bg-red-500', 'bg-green-500'].map((tint) => <span key={tint} className={cn("flex size-3.5 items-center justify-center rounded border border-primary-950 text-white", tint)}><Document className="size-2" /></span>)}
      </span>
      Plugins
    </span>
  </>
);

/** Visualize renders a working lesson directly in a Mains Work conversation. */
export function VisualizeDemo({ className }: { className?: string }) {
  return (
    <ScaleToFit designWidth={1152} designHeight={648} className={cn("pointer-events-none lg:pointer-events-auto", className)}>
      <div role="group" aria-label="Mains Work teaching Go with an interactive Visualize lesson" className="relative flex h-full flex-col overflow-hidden bg-(--demo-chrome) text-left text-primary-200 select-none">
        <ChromeTitleBar
          sidebar
          title={<WindowTitle icon={<Codex className="size-3 shrink-0 text-primary-100" />}>{GO_CHAT.title}</WindowTitle>}
          actions={<><Menu className="size-3.5" /><Web className="size-3.5" /></>}
        />
        <div className="flex min-h-0 flex-1">
          <aside className={cn("flex shrink-0", SIDEBAR_WIDTH)}>
            <GlassNavigationRail voiceSlot={<OrbFlightSlot stop="case-visualize" className="mb-2 size-5" />} />
            <WorkSidebarPanel projectChats={{ "Rabbit Hole": [GO_CHAT] }} active={GO_CHAT.id} />
          </aside>

          <div className="mr-1 mb-1 flex min-w-0 flex-1 flex-col rounded-2xl bg-(--demo-content) px-8">
            <div className="mx-auto flex min-h-0 w-full max-w-136 flex-1 flex-col">
              <div className="min-h-0 flex-1 overflow-y-auto pt-6 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <UserTurn>
                  <span className="flex items-center gap-1.5">Teach me how to play Go <span className="flex items-center gap-1 text-blue-500"><Gallery className="size-2.5" />Visualize</span></span>
                </UserTurn>
                <div className="mt-4 flex items-center gap-1 pb-1.5 text-[9px] text-primary-500">
                  4 messages · 29 tool calls <ArrowUp className="size-2.5 rotate-90" />
                </div>
                <div className="mt-6"><GoLesson /></div>
                <p className="mt-4 text-[10px] leading-4">Before each move, ask: <strong>“Is one of my groups—or my opponent&apos;s—in atari?”</strong></p>
                <div className="mt-2"><TurnMeta duration="7m 35s" /></div>
              </div>
              <Composer voice="idle" controls={CONTROLS} />
            </div>
          </div>
        </div>
      </div>
    </ScaleToFit>
  );
}
