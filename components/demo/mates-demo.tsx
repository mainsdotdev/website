"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { Fragment, useId, useState } from "react";
import { AgentTurn, UserTurn } from "@/components/demo/chat-turn";
import { MateProfile, type MateProfileTab } from "@/components/demo/mate-profile";
import { MATE_GROUPS, RELEASE_MATES, type Mate } from "@/components/demo/mates-demo-data";
import { WindowTitle } from "@/components/demo/dev-window-chrome";
import { ScaleToFit } from "@/components/demo/scale-to-fit";
import { Shine, SquareSpinner } from "@/components/demo/spinners";
import { WindowFrame } from "@/components/demo/work-window";
import { ChevronRight, Plus, VoiceWave } from "@/components/icons";
import { HeroWindow } from "@/components/sections/hero-section";
import { cn } from "@/lib/utils";

export type MateActiveRun = {
  /** Name of the mate currently executing a background run. */
  mateName: string;
  /** Short status line shown with the shimmer effect inside the active chat. */
  label: string;
  /** Optional elapsed time label (e.g. "0m 42s"). */
  elapsed?: string;
};

function MateChoices({ selected, onSelect, conversationId, activeRun }: {
  selected: Mate;
  onSelect: (mate: Mate) => void;
  conversationId: string;
  activeRun?: MateActiveRun;
}) {
  return (
    <div className="grid gap-3">
      {MATE_GROUPS.map(({ label, mates }) => (
        <div key={label} role="group" aria-label={label}>
          <p aria-hidden="true" className="px-1.5 py-1 text-[10px] font-medium text-primary-400">{label}</p>
          <div className="grid gap-0.5">
            {mates.map((mate) => {
              const isRunning = activeRun?.mateName === mate.name;
              return (
                <button
                  key={mate.name}
                  type="button"
                  aria-pressed={mate === selected}
                  aria-controls={conversationId}
                  onClick={() => onSelect(mate)}
                  className={cn(
                    "flex min-w-0 cursor-pointer items-center gap-1.5 rounded-lg px-1.5 py-1 text-left text-[11px] focus-visible:outline-2 focus-visible:outline-primary-400",
                    mate === selected ? "bg-primary-50/6 glass-outline" : "hover:bg-primary-50/5",
                  )}
                >
                  <Image src={mate.avatar} width={28} height={28} alt="" unoptimized loading="eager" className="size-5 shrink-0 object-contain" />
                  <span className="min-w-0">
                    <span className="block font-medium text-primary-100">{mate.name}</span>
                    <span className="block truncate text-[9px] leading-tight text-primary-400">{mate.role}</span>
                  </span>
                  {isRunning ? (
                    <span
                      title="Active run"
                      className="ml-auto flex shrink-0 items-center"
                      style={{ color: mate.accent }}
                    >
                      <SquareSpinner className="size-2.5" />
                    </span>
                  ) : (
                    mate === selected && <ChevronRight aria-hidden="true" className="ml-auto size-3 shrink-0 text-primary-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function MateConversation({ id, mate, activeRun }: { id: string; mate: Mate; activeRun?: MateActiveRun }) {
  const isRunning = activeRun?.mateName === mate.name;

  return (
    <section id={id} aria-label={`Example chat with ${mate.name}`} className="flex min-h-0 min-w-0 flex-col rounded-xl bg-(--demo-content) text-left">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="mx-auto grid w-full max-w-140 gap-4 px-8 pt-9 pb-4">
          {mate.turns.map(({ request, lead, reply }) => (
            <Fragment key={request}>
              <UserTurn className="bg-[color-mix(in_srgb,var(--mate-accent)_13%,var(--demo-content))] text-(--mate-ink)">
                <span className="sr-only">You: </span>{request}
              </UserTurn>
              <AgentTurn className="w-fit max-w-[82%] rounded-2xl bg-primary-50/7 px-3 py-2 text-primary-100">
                <span className="sr-only">{mate.name}: </span><strong className="font-semibold">{lead}</strong> {reply}
              </AgentTurn>
            </Fragment>
          ))}
          <div className="flex items-center gap-2.5 rounded-xl px-3 py-2 glass-card">
            <mate.ResultIcon aria-hidden="true" className="size-4 shrink-0 text-(--mate-ink)" />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-medium text-primary-100">{mate.result}</p>
              <p className="text-[9px] text-primary-400">{mate.details}</p>
            </div>
            <span className="max-w-[30%] shrink-0 text-right text-[9px] text-primary-400">
              {isRunning ? "Running" : mate.status}
            </span>
          </div>
          {isRunning && activeRun && (
            <div className="flex items-center gap-2 px-1 text-[10px]">
              <span className="flex shrink-0 items-center text-(--mate-ink)">
                <SquareSpinner className="size-2.5" />
              </span>
              <Shine className="min-w-0 flex-1 text-[10px]">{activeRun.label}</Shine>
              {activeRun.elapsed && (
                <span className="shrink-0 text-[9px] text-primary-500 tabular-nums">{activeRun.elapsed}</span>
              )}
            </div>
          )}
        </div>
      </div>
      <div aria-hidden="true" className="mx-auto w-full max-w-140 shrink-0 px-8 pb-3">
        <div className="flex items-center gap-2.5 rounded-full bg-(--demo-chrome) py-1.5 pr-1.5 pl-3 glass-outline">
          <Plus className="size-4 text-primary-200" />
          <span className="flex-1 text-[10px] text-primary-400">Message {mate.name}…</span>
          {isRunning ? (
            <span className="grid size-6 place-items-center rounded-full bg-primary-50 text-primary-950">
              <span className="size-2 rounded-[2px] bg-current" />
            </span>
          ) : (
            <span className="grid size-6 place-items-center rounded-full bg-(--mate-accent) text-[#fff]"><VoiceWave className="size-3.5" /></span>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * The inner Mates window surface (without `HeroWindow`/`ScaleToFit`), so both
 * `/mates` and the home hero tour can render the exact same interactive app view.
 */
export function MatesWindow({
  selected: controlledSelected,
  onSelect: controlledOnSelect,
  activeTab: controlledActiveTab,
  onTabChange: controlledOnTabChange,
  activeRun,
  onVisitorInteract,
}: {
  selected?: Mate;
  onSelect?: (mate: Mate) => void;
  activeTab?: MateProfileTab;
  onTabChange?: (tab: MateProfileTab) => void;
  /** Optional mate currently running in the background (shows spinner + live status). */
  activeRun?: MateActiveRun;
  onVisitorInteract?: () => void;
}) {
  const [internalSelected, setInternalSelected] = useState<Mate>(RELEASE_MATES[0]);
  const [internalActiveTab, setInternalActiveTab] = useState<MateProfileTab>("details");

  const selected = controlledSelected ?? internalSelected;
  const activeTab = controlledActiveTab ?? internalActiveTab;

  const setSelected = (mate: Mate) => {
    onVisitorInteract?.();
    if (controlledOnSelect) controlledOnSelect(mate);
    else setInternalSelected(mate);
  };
  const setActiveTab = (tab: MateProfileTab) => {
    onVisitorInteract?.();
    if (controlledOnTabChange) controlledOnTabChange(tab);
    else setInternalActiveTab(tab);
  };

  const conversationId = useId();
  const palette = { "--mate-accent": selected.accent, "--mate-ink": selected.ink } as CSSProperties;

  return (
    <div style={palette} className="size-full">
      <WindowFrame
        title={
          <WindowTitle icon={<Image src={selected.avatar} width={24} height={24} alt="" unoptimized loading="eager" className="size-4" />}>
            {selected.name}
          </WindowTitle>
        }
        activeLabel="Mates"
        sidebar={
          <div className="min-w-0 flex-1 pr-2 pb-2 pl-1">
            <p className="mb-3 px-1.5 pb-1 text-xs font-medium tracking-tight text-primary-100">Mates</p>
            <MateChoices selected={selected} onSelect={setSelected} conversationId={conversationId} activeRun={activeRun} />
          </div>
        }
        contentClassName="bg-transparent"
      >
        <div className="grid h-full min-h-0 grid-cols-[minmax(0,1fr)_22rem] gap-1">
          <MateConversation key={selected.name} id={conversationId} mate={selected} activeRun={activeRun} />
          <MateProfile mate={selected} activeTab={activeTab} onTabChange={setActiveTab} />
        </div>
      </WindowFrame>
    </div>
  );
}

export function MatesDemo() {
  return (
    <figure id="mates-preview" tabIndex={-1} className="relative mx-auto mt-14 w-full max-w-6xl scroll-mt-28">
      <figcaption className="sr-only">Explore example conversations and profiles for Mates in release work, travel, cooking, and science.</figcaption>
      <HeroWindow appWindow={
        <ScaleToFit designWidth={1152} designHeight={648}>
          <MatesWindow />
        </ScaleToFit>
      } />
    </figure>
  );
}
