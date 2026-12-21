import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CASE_STUDY_BODIES } from "@/components/case-study";
import { PageFrame } from "@/components/PageFrame";
import { CASE_STUDIES, type CaseStudyEntry, caseStudyPath, findCaseStudy } from "@/lib/case-studies";
import { SITE_NAME, SITE_OG_IMAGE, SITE_URL, absoluteUrl, homeHref } from "@/lib/site";

/**
 * Every case study at /work/<slug>, one prerendered page per registry entry
 * (src/lib/case-studies.ts). To add one: an entry there, a body in
 * src/components/case-study/index.ts, and a link from Projects or Experience.
 */

type Params = Promise<{ slug: string }>;

/* Only the registry's slugs are built. Any other /work path is not exported,
   so it is a real 404 (firebase.json keeps /work/* out of its rewrite). */
export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return CASE_STUDIES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const study = findCaseStudy((await params).slug);
  if (!study) return {};
  const path = caseStudyPath(study.slug);
  return {
    title: `${study.name} case study | ${SITE_NAME}`,
    description: study.description,
    // Without its own canonical a page inherits the home page's.
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: path,
      siteName: SITE_NAME,
      locale: "en_US",
      title: study.headline,
      description: study.description,
      // A page's openGraph replaces the root layout's whole block, so the
      // image is restated here; the share card is then the large one.
      images: [SITE_OG_IMAGE],
    },
  };
}

/** Article structured data, escaped so no string in it can close the script tag. */
function articleJsonLd(study: CaseStudyEntry): string {
  const url = absoluteUrl(caseStudyPath(study.slug));
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: study.headline,
    description: study.description,
    url,
    mainEntityOfPage: url,
    image: absoluteUrl(SITE_OG_IMAGE.url),
    author: { "@type": "Person", name: SITE_NAME, url: SITE_URL },
  }).replace(/</g, "\\u003c");
}

export default async function CaseStudyPage({ params }: { params: Params }) {
  const study = findCaseStudy((await params).slug);
  if (!study) notFound();
  const Body = CASE_STUDY_BODIES[study.slug];
  // The letterhead's way back leads to the section that links here.
  const back =
    study.section === "experience"
      ? { href: homeHref("experience"), label: "Experience" }
      : { href: homeHref("projects"), label: "All work" };
  return (
    <PageFrame back={back}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: articleJsonLd(study) }} />
      <Body />
    </PageFrame>
  );
}
