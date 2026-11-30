"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { Fragment, useId, useRef, useState } from "react";
import { AgentTurn, UserTurn } from "@/components/demo/chat-turn";
import { MateProfile, type MateProfileTab } from "@/components/demo/mate-profile";
import { MATE_GROUPS, RELEASE_MATES, type Mate } from "@/components/demo/mates-demo-data";
import { NavigationRail } from "@/components/demo/navigation-rail";
import { ScaleToFit } from "@/components/demo/scale-to-fit";
import { WindowTab } from "@/components/demo/window-tab";
import { WindowFrame } from "@/components/demo/work-window";
import { ChevronRight, Plus, SidebarOpen, VoiceWave } from "@/components/icons";
import { HeroWindow } from "@/components/sections/hero-section";
import { cn } from "@/lib/utils";

function MateChoices({ selected, onSelect, conversationId }: {
  selected: Mate;
  onSelect: (mate: Mate) => void;
  conversationId: string;
}) {
  return (
    <div className="grid gap-3">
      {MATE_GROUPS.map(({ label, mates }) => (
        <div key={label} role="group" aria-label={label}>
          <p aria-hidden="true" className="px-1.5 py-1 text-[10px] font-medium text-primary-400">{label}</p>
          <div className="grid gap-0.5">
            {mates.map((mate) => (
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
                <Image src={mate.avatar} width={28} height={28} alt="" unoptimized className="size-5 shrink-0 object-contain" />
                <span className="min-w-0">
                  <span className="block font-medium text-primary-100">{mate.name}</span>
                  <span className="block truncate text-[9px] leading-tight text-primary-400">{mate.role}</span>
                </span>
                {mate === selected && <ChevronRight aria-hidden="true" className="ml-auto size-3 shrink-0 text-primary-400" />}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function MateConversation({ id, mate }: { id: string; mate: Mate }) {
  return (
    <section id={id} aria-label={`Example chat with ${mate.name}`} className="flex min-h-0 min-w-0 flex-col rounded-xl rounded-tl-none bg-(--demo-content) text-left">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="mx-auto grid w-full max-w-140 gap-4 px-8 pt-9 pb-4">
          {mate.turns.map(({ request, lead, reply }) => (
            <Fragment key={request}>
              <UserTurn className="bg-[color-mix(in_srgb,var(--mate-accent)_13%,var(--demo-content))] px-3.5 py-2 text-xs leading-relaxed text-(--mate-ink)">
                <span className="sr-only">You: </span>{request}
              </UserTurn>
              <AgentTurn className="w-fit max-w-[82%] rounded-2xl bg-primary-50/7 px-3.5 py-2.5 text-xs leading-relaxed text-primary-100">
                <span className="sr-only">{mate.name}: </span><strong className="font-semibold">{lead}</strong> {reply}
              </AgentTurn>
            </Fragment>
          ))}
          <div className="flex items-center gap-2.5 rounded-xl px-3 py-2 glass-card">
            <mate.ResultIcon aria-hidden="true" className="size-4 shrink-0 text-(--mate-ink)" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-primary-100">{mate.result}</p>
              <p className="mt-0.5 text-[10px] text-primary-400">{mate.details}</p>
            </div>
            <span className="max-w-[30%] shrink-0 text-right text-[10px] text-primary-400">{mate.status}</span>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="mx-auto w-full max-w-140 shrink-0 px-8 pb-3">
        <div className="flex items-center gap-2.5 rounded-full bg-(--demo-chrome) py-1.5 pr-1.5 pl-3 glass-outline">
          <Plus className="size-4 text-primary-200" />
          <span className="flex-1 text-[11px] text-primary-400">Message {mate.name}…</span>
          <span className="grid size-6 place-items-center rounded-full bg-(--mate-accent) text-[#fff]"><VoiceWave className="size-3.5" /></span>
        </div>
      </div>
    </section>
  );
}

export function MatesDemo() {
  const [selected, setSelected] = useState<Mate>(RELEASE_MATES[0]);
  const [activeTab, setActiveTab] = useState<MateProfileTab>("details");
  const [profileOpen, setProfileOpen] = useState(true);
  const profileToggle = useRef<HTMLButtonElement>(null);
  const previewId = useId();
  const profileId = `${previewId}-profile`;
  const conversationId = `${previewId}-chat`;
  const palette = { "--mate-accent": selected.accent, "--mate-ink": selected.ink } as CSSProperties;

  return (
    <figure id="mates-preview" tabIndex={-1} style={palette} className="relative mx-auto mt-14 w-full max-w-6xl scroll-mt-28">
      <figcaption className="sr-only">Explore example conversations and profiles for Mates in release work, travel, cooking, and science.</figcaption>
      <HeroWindow appWindow={
        <ScaleToFit designWidth={1152} designHeight={648}>
          <WindowFrame
            tabs={
              <WindowTab
                title={selected.name}
                icon={<Image src={selected.avatar} width={24} height={24} alt="" unoptimized className="size-4" />}
              />
            }
            titleBarEnd={
              <button
                ref={profileToggle}
                type="button"
                aria-label={profileOpen ? "Hide mate panel" : "Show mate panel"}
                aria-expanded={profileOpen}
                aria-controls={profileId}
                onClick={() => setProfileOpen(!profileOpen)}
                className="grid size-5 cursor-pointer place-items-center rounded-md text-primary-400 hover:bg-primary-50/6 hover:text-primary-100 focus-visible:outline-2 focus-visible:outline-primary-400"
              >
                <SidebarOpen aria-hidden="true" className="size-3.5" />
              </button>
            }
            rail={<NavigationRail mode="work" activeLabel="Mates" showSpaces showPinnedApps />}
            sidebar={
              <div className="min-w-0 flex-1 pr-2 pb-2 pl-1">
                <p className="mb-3 px-1.5 pb-1 text-xs font-medium tracking-tight text-primary-100">Mates</p>
                <MateChoices selected={selected} onSelect={setSelected} conversationId={conversationId} />
              </div>
            }
            contentClassName="bg-transparent"
          >
            <div className={cn("grid h-full min-h-0 gap-1", profileOpen && "grid-cols-[minmax(0,1fr)_22rem]")}>
              <MateConversation key={selected.name} id={conversationId} mate={selected} />
              <div id={profileId} hidden={!profileOpen} className="min-h-0 [&>aside]:h-full">
                <MateProfile
                  mate={selected}
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
                  onClose={() => {
                    setProfileOpen(false);
                    profileToggle.current?.focus();
                  }}
                />
              </div>
            </div>
          </WindowFrame>
        </ScaleToFit>
      } />
    </figure>
  );
}
