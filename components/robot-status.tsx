import { Check } from "@/components/icons";
import type { RobotState } from "@/lib/robots/motion";
import { cn } from "@/lib/utils";

/** The mark the app puts on a Mate's avatar for what it's doing. Sized in `em`. */
export function RobotStatus({ state, className }: { state: RobotState; className?: string }) {
  const mark = {
    queued: "size-[0.62em] border-[0.11em] border-primary-500",
    thinking: "size-[0.62em] bg-[#3b82f6]",
    replying: "h-[0.8em] w-[1.4em] bg-[#3b82f6]",
    waiting: "size-[1.2em] rounded-bl-[0.2em] bg-[#3b82f6]",
    done: "size-[1.2em] bg-[#168451]",
    failed: "size-[1.2em] bg-[#c53829]",
  }[state as string];
  if (!mark) return null;

  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center rounded-full text-[#fff]", mark, className)}>
      {state === "waiting" && <span className="text-[0.8em] leading-none font-semibold">?</span>}
      {state === "failed" && <span className="text-[0.8em] leading-none font-semibold">!</span>}
      {state === "done" && <Check className="size-[0.8em] [&_path]:[stroke-width:3]" />}
      {state === "replying" && (
        <span className="size-[0.17em] rounded-full bg-current shadow-[-0.33em_0_currentColor,0.33em_0_currentColor]" />
      )}
    </span>
  );
}
