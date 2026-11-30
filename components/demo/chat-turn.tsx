import { Microphone } from "@/components/icons";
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
