import type { Metadata } from "next";
import { PlaybookDemo } from "@/components/demo/playbook-demo";
import HeaderSpacer from "@/components/header-spacer";
import { HeroHeadline } from "@/components/sections/hero-section";

export const metadata: Metadata = {
  title: "Playbooks",
  description: "Build repeatable workflows for your agents in Mains.",
  robots: { index: false, follow: false },
};

export default function PlaybooksPage() {
  return (
    <main className="min-h-screen">
      <HeaderSpacer />
      <section aria-labelledby="playbooks-title" className="mx-auto flex max-w-[84rem] flex-col items-center px-4 pt-16 pb-20 text-center sm:px-8 lg:pt-24">
        <HeroHeadline
          id="playbooks-title"
          title="Playbooks"
          tagline="Build a workflow once. Run it whenever you need it."
        />
        <p className="mt-5 max-w-lg text-sm leading-relaxed text-primary-400">
          Try the Team handoff template. Run the morning check and evening recap together to see how Mains flags blockers and saves a handoff in Atlas.
        </p>
        <div className="mt-10 w-full">
          <PlaybookDemo />
        </div>
      </section>
    </main>
  );
}
