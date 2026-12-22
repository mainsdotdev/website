"use client";

import Link from "next/link";
import { Apple } from "@/components/icons";
import { IPhoneDownloadButton } from "@/components/sections/hero-actions";
import { usePlatformDetection } from "@/hooks/usePlatformDetection";
import { MAINS_DOWNLOAD_DMG_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

/**
 * The quiet download button further down the page: the Mac app on a Mac, the
 * iPhone app on an iPhone, and nothing elsewhere. The hero's has the shortcut
 * and the Intel build.
 */
export function DownloadPill({ className }: { className?: string }) {
  const { isMac } = usePlatformDetection();
  if (!isMac) {
    return <IPhoneDownloadButton className="inline-flex h-10 items-center rounded-full px-4.5 text-sm font-medium" />;
  }
  return (
    <Link
      href={MAINS_DOWNLOAD_DMG_URL}
      aria-label="Download Mains for macOS"
      className={cn(
        "flex h-10 items-center gap-2 rounded-full bg-primary-50 px-4.5 text-sm font-medium text-primary-950 transition-colors hover:bg-primary-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-50",
        className
      )}
    >
      <Apple width={14} height={14} />
      Download
    </Link>
  );
}
