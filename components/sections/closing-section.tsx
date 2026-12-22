"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { DownloadPill } from "@/components/download-pill";
import { DunesScene } from "@/components/dunes-scene";
import { ArrowRight, DeviceDesktop } from "@/components/icons";
import { FADE_IN_UP } from "@/lib/animations";

export function ClosingSection() {
  return (
    <section
      aria-labelledby="closing-title"
      className="relative isolate flex h-[max(34rem,88svh)] flex-col items-center overflow-hidden px-4 pt-[max(8.5rem,18svh)] text-center"
    >
      <DunesScene
        sunrise
        className="absolute inset-0 -z-10 mask-t-from-74% mask-t-to-100% mask-b-from-80% mask-b-to-100%"
      />
      <motion.div {...FADE_IN_UP} className="flex flex-col items-center">
        <p className="flex items-center gap-1.5 text-sm text-[#eeab8e]">
          <DeviceDesktop aria-hidden className="size-4" />
          Local first
        </p>
        <h2 id="closing-title" className="mt-3 text-4xl leading-[1.05] tracking-tight text-balance text-[#fffef5] sm:text-5xl">
          Your desktop is home base
        </h2>
        <p className="mt-4 max-w-md text-base leading-relaxed text-balance text-[#fffef5]/80">
          Chats, projects, and run history stay on your computer by default. The app is free, and you don&apos;t need a
          Mains account to start.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
          <DownloadPill className="bg-[#fffef5] text-[#0c0c0c] hover:bg-[#e9e7dc] focus-visible:outline-[#fffef5]" />
          <Link
            href="/privacy"
            className="group flex items-center gap-1.5 text-sm text-[#fffef5]/80 transition-colors hover:text-[#fffef5]"
          >
            How Mains handles your data
            <ArrowRight aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
