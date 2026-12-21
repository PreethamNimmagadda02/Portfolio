/**
 * The frame for every page other than home (the case studies and the 404):
 * the letterhead, the main column and a short colophon. The home letterhead
 * tracks the home page's chapters and its links fly between them, so these
 * pages get their own: the lockup leads back to the portfolio and a single
 * link returns to where the reader came from (the selected work, unless a
 * case study was reached from Experience).
 *
 * A server component: the lockup and the button bring their own client code.
 */

import type { ReactNode } from "react";
import { BrandLockup } from "@/components/ui/BrandMark";
import { TextButton } from "@/components/ui";
import { homeHref } from "@/lib/site";

export function PageFrame({
  children,
  back = { href: homeHref("projects"), label: "All work" },
}: {
  children: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[calc(100%+1px)] border-b border-hairline bg-obsidian-1/92 backdrop-blur-[12px]"
        />
        <div className="relative z-10 mx-auto flex h-16 w-full max-w-[1280px] items-center justify-between px-6 lg:px-10">
          {/* A full load, not a client route change: the home page's loader,
              WebGL scene and scroll engine expect to start fresh. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" aria-label="Preetham Nimmagadda, AI architect: the portfolio" className="group shrink-0">
            <BrandLockup />
          </a>
          <TextButton
            variant="secondary"
            href={back.href}
            className="text-[13px] tracking-[-0.01em] text-aurum-300 hover:text-aurum-200"
          >
            {back.label}
          </TextButton>
        </div>
      </header>

      <main id="main-content" className="relative min-h-[100dvh] bg-obsidian-0 overflow-x-clip">
        {children}
      </main>

      <footer className="border-t border-hairline">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-10 lg:px-10">
          <p className="caption text-ivory-300">Preetham Nimmagadda · AI Architect</p>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="caption text-aurum-300 transition-colors duration-300 hover:text-aurum-200">
            Back to the portfolio
          </a>
        </div>
      </footer>
    </>
  );
}
