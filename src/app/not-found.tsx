import type { Metadata } from "next";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { PageFrame } from "@/components/PageFrame";
import { TextButton } from "@/components/ui";
import { SITE_NAME, homeHref } from "@/lib/site";

/* Exported as out/404.html, which Firebase serves with a 404 status for any
   path that is not a page: a mistyped case study, a missing file. Next adds
   its own noindex tag; the robots block here replaces the root layout's
   "index, follow", which would otherwise be printed beside it. */
export const metadata: Metadata = {
  title: `Page not found | ${SITE_NAME}`,
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <PageFrame>
      <section
        aria-labelledby="not-found-title"
        className="mx-auto flex min-h-[100dvh] max-w-[1280px] flex-col justify-center px-6 pb-24 pt-36 lg:px-10"
      >
        <p className="eyebrow mb-5">
          <span className="ledger text-aurum-300">404</span>
          <span aria-hidden className="h-px w-6 bg-hairline-gold" />
          Not found
        </p>
        <h1
          id="not-found-title"
          className="max-w-[18ch] font-display text-[2.5rem] font-normal leading-[1.05] tracking-[-0.01em] text-ivory-100 sm:text-[3.25rem] lg:text-[4.5rem]"
        >
          This page is not in the portfolio.
        </h1>
        <p className="mt-8 max-w-[62ch] font-sans text-[17px] leading-[1.7] text-ivory-200">
          The address may be mistyped, or the page may have moved. The selected work and every case study are linked from
          the portfolio.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <TextButton variant="primary" href={homeHref("projects")} icon={<ArrowRight size={16} weight="light" />}>
            See the selected work
          </TextButton>
          <TextButton variant="secondary" href="/" className="rule-hover text-aurum-300 hover:text-aurum-200">
            Back to the portfolio
          </TextButton>
        </div>
      </section>
    </PageFrame>
  );
}
