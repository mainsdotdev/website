"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Apple, Mains, MenuToggle, Sparkles } from "@/components/icons";
import { MAINS_APP_STORE_URL, MAINS_DOWNLOAD_DMG_URL } from "@/lib/constants";
import {
  usePlatformDetection,
  type Platform,
} from "@/hooks/usePlatformDetection";
import { cn } from "@/lib/utils";

/** Mobile navigation shares the same links as the desktop row. */
const NAV_LINKS = [
  { label: "Mates", href: "/mates" },
  { label: "Atlas", href: "/atlas" },
  { label: "Bridge", href: "/bridge" },
  { label: "Playbooks", href: "/playbooks" },
  { label: "Changelog", href: "/changelog" },
  { label: "Privacy", href: "/privacy" },
] as const satisfies readonly {
  label: string;
  href: string;
}[];

/** A wide glass bar floating over the page, as wide as the sections' content. */
export default function Header() {
  const pathname = usePathname();
  const { platform } = usePlatformDetection();

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-4">
        <nav
          aria-label="Primary navigation"
          // A hairline: half a pixel on sharp screens, one pixel elsewhere.
          className="pointer-events-auto mx-auto flex h-16 max-w-[69.5rem] items-center justify-between gap-4 rounded-3xl border-[0.5px] border-primary-50/8 bg-primary-950/95 px-4 text-primary-50 shadow-[0_16px_40px_-20px_rgb(0_0_0/0.3)] supports-backdrop-filter:bg-primary-950/80 supports-backdrop-filter:backdrop-blur-xl supports-backdrop-filter:backdrop-saturate-125 sm:h-18 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]"
        >
          <Link
            href="/"
            aria-label="Mains — home"
            className="flex h-9 shrink-0 items-center gap-2 justify-self-start rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-50"
          >
            <HeaderIcon />
            <span className="text-lg font-semibold tracking-tight">Mains</span>
          </Link>

          <div className="hidden items-center gap-6 lg:flex xl:gap-9">
            {NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href || pathname.startsWith(`${link.href}/`);

              return (
                <Link
                  key={link.label}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  data-label={link.label}
                  className={cn(
                    // The hidden semibold copy reserves the active width so neighbours don't shift.
                    "relative flex flex-col items-center text-sm transition-colors after:invisible after:h-0 after:overflow-hidden after:font-semibold after:content-[attr(data-label)] hover:text-primary-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-50",
                    isActive
                      ? "font-semibold text-primary-50"
                      : "text-primary-200",
                  )}
                >
                  {link.label}
                  {link.label === "Mates" ? <NewBadge /> : null}
                  {link.label === "Bridge" ? <BetaBadge /> : null}
                </Link>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2 justify-self-end">
            <DownloadPill platform={platform} />
            <MobileMenu key={pathname} pathname={pathname} />
          </div>
        </nav>
      </header>
    </>
  );
}

function MobileMenu({ pathname }: { pathname: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktopQuery.matches) setIsOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    desktopQuery.addEventListener("change", closeOnDesktop);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
      desktopQuery.removeEventListener("change", closeOnDesktop);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className="relative lg:hidden"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((open) => !open)}
        className={cn(
          "flex size-10 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-primary-50/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-50",
          isOpen && "bg-primary-50/10",
        )}
      >
        <MenuToggle isOpen={isOpen} aria-hidden="true" className="size-5" />
      </button>

      <div
        id={menuId}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={cn(
          // Lines up with the bar's right edge and hangs just below it.
          "absolute top-full -right-4 mt-5 w-56 origin-top-right rounded-3xl border-[0.5px] border-primary-50/8 bg-primary-950 p-2 shadow-[0_24px_48px_-16px_rgb(0_0_0/0.6)] sm:-right-6 sm:mt-6 transition-[opacity,translate,scale,visibility] duration-300 ease-spring-critical motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:transition-none",
          isOpen
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible pointer-events-none -translate-y-3 scale-95 opacity-0",
        )}
      >
        {NAV_LINKS.map((link) => {
          const isActive =
            pathname === link.href || pathname.startsWith(`${link.href}/`);

          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive ? "page" : undefined}
              onClick={() => setIsOpen(false)}
              className={cn(
                "flex min-h-11 items-center rounded-xl px-3 text-sm transition-colors hover:bg-primary-50/10 hover:text-primary-50 focus-visible:outline-2 focus-visible:outline-primary-50",
                isActive
                  ? "bg-primary-50/10 font-semibold text-primary-50"
                  : "text-primary-200",
              )}
            >
              {link.label}
              {link.label === "Mates" ? <NewBadge inline /> : null}
              {link.label === "Bridge" ? <BetaBadge inline /> : null}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

const FLOATING_BADGE_POSITION = "absolute -top-2 -right-2.5 rotate-12";

function NewBadge({ inline = false }: { inline?: boolean }) {
  return (
    <span
      className={cn(
        "mates-new-badge pointer-events-none inline-flex h-3.75 shrink-0 items-center gap-0.5 rounded-[5px] px-1.5 text-[9px] leading-none font-bold tracking-widest text-[#442a12]",
        inline ? "ml-auto" : `${FLOATING_BADGE_POSITION} translate-x-1 -translate-y-0.5`,
      )}
    >
      <Sparkles aria-hidden="true" className="size-2 shrink-0 fill-current" />
      <span>NEW</span>
    </span>
  );
}

function BetaBadge({ inline = false }: { inline?: boolean }) {
  return (
    <span
      className={cn(
        "beta-badge pointer-events-none inline-flex items-center overflow-hidden rounded-full px-1.5 py-0.5 text-[9px] leading-none font-semibold tracking-[0.14em] text-[#1c1030]",
        inline ? "relative ml-auto" : FLOATING_BADGE_POSITION,
      )}
    >
      <span aria-hidden="true" className="beta-badge-sheen" />
      <span className="relative">BETA</span>
    </span>
  );
}

function HeaderIcon() {
  return <Mains aria-hidden="true" className="h-4 w-auto shrink-0" />;
}

function DownloadPill({ platform }: { platform: Platform }) {
  if (platform === "other" || (platform === "ios" && !MAINS_APP_STORE_URL)) {
    return (
      <span
        aria-disabled
        className="flex h-8 shrink-0 cursor-default items-center rounded-full border border-primary-700/50 px-4 text-xs font-medium text-primary-300 sm:text-sm"
      >
        Coming Soon
      </span>
    );
  }

  return (
    <Link
      href={platform === "ios" ? MAINS_APP_STORE_URL! : MAINS_DOWNLOAD_DMG_URL}
      target={platform === "ios" ? "_blank" : undefined}
      rel={platform === "ios" ? "noopener noreferrer" : undefined}
      aria-label={
        platform === "ios"
          ? "Download Mains for iPhone on the App Store"
          : "Download Mains for macOS"
      }
      className="flex h-9 shrink-0 items-center gap-2 rounded-full bg-primary-50 px-4 text-xs font-medium text-primary-950 transition-colors hover:bg-primary-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-50 sm:text-sm"
    >
      <Apple width={14} height={14} />
      {platform === "ios" ? "App Store" : "Download"}
    </Link>
  );
}
