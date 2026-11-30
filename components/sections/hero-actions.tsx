"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { AppStoreButton } from "@/components/app-store-button";
import { Apple, Github, Windows } from "@/components/icons";
import { MacDownloadButton } from "@/components/mac-download-button";
import { ShortcutPillButton } from "@/components/shortcut-pill-button";
import type { Platform } from "@/hooks/usePlatformDetection";
import { FADE_IN_BLUR_DELAY } from "@/lib/animations";
import { MAINS_APP_STORE_URL, MAINS_GITHUB_REPO_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

const PILL_CLASS_NAME =
  "inline-flex max-w-full min-w-0 items-center gap-2 rounded-full px-3 py-3 text-xs font-medium transition-colors md:px-6 md:py-3 md:text-sm";
const COMING_SOON_CLASS_NAME = cn(
  PILL_CLASS_NAME,
  "cursor-default bg-primary-900/50 text-primary-500"
);

const COMPANION_COPY = {
  mac: {
    released: "Also on iPhone: drive your runs from the couch.",
    comingSoon: "Coming soon to iPhone: drive your runs from the couch.",
  },
  ios: {
    released: "Mains runs on your desktop — the iPhone app pairs with it over your network.",
    comingSoon: "Mains runs on your desktop — an iPhone app to pair with it is coming soon.",
  },
};

const COMING_SOON_ACTIONS = {
  ios: {
    Icon: Apple,
    ariaLabel: "iPhone app coming soon",
    label: "iPhone — Coming Soon",
  },
  other: {
    Icon: Windows,
    ariaLabel: "Windows version coming soon",
    label: "Windows — Coming Soon",
  },
};

/** Explain that the iPhone app pairs with Mains running on a desktop. */
function CompanionNote({ platform }: { platform?: Platform }) {
  if (!platform || platform === "other") return null;

  const appStoreUrl = MAINS_APP_STORE_URL;
  const { released, comingSoon } = COMPANION_COPY[platform];

  return (
    <motion.p
      {...FADE_IN_BLUR_DELAY(0.6)}
      className="pointer-events-auto relative z-10 mt-5 text-xs text-primary-400 md:text-sm"
    >
      {appStoreUrl ? released : comingSoon}{" "}
      {platform === "mac" && appStoreUrl && (
        <Link
          href={appStoreUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary-200 underline underline-offset-4 transition-colors hover:text-white"
        >
          Available on the App Store
        </Link>
      )}
    </motion.p>
  );
}

function PlatformAction({ platform }: { platform?: Platform }) {
  if (!platform || platform === "mac") return null;
  if (platform === "ios" && MAINS_APP_STORE_URL) return <AppStoreButton />;

  const { Icon, ariaLabel, label } = COMING_SOON_ACTIONS[platform];

  return (
    <ShortcutPillButton ariaLabel={ariaLabel} className={COMING_SOON_CLASS_NAME}>
      <Icon width={16} height={16} />
      <span>{label}</span>
    </ShortcutPillButton>
  );
}

export function HeroActionRow({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      {...FADE_IN_BLUR_DELAY(0.45)}
      // The Intel download menu opens across the companion note below.
      className="pointer-events-auto relative z-20 mt-10 flex flex-wrap items-center justify-center gap-4"
    >
      {children}
    </motion.div>
  );
}

export function HeroActionLink({
  className,
  ...props
}: React.ComponentProps<typeof ShortcutPillButton>) {
  return <ShortcutPillButton {...props} className={cn(PILL_CLASS_NAME, className)} />;
}

export function HeroActions({ platform }: { platform?: Platform }) {
  return (
    <>
      <HeroActionRow>
        <MacDownloadButton
          pillClassName={PILL_CLASS_NAME}
          shortcutClassName="bg-primary-200 text-primary-950"
        />

        <PlatformAction platform={platform} />

        <HeroActionLink
          href={MAINS_GITHUB_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          kbdShortcut="github"
          ariaLabel="View source on GitHub (shortcut C)"
          className={cn(
            "text-white glass-button",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/30"
          )}
          shortcut="C"
          shortcutClassName="bg-primary-800/80 text-primary"
        >
          <Github width={16} height={16} />
          <span>View Source</span>
        </HeroActionLink>
      </HeroActionRow>

      <CompanionNote platform={platform} />
    </>
  );
}
