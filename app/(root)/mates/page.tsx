import type { Metadata } from "next";
import { GlobalDownloadGithubShortcuts } from "@/components/global-download-github-shortcuts";
import HeaderSpacer from "@/components/header-spacer";
import { HeroActions, HeroHeadline } from "@/components/sections/hero-section";
import { MatesCrowdSection } from "@/components/sections/mates-crowd-section";
import { MatesHero } from "@/components/sections/mates-hero";
import { MatesSetupSection } from "@/components/sections/mates-setup-section";
import { MatesTeamSection } from "@/components/sections/mates-team-section";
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
      <HeaderSpacer />
      <section aria-labelledby="mates-title" className="mx-auto max-w-304 px-4 pt-20 pb-16 sm:px-8 lg:pt-24">
        <div className="flex flex-col items-center text-center">
          <HeroHeadline
            id="mates-title"
            title="Meet your Mates"
            tagline="AI teammates. You choose the name, the look, and the job."
          />
          <HeroActions />
          <MatesHero />
        </div>
      </section>

      <MatesTeamSection />
      <MatesSetupSection />
      <MatesCrowdSection />
    </main>
  );
}
