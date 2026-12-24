import type { Metadata } from "next";
import { HeroProductTour } from "@/components/demo/hero-product-tour";
import { GlobalDownloadGithubShortcuts } from "@/components/global-download-github-shortcuts";
import { PrismBackdrop } from "@/components/prism-backdrop";
import { AgentCardsSection } from "@/components/sections/agent-cards-section";
import { ClosingSection } from "@/components/sections/closing-section";
import { ComposerSection } from "@/components/sections/composer-section";
import { ConnectedWorkSection } from "@/components/sections/connected-work-section";
import { CustomizeSection } from "@/components/sections/customize-section";
import { PlatformHeroActions } from "@/components/sections/hero-actions";
import { HeroHeadline } from "@/components/sections/hero-section";
import { IPhoneSection } from "@/components/sections/iphone-section";
import { LatestSection } from "@/components/sections/latest-section";
import { StructuredData } from "@/components/structured-data";
import { MAINS_DOWNLOAD_DMG_URL, MAINS_GITHUB_REPO_URL, MAINS_VERSION } from "@/lib/constants";
import { getAllPosts, isPostVisible } from "@/lib/posts";
import { SITE_SOCIAL_IMAGE } from "@/lib/social-image";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://mains.dev/#organization",
      name: "Mains",
      url: "https://mains.dev",
      logo: "https://mains.dev/logo.png",
      sameAs: [MAINS_GITHUB_REPO_URL],
    },
    {
      "@type": "WebSite",
      "@id": "https://mains.dev/#website",
      url: "https://mains.dev",
      name: "Mains",
      publisher: {
        "@id": "https://mains.dev/#organization",
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://mains.dev/#software",
      name: "Mains",
      url: "https://mains.dev",
      description:
        "An open-source desktop app for running AI coding agents in isolated, Git-backed workspaces.",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "macOS",
      softwareVersion: MAINS_VERSION,
      downloadUrl: MAINS_DOWNLOAD_DMG_URL,
      image: new URL(SITE_SOCIAL_IMAGE.url, "https://mains.dev").toString(),
      isAccessibleForFree: true,
      author: {
        "@id": "https://mains.dev/#organization",
      },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
  ],
};

export default function Home() {
  const releases = getAllPosts()
    .filter((post) => post.category === "changelog" && isPostVisible(post))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);
  return (
    <main className="min-h-screen">
      <StructuredData data={structuredData} />
      <GlobalDownloadGithubShortcuts />
      <section className="relative isolate flex min-h-svh flex-col items-center overflow-hidden px-4 pb-12 text-center sm:px-8 sm:pb-20 xl:px-12">
        {/* Ends a little below the top of the product tour, fading out behind it. */}
        <PrismBackdrop className="absolute inset-x-0 top-0 -z-10 h-[calc(max(30rem,64svh)+9rem)] mask-b-from-70% mask-b-to-100%" />
        <div className="flex min-h-[max(30rem,64svh)] w-full flex-col items-center justify-center pt-16 pb-8 sm:pt-18 sm:pb-10">
          <HeroHeadline effect="wind" tagline="Research, create, and organize your work in one place." />
          <PlatformHeroActions />
        </div>
        <div className="w-full max-w-[84rem]">
          <HeroProductTour
            className="rounded-xl shadow-[0_22px_75px_-24px_#000] sm:rounded-2xl"
          />
        </div>
      </section>

      <ComposerSection />
      <AgentCardsSection />
      <IPhoneSection />
      <ConnectedWorkSection />
      <CustomizeSection />
      <LatestSection posts={releases} />
      <ClosingSection />
    </main>
  );
}
