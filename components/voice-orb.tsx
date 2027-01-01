"use client";

import { useEffect, useRef } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import {
  createVoiceOrbRenderer,
  readVoiceOrbPalette,
  type VoiceOrbLevels,
  type VoiceOrbStyle,
} from "@/lib/voice-orb-renderer";
import { cn } from "@/lib/utils";

/** How fast each style's surface flows while idle, and what speech adds: the apps' `ORB_FLOW_SPEED`. */
const ORB_FLOW: Record<VoiceOrbStyle, readonly [idle: number, speech: number]> = {
  cloud: [0.4, 4.2],
  sphere: [0.8, 8.4],
  aurora: [0.96, 10.08],
  water: [1.1, 8.4],
};

/** Where Water's surface stands when it doesn't move. */
const STILL_WATER_FLOW = 21;

const isOrbStyle = (value: string | undefined): value is VoiceOrbStyle => value !== undefined && value in ORB_FLOW;

/**
 * Stands in for a live call without asking for a microphone: short, uneven
 * phrases from the agent, with quiet gaps between them. The renderer samples
 * it on its own frame loop.
 */
export function ambientVoiceLevels(timeMs: number): VoiceOrbLevels {
  const time = timeMs / 1000;
  const phrase = Math.pow(Math.max(0, Math.sin(time * 1.35)), 2.5);
  return { input: 0, output: 0.06 + phrase * (0.3 + 0.12 * Math.sin(time * 8) ** 2) };
}

/**
 * The desktop app's voice orb (`features/workspace/components/voice-orb.tsx`),
 * Sphere unless `orbStyle` says otherwise. Colours come from the
 * `--color-voice-orb-*` tokens on `.voice-orb`; the static CSS sphere
 * underneath shows through with reduced motion, without WebGL, and before the
 * first frame. Water, the iPhone app's own style, has no such double: its
 * outline moves, so under reduced motion it draws a single still frame.
 *
 * `getLevels` must be stable: a new function restarts the renderer. A new
 * `orbStyle` doesn't: like the app, it only updates the shader's uniform, so
 * the surface keeps flowing through the switch.
 */
export function VoiceOrb({
  getLevels = ambientVoiceLevels,
  orbStyle = "sphere",
  tracksScale = false,
  className,
}: {
  getLevels?: (timeMs: number) => VoiceOrbLevels;
  orbStyle?: VoiceOrbStyle;
  /** For an orb whose parent scales it while it runs: the resolution follows its size on screen. */
  tracksScale?: boolean;
  className?: string;
}) {
  const orbRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    const orb = orbRef.current;
    const canvas = canvasRef.current;
    if (!orb || !canvas) return;
    const still = reducedMotion;
    if (still && orb.dataset.orbStyle !== "water") return;

    let renderer: ReturnType<typeof createVoiceOrbRenderer>;
    let frame: number | undefined;
    let previousTime: number | undefined;
    let flow = 0;
    let visible = true;
    let lost = false;
    let disposed = false;
    // Read from the element, so a style change reaches the running loop.
    const currentStyle = (): VoiceOrbStyle => {
      const value = orb!.dataset.orbStyle;
      return isOrbStyle(value) ? value : "sphere";
    };

    function pause() {
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = undefined;
      previousTime = undefined;
    }
    function draw(time: number) {
      frame = undefined;
      if (disposed || lost || !visible || document.hidden || !renderer) return;
      if (still) {
        renderer.draw(STILL_WATER_FLOW, { input: 0, output: 0 });
        canvas!.style.opacity = "1";
        return;
      }
      const elapsed = previousTime === undefined ? 0 : Math.min(0.05, (time - previousTime) / 1000);
      previousTime = time;
      if (tracksScale) {
        const pixels = measure();
        // Only past a fifth, so a small bounce doesn't reallocate every frame.
        if (Math.abs(pixels - canvas!.width) > canvas!.width / 5) canvas!.width = canvas!.height = pixels;
      }
      const levels = getLevels(time);
      // Integrate speed so a change in level cannot jump the surface's position.
      const [idle, speech] = ORB_FLOW[currentStyle()];
      flow += elapsed * (idle + Math.max(levels.input, levels.output) * speech);
      renderer.draw(flow, levels);
      canvas!.style.opacity = "1";
      frame = requestAnimationFrame(draw);
    }
    function resume() {
      if (disposed || lost || !visible || document.hidden || !renderer || frame !== undefined) return;
      frame = requestAnimationFrame(draw);
    }
    function measure() {
      // A still frame isn't drawn again when its parent scales it, so it has to suit every size.
      if (still && tracksScale) return 384;
      // The visual size, so a mockup scaled by a transform still renders sharp.
      const size = orb!.getBoundingClientRect().width;
      return Math.min(tracksScale ? 512 : 256, Math.max(1, Math.round(size * Math.min(window.devicePixelRatio || 1, 2))));
    }
    function resize() {
      canvas!.width = canvas!.height = measure();
      // Resizing clears a still frame, and nothing else would draw it again.
      if (still) resume();
    }
    function initialize() {
      const palette = readVoiceOrbPalette(orb!);
      if (!palette) return;
      renderer = createVoiceOrbRenderer(canvas!, palette, currentStyle());
      resize();
      resume();
    }
    function onVisibility() {
      if (document.hidden) pause();
      else resume();
    }
    function onContextLost(event: Event) {
      event.preventDefault();
      lost = true;
      pause();
      renderer?.dispose();
      renderer = undefined;
      canvas!.style.opacity = "0";
    }
    function onContextRestored() {
      lost = false;
      initialize();
    }

    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);
    document.addEventListener("visibilitychange", onVisibility);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(orb);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) resume();
      else pause();
    });
    intersectionObserver.observe(orb);
    const styleObserver = new MutationObserver(() => renderer?.setStyle(currentStyle()));
    styleObserver.observe(orb, { attributes: true, attributeFilter: ["data-orb-style"] });
    initialize();

    return () => {
      disposed = true;
      pause();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      styleObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      renderer?.dispose();
      canvas.style.opacity = "0";
    };
  }, [getLevels, tracksScale, reducedMotion]);

  return (
    <span
      ref={orbRef}
      aria-hidden="true"
      data-orb-style={orbStyle}
      className={cn("voice-orb relative block size-24 shrink-0 overflow-hidden rounded-full", className)}
    >
      <canvas ref={canvasRef} className="relative block size-full" style={{ opacity: 0 }} />
    </span>
  );
}
