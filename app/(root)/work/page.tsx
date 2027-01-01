import type { Metadata } from "next";
import Link from "next/link";
import { AppWindow } from "@/components/demo/app-window";
import { GlobalDownloadGithubShortcuts } from "@/components/global-download-github-shortcuts";
import { HeroReleaseCanvas } from "@/components/hero-release-canvas";
import { ArrowRight, AssistantSteps } from "@/components/icons";
import { NoOrbFlight } from "@/components/orb-flight";
import { HeroSection } from "@/components/sections/hero-section";
import { IntegrationsSection } from "@/components/sections/integrations-section";
import { TryNowSection } from "@/components/sections/try-now-section";
import { UseCaseTabsSection } from "@/components/sections/use-case-tabs-section";
import { UseCasesSection } from "@/components/sections/use-cases-section";
import { USE_CASES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Work",
  alternates: { canonical: "/work" },
  // Work in progress: kept out of search results until the page has content.
  robots: { index: false, follow: false },
};

/** What everyday work hands Mains: the things people make and plan, not code. */
const WORK_SCRAMBLE_WORDS = [
  "ideas.",
  "plans.",
  "trips.",
  "reports.",
  "slides.",
  "images.",
  "research.",
  "notes.",
  "you.",
] as const;

export default function WorkPage() {
  return (
    <main className="min-h-screen">
      <GlobalDownloadGithubShortcuts />
      <HeroSection
        appWindow={<AppWindow autoplay />}
        releaseCanvas={<HeroReleaseCanvas />}
        words={WORK_SCRAMBLE_WORDS}
        tagline="Think, create, and get things done."
      />

      {/* The home page's use cases, full width as there. The hero orb flies
          on into each of them as the page scrolls. */}
      <UseCasesSection useCases={USE_CASES} />

      <div className="mx-auto max-w-304">
        {/* The same mockups again, so their orb stops would collide with the
            ones above: each draws its own orb instead. */}
        <NoOrbFlight>
          <UseCaseTabsSection />
        </NoOrbFlight>

        <IntegrationsSection />
        <section aria-labelledby="work-mates-title" className="px-5 sm:px-8">
          <div className="glass-card flex flex-col gap-5 rounded-4xl p-5 sm:p-7 md:flex-row md:items-center md:justify-between md:gap-8">
            <div className="flex min-w-0 items-start gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-50/6 text-primary-200">
                <AssistantSteps aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2 id="work-mates-title" className="text-xl font-medium tracking-tight text-primary-50">Turn a recurring task into a Mate.</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-primary-400">Give a Mate the checklist you use to draft a brief, review changes, or prepare a weekly recap.</p>
              </div>
            </div>
            <Link href="/mates#mate-skills" className="glass-button inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-full px-4 text-sm font-medium text-primary-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-400 md:self-auto">
              Explore Mate skills
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </section>
        <TryNowSection />
      </div>
    </main>
  );
}
