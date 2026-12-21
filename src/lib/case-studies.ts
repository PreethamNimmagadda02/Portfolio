/**
 * The case studies, one entry per page under /work.
 *
 * This list is the single source for which case studies exist and where they
 * live: the /work/[slug] route prerenders one page per entry and reads its
 * title and share card from here, the sitemap lists them, and Projects and
 * Experience link to them by slug. It is plain data on purpose, so the home
 * page can import it without pulling any case study's content into its
 * bundle; the page bodies are mapped to slugs in
 * src/components/case-study/index.ts.
 */

export interface CaseStudy {
  /** The path segment: the page lives at /work/<slug>. */
  slug: string;
  /** The project's name, as the page title prints it. */
  name: string;
  /** The share card's headline. */
  headline: string;
  /** The meta description and the share card's text. */
  description: string;
  /** Crawl priority in the sitemap. */
  priority: number;
  /** The home section that links here, where the letterhead's way back leads. */
  section: "projects" | "experience";
}

export const CASE_STUDIES = [
  {
    slug: "ctrlask",
    name: "CtrlAsk",
    headline: "CtrlAsk: answers from long PDFs, with the page to prove it",
    description:
      "How CtrlAsk answers questions over 14,710 pages of PDFs with page-level citations, how its 97.3% on 599 questions was measured, and what that number leaves out.",
    priority: 0.8,
    section: "projects",
  },
  {
    slug: "college-central",
    name: "College Central",
    headline: "College Central: a campus in one app, built for any college to run",
    description:
      "How College Central, launched independently at IIT (ISM) Dhanbad and used by more than 700 students, puts grades, timetables, the calendar and the campus map behind one college sign-in, is built to run one Firebase project per college, and lets a guest try it without touching real data.",
    priority: 0.7,
    section: "projects",
  },
  {
    slug: "careerops",
    name: "CareerOps",
    headline: "CareerOps: read every job board once, grade each role against the CV",
    description:
      "How CareerOps scans 1000+ company job boards every six hours into one shared pool, filters it for each user, grades every shortlisted role against the CV, and runs on AWS for an estimated $45 a month.",
    priority: 0.7,
    section: "projects",
  },
  {
    slug: "seva",
    name: "SEVA",
    headline: "SEVA: one picture of a parent's day, with the model kept to prose",
    description:
      "How SEVA, a care coordination service for families of elderly parents, writes a daily briefing where code computes every figure and the model only writes the prose.",
    priority: 0.7,
    section: "experience",
  },
] as const satisfies readonly CaseStudy[];

export type CaseStudyEntry = (typeof CASE_STUDIES)[number];
export type CaseStudySlug = CaseStudyEntry["slug"];

/** The page's path, for links and canonical URLs. */
export function caseStudyPath(slug: CaseStudySlug): `/work/${CaseStudySlug}` {
  return `/work/${slug}`;
}

/** The entry for a slug read from a URL, or undefined when there is no such page. */
export function findCaseStudy(slug: string): CaseStudyEntry | undefined {
  return CASE_STUDIES.find((study) => study.slug === slug);
}
