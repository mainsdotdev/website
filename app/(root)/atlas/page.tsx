import type { Metadata } from "next";
import { GlobalDownloadGithubShortcuts } from "@/components/global-download-github-shortcuts";
import HeaderSpacer from "@/components/header-spacer";
import { AtlasBookmarksSection } from "@/components/sections/atlas-bookmarks-section";
import { AtlasDevicesSection } from "@/components/sections/atlas-devices-section";
import { AtlasHero } from "@/components/sections/atlas-hero";
import { AtlasMakeSection } from "@/components/sections/atlas-make-section";
import { HeroActions, HeroHeadline } from "@/components/sections/hero-section";
import { SITE_SOCIAL_IMAGE } from "@/lib/social-image";

const DESCRIPTION = "Keep pages, files, images, and links in one library in Mains. Edit pages with Claude or Codex, and make pictures by describing them.";

export const metadata: Metadata = {
  title: "Atlas",
  description: DESCRIPTION,
  alternates: { canonical: "/atlas" },
  openGraph: {
    title: "Atlas | Mains",
    description: DESCRIPTION,
    url: "/atlas",
    type: "website",
    images: [SITE_SOCIAL_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Atlas | Mains",
    description: DESCRIPTION,
    images: [SITE_SOCIAL_IMAGE],
  },
};

export default function AtlasPage() {
  return (
    <main className="min-h-screen overflow-x-clip">
      <GlobalDownloadGithubShortcuts />
      <HeaderSpacer />
      <section aria-labelledby="atlas-title" className="mx-auto max-w-304 px-4 pt-20 pb-16 sm:px-8 lg:pt-24">
        <div className="flex flex-col items-center text-center">
          <HeroHeadline
            id="atlas-title"
            title="Keep what you make"
            tagline="Pages, files, images, and links from you and your agents, all in Atlas."
          />
          <HeroActions />
          <AtlasHero />
        </div>
      </section>

      <AtlasMakeSection />
      <AtlasBookmarksSection />
      <AtlasDevicesSection />
    </main>
  );
}
