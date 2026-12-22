import type { KeyboardEvent } from "react";
import {
  AssistantSteps, Branch, BrowserCursor, Chat, CheckCircle, Clock,
  Fork, Hand, Minus, Page, Plus,
} from "@/components/icons";
import { CanvasArrange } from "@/components/icons/canvas-arrange";
import { CanvasFit } from "@/components/icons/canvas-fit";
import { cn } from "@/lib/utils";
import { playbookArtworkKinds, ToolArtwork } from "./playbook-tool-artwork";
import artworkStyles from "./playbook-tool-artwork.module.css";

export const MIN_ZOOM = 42;
export const MAX_ZOOM = 132;

const dock = "pointer-events-auto flex items-center bg-[#1b181f] text-[#cecdc3] shadow-[0_2px_5px_#00000014,0_5px_20px_#00000017]";
const button = "grid shrink-0 cursor-pointer place-items-center rounded-[10px] enabled:hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#f2f0e5] disabled:cursor-default disabled:opacity-50";
const viewButton = cn(button, "size-8");
const modeButton = cn(button, "size-9 aria-pressed:bg-[#087af5] aria-pressed:text-[#fff] aria-pressed:hover:bg-[#087af5]");
const divider = "w-px shrink-0 bg-[#cecdc3]/12";

const stepTools = [Clock, Chat, AssistantSteps, Fork, Branch, CheckCircle, Page];

// Adapted from the Desktop playbook toolbars for the controls available in the demo.
function navigateTools(event: KeyboardEvent<HTMLDivElement>) {
  const { key, currentTarget, target } = event;
  if (event.defaultPrevented || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(key)) return;
  const buttons = Array.from(currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled"));
  const index = buttons.findIndex((button) => button === target);
  if (index < 0) return;

  event.preventDefault();
  const offset = key === "ArrowLeft" || key === "ArrowUp" ? -1 : 1;
  const next = key === "Home" ? 0 : key === "End" ? buttons.length - 1
    : (index + offset + buttons.length) % buttons.length;
  buttons[next].focus();
}

export function PlaybookTools({
  pan, zoom, onPan, onZoom, onFit,
}: {
  pan: boolean;
  zoom: number;
  onPan: (pan: boolean) => void;
  onZoom: (zoom: number) => void;
  onFit: () => void;
}) {
  return (
    <div className="pointer-events-none absolute inset-x-4 bottom-4">
      <div role="toolbar" aria-label="Canvas view" onKeyDown={navigateTools} className={cn(dock, "w-fit origin-bottom-left scale-85 gap-0.5 rounded-[14px] p-1")}>
        <button type="button" aria-label="Zoom out" title="Zoom out" disabled={zoom <= MIN_ZOOM} onClick={() => onZoom(zoom - 12)} className={viewButton}>
          <Minus aria-hidden className="size-4" />
        </button>
        <button type="button" aria-label={`Reset zoom (currently ${zoom}%)`} title="Reset zoom" onClick={() => onZoom(100)} className={cn(viewButton, "h-7 w-9 font-mono text-[11px] tabular-nums")}>
          {zoom}%
        </button>
        <button type="button" aria-label="Zoom in" title="Zoom in" disabled={zoom >= MAX_ZOOM} onClick={() => onZoom(zoom + 12)} className={viewButton}>
          <Plus aria-hidden className="size-4" />
        </button>
        <span aria-hidden className={cn(divider, "mx-0.5 h-4")} />
        <button type="button" aria-label="Fit to view" title="Fit to view" onClick={onFit} className={viewButton}>
          <CanvasFit aria-hidden className="size-4.5" />
        </button>
        <span aria-hidden className="grid size-8 shrink-0 place-items-center">
          <CanvasArrange className="size-4.5" />
        </span>
      </div>

      <div role="toolbar" aria-label="Playbook tools" onKeyDown={navigateTools} className={cn(dock, "absolute bottom-0 left-1/2 h-12 w-max -translate-x-1/2 origin-bottom scale-75 gap-1 overflow-clip rounded-[15px] px-2")}>
        <button type="button" aria-label="Select" title="Select" aria-pressed={!pan} onClick={() => onPan(false)} className={modeButton}>
          <BrowserCursor aria-hidden className="size-5" />
        </button>
        <button type="button" aria-label="Pan" title="Pan" aria-pressed={pan} onClick={() => onPan(true)} className={modeButton}>
          <Hand aria-hidden className="size-5" />
        </button>
        <span aria-hidden className={cn(divider, "mx-1.5 h-7")} />
        <div aria-hidden className="flex h-full items-center">
          {playbookArtworkKinds.map((kind) => (
            <span key={kind} className={cn(artworkStyles.artwork, "relative flex h-full w-12 justify-center")}>
              <ToolArtwork kind={kind} />
            </span>
          ))}
        </div>
        <span aria-hidden className={cn(divider, "mx-1.5 h-7")} />
        <div aria-hidden className="flex items-center">
          {stepTools.map((Icon, index) => (
            <span key={index} className="grid w-9 place-items-center">
              <Icon className="size-5" />
            </span>
          ))}
          <span className="grid w-9 place-items-center">
            <span className="grid size-6.5 place-items-center rounded-full bg-white/10">
              <Plus className="size-4.5" />
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
