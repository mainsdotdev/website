import type { Metadata } from "next";
import { GlobalDownloadGithubShortcuts } from "@/components/global-download-github-shortcuts";
import HeaderSpacer from "@/components/header-spacer";
import { BridgeFaqSection } from "@/components/sections/bridge-faq-section";
import { BridgeHero, BridgeHeroActions } from "@/components/sections/bridge-hero";
import { BridgeJoinSection } from "@/components/sections/bridge-join-section";
import { BridgePairSection } from "@/components/sections/bridge-pair-section";
import { BridgeProjectsSection } from "@/components/sections/bridge-projects-section";
import { HeroHeadline } from "@/components/sections/hero-section";

export const metadata: Metadata = {
  title: "Bridge",
  description:
    "Sync your Atlas pages and chats across the computers you use Mains on, end-to-end encrypted. Now in beta.",
  alternates: { canonical: "/bridge" },
  // Work in progress: kept out of search results until Bridge launches.
  robots: { index: false, follow: false },
};

export default function BridgePage() {
  return (
    <main className="min-h-screen overflow-x-clip">
      <GlobalDownloadGithubShortcuts />
      <HeaderSpacer />
      <section aria-labelledby="bridge-title">
        <div className="flex flex-col items-center px-4 pt-20 pb-14 text-center sm:px-8 sm:pb-16 lg:pt-24">
          <HeroHeadline
            id="bridge-title"
            title={"Your work, on every\u00a0Mac"}
            tagline="Bridge keeps your Atlas pages and chats in sync, and only you can read them."
          />
          <BridgeHeroActions />
        </div>
        <BridgeHero />
      </section>

      <BridgePairSection />
      <BridgeProjectsSection />
      <BridgeJoinSection />
      <BridgeFaqSection />
    </main>
  );
}
