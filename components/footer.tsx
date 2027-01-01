import Link from "next/link";
import {
  MAINS_APP_STORE_URL,
  MAINS_DOCS_URL,
  MAINS_GITHUB_REPO_URL,
} from "@/lib/constants";

const FOOTER_COLUMNS = [
  {
    title: "product",
    links: [
      { label: "mates", href: "/mates" },
      { label: "atlas", href: "/atlas" },
      { label: "bridge", href: "/bridge" },
      { label: "playbooks", href: "/playbooks" },
      { label: "changelog", href: "/changelog" },
    ],
  },
  {
    title: "explore",
    links: [
      { label: "docs", href: MAINS_DOCS_URL },
      { label: "privacy", href: "/privacy" },
      { label: "terms", href: "/terms" },
      { label: "license", href: "/license" },
    ],
  },
  {
    title: "contact",
    links: [
      { label: "github", href: MAINS_GITHUB_REPO_URL },
      { label: "issues", href: `${MAINS_GITHUB_REPO_URL}/issues` },
      { label: "support", href: "/support" },
      { label: "email", href: "mailto:team@mains.dev" },
    ],
  },
] as const;

export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-primary-950 text-primary-50">
      <div className="mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 sm:py-20 lg:px-12 lg:py-24">
        <nav
          aria-label="Footer navigation"
          className="grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-4 lg:gap-x-12"
        >
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="text-base font-medium leading-tight text-primary-50">
                {column.title}
              </p>
              <ul className="mt-5 space-y-3 text-[15px] leading-snug text-primary-500">
                {column.links.map((link) => {
                  const external = link.href.startsWith("https://");

                  return (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        target={external ? "_blank" : undefined}
                        rel={external ? "noopener noreferrer" : undefined}
                        className="inline-block rounded-sm hover:text-primary-50 focus-visible:text-primary-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-50"
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          <div>
            <p className="text-base font-medium leading-tight text-primary-50">
              mains
            </p>
            <p className="mt-5 max-w-64 text-[15px] leading-relaxed text-primary-500">
              Your workspaces and run history stay on your computer by default. You
              choose the AI providers and tools for each task.
            </p>
          </div>
        </nav>

        {/* Apple's marketing guidelines require this credit wherever the App
            Store badge appears, and the badge shows once there's a listing. */}
        {MAINS_APP_STORE_URL && (
          <p className="mt-16 text-center text-xs leading-relaxed text-primary-600">
            Apple and the Apple logo are trademarks of Apple Inc., registered in
            the U.S. and other countries and regions. App Store is a service
            mark of Apple Inc.
          </p>
        )}
      </div>
    </footer>
  );
}
