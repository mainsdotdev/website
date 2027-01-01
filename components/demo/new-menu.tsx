"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { AssistantSteps, Bash, Chat, Compass, Globe, Playbooks, Plus, Search } from "@/components/icons";
import { cn } from "@/lib/utils";

/**
 * The title bar's New button and the menu it opens. In the app this is a
 * native AppKit popover: a search field, a grid of things to start, then
 * recent items, with the same icons as the app's `menuIcons`. It pops out of the button with the system's spring; the
 * items here are only a picture of it and do nothing.
 */

const CREATE = [
  { label: "New chat", Icon: Chat },
  { label: "Mates", Icon: AssistantSteps },
  { label: "Playbook", Icon: Playbooks },
  { label: "Atlas page", Icon: Globe },
  { label: "Browser", Icon: Compass },
  { label: "Terminal", Icon: Bash },
];

const MATE_AVATAR = (
  <Image src="/mates/terminal-amber.webp" alt="" width={32} height={32} unoptimized className="size-4 shrink-0" />
);

const RECENTS = [
  { title: "Project brief", kind: "Atlas page", icon: <Globe className="size-3.5 shrink-0 text-primary-300" /> },
  { title: "Feedback triage", kind: "Playbook", icon: <Playbooks className="size-3.5 shrink-0 text-primary-300" /> },
  { title: "Fixer", kind: "Mate", icon: MATE_AVATAR },
  { title: "Changelog | Mains", kind: "Browser", icon: <Compass className="size-3.5 shrink-0 text-primary-300" /> },
];

/** NSPopover's open curve: a quick overshoot out of the anchor. */
const POP_EASE = "cubic-bezier(0.34, 1.4, 0.64, 1)";

export function NewButton() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <span ref={rootRef} className="relative z-50 shrink-0">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "flex h-6 cursor-pointer items-center gap-1 rounded-full pr-2.5 pl-2 text-[10px] font-medium text-primary-950 shadow-sm transition-colors",
          open ? "bg-primary-300" : "bg-primary-100 hover:bg-primary-200",
        )}
      >
        <Plus className="size-3" />
        New
      </button>

      <div
        id={menuId}
        role="dialog"
        aria-label="New"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "absolute top-full right-0 mt-2.5 w-68 origin-[calc(100%-1.5rem)_-0.5rem] text-left transition-[opacity,scale] motion-reduce:transition-none",
          open ? "scale-100 opacity-100 duration-300" : "pointer-events-none scale-75 opacity-0 duration-150",
        )}
        style={{ transitionTimingFunction: open ? POP_EASE : "ease-in" }}
      >
        {/* The popover's arrow, pointing back at the button. */}
        <span
          aria-hidden
          className="absolute -top-1.25 right-5 size-2.5 rotate-45 rounded-tl-[3px] border-t border-l border-primary-50/12 bg-[#3a3a3c]"
        />
        <div className="overflow-hidden rounded-[14px] border border-primary-50/12 bg-[#3a3a3c]/96 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.7)] backdrop-blur-xl">
          <div className="p-2">
            <div className="flex h-7 items-center gap-1.5 rounded-full border border-primary-50/10 bg-primary-50/8 px-3 text-[10px] text-primary-400">
              <Search className="size-2.5" />
              Search chats and other items
            </div>
          </div>

          <div className="grid grid-cols-4 gap-y-2.5 px-2 pt-1 pb-3">
            {CREATE.map(({ label, Icon }) => (
              <span key={label} className="flex flex-col items-center gap-1 text-primary-50">
                <Icon className="size-5" />
                <span className="text-[9.5px] font-medium">{label}</span>
              </span>
            ))}
          </div>

          <div className="border-t border-primary-50/10 px-3 pt-2.5 pb-2">
            <p className="mb-1.5 text-[9px] font-medium text-primary-400">Recents</p>
            <div className="flex flex-col gap-2">
              {RECENTS.map(({ title, kind, icon }) => (
                <span key={title} className="flex items-center gap-2">
                  <span className="flex size-4 items-center justify-center">{icon}</span>
                  <span className="min-w-0 flex-1 truncate text-[10px] font-medium text-primary-50">{title}</span>
                  <span className="text-[9px] text-primary-400">{kind}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </span>
  );
}
