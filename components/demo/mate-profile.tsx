import Image from "next/image";
import type { KeyboardEvent } from "react";
import { useId, useRef } from "react";
import type { Mate } from "@/components/demo/mates-demo-data";
import { Chat, Clock, Close, Edit, Maximize, Notes, Task } from "@/components/icons";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "details", label: "Details" },
  { id: "chats", label: "Chats", Icon: Chat },
  { id: "memory", label: "Memory", Icon: Notes },
  { id: "assignments", label: "Assignments", Icon: Task },
  { id: "routines", label: "Routines", Icon: Clock },
] as const;

export type MateProfileTab = (typeof TABS)[number]["id"];

const CARD = "rounded-[0.9rem] glass-card";
const CARD_HEADING = "font-semibold text-primary-100";
const FOCUS = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-400";

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
      <dt className="text-primary-400">{label}</dt>
      <dd className="text-primary-100">{value}</dd>
    </div>
  );
}

function MateDetails({ mate }: { mate: Mate }) {
  return (
    <div className="grid gap-2">
      <div className="flex justify-end" aria-hidden="true">
        <span className="inline-flex items-center gap-1.5 rounded-[0.6rem] bg-[#245ee5] px-2.5 py-1.5 font-medium text-[#fff]">
          <Edit className="size-3" /> Edit
        </span>
      </div>
      <Image src={mate.avatar} width={144} height={144} alt="" unoptimized className="mx-auto size-17 object-contain" />

      <dl className={cn(CARD, "px-3 py-2.5")}>
        <DetailRow label="Team" value={mate.team} />
      </dl>
      <dl className={cn(CARD, "divide-y divide-primary-50/6 px-3 [&>div]:py-2")}>
        <DetailRow label="Space" value="Codex" />
        <DetailRow label="Model" value="GPT 6.3 Astra" />
        <DetailRow label="Effort" value="Medium" />
      </dl>

      <div className={cn(CARD, "px-3 py-2.5")}>
        <h3 className={CARD_HEADING}>Instructions</h3>
        <p className="mt-1.5 leading-relaxed text-primary-200">{mate.instructions}</p>
      </div>

      <details className={CARD}>
        <summary className={cn("flex cursor-pointer list-none items-center gap-2 rounded-[inherit] px-3 py-2.5 [&::-webkit-details-marker]:hidden", FOCUS)}>
          <span className={cn(CARD_HEADING, "mr-auto")}>Skills</span>
          <span className="text-primary-400">{mate.skills.length}</span>
          <Maximize aria-hidden="true" className="size-3 text-primary-400" />
        </summary>
        <ul className="mx-3 flex flex-wrap gap-1.5 border-t border-primary-50/6 pt-2.5 pb-3">
          {mate.skills.map((skill) => (
            <li key={skill} className="rounded-md bg-primary-50/6 px-2 py-1 text-primary-200">{skill}</li>
          ))}
        </ul>
      </details>

      <div className={cn(CARD, "px-3 py-2.5")}>
        <h3 className={CARD_HEADING}>Permissions</h3>
        <dl className="mt-2 grid gap-1.5">
          <DetailRow label="Sandbox or profile" value="Workspace Write" />
          <DetailRow label="Approval policy" value="On request · Provider setting" />
        </dl>
      </div>
      <div className="flex justify-end" aria-hidden="true">
        <span className="rounded-[0.6rem] bg-[#c8382c] px-2.5 py-1.5 font-medium text-[#fff]">Archive mate</span>
      </div>
    </div>
  );
}

export function MateProfile({ mate, activeTab, onTabChange, onClose }: {
  mate: Mate;
  activeTab: MateProfileTab;
  onTabChange: (tab: MateProfileTab) => void;
  onClose: () => void;
}) {
  const profileId = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabIndex = TABS.findIndex((tab) => tab.id === activeTab);
  const tab = TABS[tabIndex];

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number;
    switch (event.key) {
      case "ArrowRight": nextIndex = (index + 1) % TABS.length; break;
      case "ArrowLeft": nextIndex = (index + TABS.length - 1) % TABS.length; break;
      case "Home": nextIndex = 0; break;
      case "End": nextIndex = TABS.length - 1; break;
      default: return;
    }
    event.preventDefault();
    tabs.current[nextIndex]?.focus();
    onTabChange(TABS[nextIndex].id);
  }

  return (
    <aside aria-labelledby={`${profileId}-heading`} className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl bg-(--demo-content) text-left text-[11px]/[1.333]">
      <div className="flex items-start gap-2.5 px-3 pt-4 pb-2.5">
        <Image src={mate.avatar} width={36} height={36} alt="" unoptimized className="size-8 shrink-0 object-contain" />
        <div className="min-w-0 flex-1">
          <h2 id={`${profileId}-heading`} className="text-sm font-semibold text-primary-100">{mate.name}</h2>
          <p className="mt-0.5 text-primary-400">{mate.role}</p>
        </div>
        <button type="button" aria-label="Close mate panel" onClick={onClose} className={cn("grid size-6 shrink-0 cursor-pointer place-items-center rounded-md text-primary-400 hover:bg-primary-50/6 hover:text-primary-100", FOCUS)}>
          <Close aria-hidden="true" className="size-3.5" />
        </button>
      </div>

      <div role="tablist" aria-label="Mate profile" className="flex shrink-0 items-center gap-1 overflow-x-auto px-3 pb-1">
        {TABS.map(({ id, label }, index) => (
          <button
            key={id}
            ref={(button) => { tabs.current[index] = button; }}
            id={`${profileId}-${id}`}
            role="tab"
            type="button"
            aria-selected={id === activeTab}
            aria-controls={`${profileId}-panel`}
            tabIndex={id === activeTab ? 0 : -1}
            onClick={() => onTabChange(id)}
            onKeyDown={(event) => handleTabKey(event, index)}
            className={cn(
              "min-h-6 cursor-pointer rounded-full px-2 whitespace-nowrap transition-colors motion-reduce:transition-none",
              FOCUS,
              id === activeTab ? "bg-primary-50/6 text-primary-100 ring-1 ring-primary-50/9 ring-inset" : "text-primary-400 hover:bg-primary-50/5 hover:text-primary-100",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div id={`${profileId}-panel`} role="tabpanel" aria-labelledby={`${profileId}-${tab.id}`} tabIndex={0} className={cn("min-h-0 flex-1 overflow-y-auto px-3 pt-2 pb-3", FOCUS)}>
        {tab.id === "details" ? <MateDetails key={mate.name} mate={mate} /> : (
          <div className={cn(CARD, "flex items-start gap-2.5 p-3")}>
            <tab.Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-(--mate-ink)" />
            <div className="min-w-0 flex-1">
              <h3 className={CARD_HEADING}>{mate[tab.id].title}</h3>
              <p className="mt-1 leading-relaxed text-primary-400">{mate[tab.id].subtitle}</p>
            </div>
            <span className="mt-0.5 max-w-[32%] shrink-0 text-right text-primary-400">{mate[tab.id].status}</span>
          </div>
        )}
      </div>
    </aside>
  );
}
