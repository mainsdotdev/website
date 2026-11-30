import type { Metadata } from "next";
import { MatesDemo } from "@/components/demo/mates-demo";
import { GlobalDownloadGithubShortcuts } from "@/components/global-download-github-shortcuts";
import HeaderSpacer from "@/components/header-spacer";
import { MatesBackdrop } from "@/components/mates-backdrop";
import { HeroActions, HeroHeadline } from "@/components/sections/hero-section";
import { MatesFeatureSections } from "@/components/sections/mates-feature-sections";
import { SITE_SOCIAL_IMAGE } from "@/lib/social-image";

const DESCRIPTION = "Set up AI teammates in Mains with their own instructions, skills, and memory. Assign tasks, work in teams, and schedule recurring work.";

export const metadata: Metadata = {
  title: "Mates",
  description: DESCRIPTION,
  alternates: { canonical: "/mates" },
  openGraph: {
    title: "Mates | Mains",
    description: DESCRIPTION,
    url: "/mates",
    type: "website",
    images: [SITE_SOCIAL_IMAGE],
  },
};

export default function MatesPage() {
  return (
    <main className="min-h-screen overflow-x-clip">
      <GlobalDownloadGithubShortcuts />
      <div className="relative isolate">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[38rem] mask-b-from-65% sm:h-[48rem]">
          <MatesBackdrop />
        </div>
        <HeaderSpacer />
        <section aria-labelledby="mates-title" className="relative mx-auto max-w-304 px-5 pt-20 pb-16 sm:px-8 lg:pt-28">
          <div className="relative flex flex-col items-center text-center">
            <HeroHeadline
              id="mates-title"
              title="Meet your Mates"
              tagline="Set up AI teammates with their own instructions, skills, memory, and routines."
            />
            <HeroActions />
            <MatesDemo />
          </div>
        </section>
      </div>

      <MatesFeatureSections />
    </main>
  );
}
