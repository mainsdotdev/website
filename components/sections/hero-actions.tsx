"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { AppStoreButton } from "@/components/app-store-button";
import { Apple, Github, Windows } from "@/components/icons";
import { MacDownloadButton } from "@/components/mac-download-button";
import { ShortcutPillButton } from "@/components/shortcut-pill-button";
import { usePlatformDetection, type Platform } from "@/hooks/usePlatformDetection";
import { FADE_IN_BLUR_DELAY } from "@/lib/animations";
import { MAINS_APP_STORE_URL, MAINS_GITHUB_REPO_URL, MAINS_TESTFLIGHT_URL } from "@/lib/constants";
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
    beta: "Now in beta on iPhone: drive your runs from the couch.",
  },
  ios: {
    released: "Mains runs on your desktop — the iPhone app pairs with it over your network.",
    beta: "The iPhone beta pairs with Mains running on your Mac.",
  },
};

const COMING_SOON_ACTIONS = {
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
  const { released, beta } = COMPANION_COPY[platform];

  return (
    <motion.p
      {...FADE_IN_BLUR_DELAY(0.6)}
      className="pointer-events-auto relative z-10 mt-5 text-xs text-primary-400 md:text-sm"
    >
      {appStoreUrl ? released : beta}{" "}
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

/**
 * Prefer the store listing once released; until then, offer the public beta
 * only on an iPhone or iPad, where TestFlight can open it.
 */
export function IPhoneDownloadButton({ className }: { className?: string }) {
  const { isIOS } = usePlatformDetection();

  if (MAINS_APP_STORE_URL) return <AppStoreButton />;
  if (!isIOS) return null;

  return (
    <ShortcutPillButton
      href={MAINS_TESTFLIGHT_URL}
      target="_blank"
      rel="noopener noreferrer"
      ariaLabel="Try the Mains iPhone beta on TestFlight"
      className={cn(
        className,
        "text-white glass-button focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/30"
      )}
    >
      <Apple width={16} height={16} />
      <span>Join the TestFlight Beta</span>
    </ShortcutPillButton>
  );
}

function PlatformAction({ platform }: { platform?: Platform }) {
  if (platform !== "other") return null;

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

export function PlatformHeroActions() {
  const { platform } = usePlatformDetection();
  return <HeroActions platform={platform} />;
}

export function HeroActions({ platform }: { platform?: Platform }) {
  return (
    <>
      <HeroActionRow>
        <MacDownloadButton
          pillClassName={PILL_CLASS_NAME}
          shortcutClassName="bg-primary-200 text-primary-950"
        />

        <IPhoneDownloadButton className={PILL_CLASS_NAME} />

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
