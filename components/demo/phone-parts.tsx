import { cn } from "@/lib/utils";

/* Pieces of the iPhone app's screens, in iOS points. */

/** The app's Liquid Glass on a black screen: a dark fill with a faint lit rim. */
export function Glass({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center bg-[#1e1e1e] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06),inset_0_1px_1px_rgb(255_255_255/0.08)]",
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusBar({ recording = false }: { /** The microphone is on. */ recording?: boolean }) {
  return (
    <div aria-hidden className="absolute inset-x-0 top-3.5 flex h-11.5 items-center justify-between pr-9.5 pl-13">
      <span className="text-[17px] font-semibold tracking-tight">9:41</span>
      {recording && <span className="absolute top-1.5 right-29.5 size-1.25 rounded-full bg-[#e08a3c]" />}
      <span className="flex items-center gap-1.75">
        <svg viewBox="0 0 20 13" className="h-3.25" fill="currentColor">
          <rect x="0" y="8.5" width="3.6" height="4.5" rx="1.1" />
          <rect x="5.4" y="6" width="3.6" height="7" rx="1.1" />
          <rect x="10.8" y="3" width="3.6" height="10" rx="1.1" />
          <rect x="16.2" y="0" width="3.6" height="13" rx="1.1" />
        </svg>
        <svg viewBox="0 0 18 13" className="h-3.5" fill="currentColor">
          <path d="M9 2.4c2.5 0 4.8 1 6.5 2.6l1.2-1.3A11.2 11.2 0 0 0 9 .6 11.2 11.2 0 0 0 1.3 3.7L2.5 5A9.3 9.3 0 0 1 9 2.4Zm0 3.6c1.5 0 2.9.6 3.9 1.5l1.3-1.3A7.4 7.4 0 0 0 9 4.2c-2 0-3.8.8-5.2 2l1.3 1.3C6.1 6.6 7.5 6 9 6Zm0 3.6c.6 0 1.1.2 1.5.5L9 11.7 7.5 10.1c.4-.3.9-.5 1.5-.5Z" />
        </svg>
        <span className="flex items-center gap-px">
          <span className="h-3.25 w-6.5 rounded-[4.5px] bg-[#fff]" />
          <span className="h-1 w-0.5 rounded-r-full bg-[#fff]/60" />
        </span>
      </span>
    </div>
  );
}
