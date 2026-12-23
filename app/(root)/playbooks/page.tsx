import type { Metadata } from "next";
import { GlobalDownloadGithubShortcuts } from "@/components/global-download-github-shortcuts";
import HeaderSpacer from "@/components/header-spacer";
import { HeroActions, HeroHeadline } from "@/components/sections/hero-section";
import { PlaybooksHero } from "@/components/sections/playbooks-hero";
import { PlaybooksSketchSection } from "@/components/sections/playbooks-sketch-section";
import { PlaybooksTemplatesSection } from "@/components/sections/playbooks-templates-section";
import { SITE_SOCIAL_IMAGE } from "@/lib/social-image";

const DESCRIPTION = "Lay out the steps of recurring work on a canvas in Mains. Run them by hand, on a schedule, or from another app, and approve the result before it is saved.";

export const metadata: Metadata = {
  title: "Playbooks",
  description: DESCRIPTION,
  alternates: { canonical: "/playbooks" },
  openGraph: {
    title: "Playbooks | Mains",
    description: DESCRIPTION,
    url: "/playbooks",
    type: "website",
    images: [SITE_SOCIAL_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Playbooks | Mains",
    description: DESCRIPTION,
    images: [SITE_SOCIAL_IMAGE],
  },
};

export default function PlaybooksPage() {
  return (
    <main className="min-h-screen overflow-x-clip">
      <GlobalDownloadGithubShortcuts />
      <HeaderSpacer />
      <section aria-labelledby="playbooks-title" className="relative isolate">
        {/* The canvas starts behind the header and runs out under the steps. */}
        <div
          aria-hidden
          className="absolute inset-x-0 -top-40 bottom-0 -z-10 bg-[radial-gradient(circle,rgb(242_240_229/0.13)_1px,transparent_1px)] bg-size-[24px_24px] bg-top mask-t-from-55% mask-b-from-80%"
        />
        <div className="flex flex-col items-center px-4 pt-20 pb-16 text-center sm:px-8 lg:pt-24">
          <HeroHeadline
            id="playbooks-title"
            title="Set it up once"
            tagline="Lay out the steps on a canvas. A playbook runs them, and asks when it needs you."
          />
          <HeroActions />
        </div>
        <PlaybooksHero />
      </section>

      <PlaybooksTemplatesSection />
      <PlaybooksSketchSection />
    </main>
  );
}
