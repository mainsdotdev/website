import type { Metadata } from "next";
import {
  BlueprintBackdrop,
  BlueprintColumn,
  BlueprintGap,
  BlueprintGridPanel,
  BlueprintRule,
} from "@/components/blueprint";
import { DevAppWindow } from "@/components/demo/dev-app-window";
import { PhoneChat } from "@/components/demo/phone-chat";
import { GlobalDownloadGithubShortcuts } from "@/components/global-download-github-shortcuts";
import { NoOrbFlight } from "@/components/orb-flight";
import { CtaSection } from "@/components/sections/cta-section";
// import { DevBridgeSection } from "@/components/sections/dev-bridge-section";
import { DevFeaturesSection } from "@/components/sections/dev-features-section";
import { DevHeroSection } from "@/components/sections/dev-hero-section";
import { DevThemesSection } from "@/components/sections/dev-themes-section";
import { DevUseCasesSection } from "@/components/sections/dev-use-cases-section";
import { LocalFirstSection } from "@/components/sections/local-first-section";

/**
 * The home page until December 2026, kept for its sections. Nothing links here
 * and search engines are told to skip it.
 */
export const metadata: Metadata = {
  title: "Developers",
  alternates: { canonical: "/developers" },
  robots: { index: false, follow: false },
};

export default function DevelopersPage() {
  return (
    <>
      {/* `isolate` keeps the backdrop under the content but above the page
          background; `overflow-x-clip` trims the page-wide blueprint rules. */}
      <main className="relative isolate min-h-screen overflow-x-clip pb-24">
        <GlobalDownloadGithubShortcuts />
        <BlueprintBackdrop />
        <BlueprintColumn>
          <DevHeroSection
            appWindow={<DevAppWindow autoplay />}
            appWindowAside={
              // Against the window's bottom-left corner, dropping a little below
              // it. The split panes fill the right side, so it overlaps only the
              // empty foot of the sidebar, below the centered rail, and grows
              // into the page margin as the viewport allows.
              // Below `lg` the window fills the width, so there is no edge to sit on.
              <PhoneChat className="pointer-events-none absolute -bottom-[16%] -left-[3%] hidden w-[11%] lg:block xl:-left-[5%] 2xl:-bottom-[18%] 2xl:-left-[8%] 2xl:w-[12%]" />
            }
          />

          <BlueprintGap />
          {/* There is no hero orb here to fly into the mockups, so each draws
              its own. */}
          <NoOrbFlight>
            <DevUseCasesSection shipMockup={<DevAppWindow sessionPanel designHeight={648} />} />
          </NoOrbFlight>

          <BlueprintGap />
          <DevFeaturesSection />

          <BlueprintGap />
          <DevThemesSection appWindow={<DevAppWindow />} />

          <BlueprintGap />
          <LocalFirstSection compact />

          {/* <BlueprintGap /> */}
          {/* <DevBridgeSection /> */}

          {/* Drafts only show while developing, so a build may have no posts. */}
          {/* {blogPosts.length > 0 && (
            <>
              <BlueprintGap />
              <DevBlogSection posts={blogPosts} />
            </>
          )} */}

          <BlueprintGap />
          <BlueprintGridPanel>
            <CtaSection orb={false} />
          </BlueprintGridPanel>
          <BlueprintRule />
        </BlueprintColumn>
      </main>
    </>
  );
}
