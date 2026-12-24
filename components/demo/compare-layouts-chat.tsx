import { ToolGroup } from "@/components/demo/chat-turn";
import { COMPOSER_ADD } from "@/components/demo/full-access-chat";
import { GenerateSpinner, Shine } from "@/components/demo/spinners";
import { AgentTurn, ChatLayout, Composer, UserTurn } from "@/components/demo/voice-chats";
import { Bash, ChevronDown, ClaudeMark, Glob, Grep, Read } from "@/components/icons";

/**
 * The developer window's second pane: a Claude Code chat in the same
 * workspace, still working while the Codex chat beside it has finished.
 *
 * A server component; only the spinners animate.
 */

const ICON = "size-3 shrink-0";
const CODE = "rounded bg-primary-50/10 px-1 py-0.5 text-[0.9em] text-primary-100";

const COMPOSER_CONTROLS = (
  <>
    <span className="flex shrink-0 items-center gap-1 text-[10px] text-primary-50">
      <ClaudeMark className="size-3 text-[#d97757]" />
      <span>
        Sonnet 5.5 <span className="text-primary-400 @max-xs:hidden">Medium</span>
      </span>
      <ChevronDown className="size-2.5 text-primary-400" fill="currentColor" />
    </span>
    <span className="flex shrink-0 items-center gap-1 text-[10px] text-primary-50">
      <span aria-hidden className="text-[11px] leading-none">∞</span>
      <span className="@max-xs:hidden">Auto</span>
      <ChevronDown className="size-2.5 text-primary-400" fill="currentColor" />
    </span>
  </>
);

export function CompareLayoutsChat() {
  return (
    <ChatLayout footer={<Composer voice="running" leading={COMPOSER_ADD} controls={COMPOSER_CONTROLS} />}>
      <UserTurn>
        Compare the two Floating Chat layouts: docked under the toolbar, and floating at the
        bottom right. Check what each covers at 1280 and 1440 wide, then recommend one.
      </UserTurn>

      <AgentTurn>
        Both layouts live in <code className={CODE}>floating-chat.tsx</code> behind its{" "}
        <code className={CODE}>placement</code> prop. I&apos;ll render each at both widths and
        compare what the chat covers.
      </AgentTurn>
      <ToolGroup
        icons={<><Read className={ICON} /><Grep className={ICON} /><Glob className={ICON} /></>}
        summary="Read files, searched the code"
      />
      <AgentTurn>
        At 1280, the docked layout hides the page&apos;s sticky header and the first row of
        results. The floating one covers only the pagination, which scrolls clear.
      </AgentTurn>
      <ToolGroup icons={<Bash className={ICON} />} summary="Captured 4 screenshots" />

      <div className="flex items-center gap-1.5 text-[10px] text-primary-400">
        <GenerateSpinner />
        <Shine className="min-w-0">Checking scroll behavior at 1440…</Shine>
        <span className="ml-auto shrink-0 tabular-nums">2m 41s</span>
      </div>
    </ChatLayout>
  );
}
