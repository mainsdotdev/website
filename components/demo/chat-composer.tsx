import { ArrowUp, ChevronDown, Gpt, Microphone, Plus, Shield, VoiceWave } from "@/components/icons";

/** The model and permission pickers of the voice chats' composer. */
const VOICE_CHAT_CONTROLS = (
  <>
    <span className="flex shrink-0 items-center gap-1 text-[10px]">
      <Gpt className="size-3" />
      <span className="text-primary-50">GPT 6.3 Astra</span>
      <span className="text-primary-400 @max-xs:hidden">Medium</span>
      <ChevronDown className="size-2.5 text-primary-400" fill="currentColor" />
    </span>

    <span className="flex shrink-0 items-center gap-1 text-[10px] text-amber-500">
      <Shield className="size-3" />
      <span className="@max-xs:hidden">Full Access</span>
      <ChevronDown className="size-2.5" fill="currentColor" />
    </span>
  </>
);

/**
 * The workspace composer, tracking the app's `RichInputForm` + `InputToolbar`.
 * While a call is live the primary button is Stop; in an idle Codex chat with
 * nothing typed, it is Start voice chat. Agents without voice (`none`) keep
 * Send, dimmed until something is typed. The microphone beside it is Dictate,
 * or Mute during a call.
 * `controls` are the pickers after the attach button; it's a container, so
 * they can drop their labels in a narrow pane. A `running` turn shows Stop in
 * the primary button's place.
 */
export function Composer({
  voice,
  controls = VOICE_CHAT_CONTROLS,
  placeholder = "Ask a follow-up, @ to mention, / for commands",
  leading = <Plus className="size-3 shrink-0" />,
}: {
  voice: "live" | "idle" | "running" | "none";
  controls?: React.ReactNode;
  placeholder?: string;
  /** The first control, before the pickers: Add, as the app leads with. */
  leading?: React.ReactNode;
}) {
  return (
    <div className="@container mb-4 shrink-0 rounded-[18px] pb-1.5 glass-card bg-primary-900/20">
      <div className="relative pt-1 pr-16 pb-0.5 pl-3.5">
        <span className="block truncate text-[10px] text-primary-400">{placeholder}</span>
        <kbd className="absolute top-2 right-2 px-1 py-0.5 font-sans text-[8px] text-primary-200">
          ⌘ ⇧ P to focus
        </kbd>
      </div>

      <div className="flex items-center justify-between gap-2 px-2 pt-3">
        <div className="ml-1 flex min-w-0 items-center gap-2.5 pr-2 text-primary-200">
          {leading}
          {controls}
        </div>

        <span className="flex shrink-0 items-center gap-2">
          <Microphone className="size-3.5 text-primary-300" />
          {voice === "idle" ? (
            <span
              aria-label="Start voice chat"
              className="flex size-5 items-center justify-center rounded-full bg-primary-50 text-primary-950"
            >
              <VoiceWave className="size-3" />
            </span>
          ) : voice === "none" ? (
            <span
              aria-label="Send"
              className="flex size-5 items-center justify-center rounded-full bg-primary-50 text-primary-950 opacity-70"
            >
              <ArrowUp className="size-3" />
            </span>
          ) : (
            <span
              aria-label={voice === "live" ? "End voice chat" : "Stop"}
              className="flex size-5 items-center justify-center rounded-full bg-primary-50"
            >
              <span className="size-1.5 rounded-[2px] bg-primary-950" />
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
