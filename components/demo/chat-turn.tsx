import { ArrowUp, Clipboard, Fork, Microphone } from "@/components/icons";
import { cn } from "@/lib/utils";

export function UserTurn({
  children,
  fromVoice = false,
  className,
}: {
  children: React.ReactNode;
  fromVoice?: boolean;
  className?: string;
}) {
  return (
    <div className="ml-auto flex max-w-[80%] flex-col items-end gap-1">
      {fromVoice && (
        <span className="flex items-center gap-1 text-[9px] text-primary-400">
          <Microphone className="size-2.5" />
          Sent from voice conversation
        </span>
      )}
      <div className={cn("rounded-2xl bg-primary-900/50 px-3 py-2 text-[11px] leading-relaxed text-primary-200", className)}>
        {children}
      </div>
    </div>
  );
}

export function AgentTurn({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-[10px] leading-5 text-primary-200", className)}>{children}</p>;
}

/** A collapsed run of tool calls: up to three of its kinds, then a summary. */
export function ToolGroup({ icons, summary }: { icons: React.ReactNode; summary: string }) {
  return (
    <div className="flex items-center gap-1 text-[10px] text-primary-400">
      <span className="flex items-center gap-1">{icons}</span>
      <span className="truncate">{summary}</span>
      <ArrowUp className="size-2.5 shrink-0 rotate-90" />
    </div>
  );
}

/** Duration and the copy/fork actions under a finished reply. A chat that lives on another Mac can't be forked. */
export function TurnMeta({ duration, fork = true }: { duration: string; fork?: boolean }) {
  return (
    <div className="flex items-center gap-2 text-[10px] text-primary-400">
      <span>{duration}</span>
      <span>·</span>
      <Clipboard className="size-3" />
      {fork && <Fork className="size-3 rotate-90" />}
    </div>
  );
}
