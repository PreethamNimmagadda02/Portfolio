"use client";

/**
 * Projects: the selected-work dossier.
 *
 * Seven rows, one open at a time. Each header is a button (aria-expanded,
 * aria-controls) and each panel a region whose height is animated by the
 * foundation's .grid-accordion class (grid-template-rows 0fr to 1fr), so no
 * height is ever measured. Inside an open panel the copy fades in and the
 * product's screenshot wipes in from the left behind a hairline frame. A
 * build with a benchmark sets its figures as a small ledger under the
 * description. The one with the strongest measured
 * result leads the list and opens first.
 *
 * Screenshots rest in the same warm photogravure grade as the portrait, so
 * products built in their own palettes sit in this one, and lift to full
 * colour under the hand. On a desktop, a closed row with a screenshot sends a
 * small graded plate after the cursor, the way a print is slid across a
 * table for a closer look.
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, GithubLogo, Plus, X } from "@phosphor-icons/react";
import { motion, AnimatePresence, useInView, EASE_HEAVY, EASE_SETTLE, type Variants } from "@/lib/motion";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useSheen } from "@/hooks/use-sheen";
import { useFollowPointer } from "@/hooks/use-follow-pointer";
import { useMediaQuery } from "@/lib/viewport-store";
import { LedgerNumber, SectionHeading, TextButton } from "@/components/ui";
import { PlateGlass } from "@/components/ui/Plate";
import { cn, jumpTo, LETTERHEAD_BAND, pad2, scrollAlongside } from "@/lib/utils";
import { rememberReturnPoint, returnPointFor } from "@/lib/session";
import { type CaseStudySlug, caseStudyPath } from "@/lib/case-studies";
/* Public paths to the committed screenshots, keyed by project slug. The map
   may be partial: rows without a key render no image column.

   Each fills its plate edge to edge, so each is exactly 1600 by 1000 (16:10,
   the plate's shape) and the plate shows it whole: a screenshot plate is
   flush, with no oversize and no drift to crop an edge at rest (only the
   hover zoom trims the edges, while the hand is on it).
   Capture at a 16:10 viewport and scale down rather than cropping a capture
   of another shape. CtrlAsk is a 1360 by 850 capture; FestFlow a 1800 by
   1088 one cut at 1732 wide, where the page's own dark band begins; CareerOps
   is cropped from a window capture, clear of the window's edge. The trading
   crew is its Flask front end with a finished report, cropped to 16:10 from a
   1280 wide capture; Agentic VS Code is the packaged build itself at 1440 by
   900, in a clean profile with Cline open and a task drafted but not sent.
   The data bot is a real reply (Claude's SQL, the guard, Postgres, the bot's
   own Block Kit message) drawn in a chat frame at 1280 by 800, since the demo
   has no workspace to post in. */
const shots: Record<string, string> = {
  "college-central": "/projects/college-central.webp",
  festflow: "/projects/festflow.webp",
  careerops: "/projects/careerops.webp",
  ctrlask: "/projects/ctrlask.webp",
  "ai-trading-system": "/projects/ai-trading-system.webp",
  "agentic-vs-code": "/projects/agentic-vs-code.webp",
  "slack-ai-data-bot": "/projects/slack-ai-data-bot.webp",
};

/** One measured result, set as a ledger figure under the description. */
interface ProjectResult {
  /** The figure exactly as it reads: "97.3%", "14,710". */
  figure: string;
  /** What it counts, in a word or two. */
  unit: string;
}

interface ProjectData {
  slug: string;
  title: string;
  description: string;
  tags: string[];
  links: { demo: string; repo: string };
  status: "Live" | "Complete";
  /** Measured results already on record: a benchmark, or use in production. */
  results?: ProjectResult[];
  /** The caption over the results. Defaults to "Benchmark". */
  resultsLabel?: string;
  /** The build's case study, by slug (src/lib/case-studies.ts): how it was made and measured. */
  caseStudy?: CaseStudySlug;
}

const projects: ProjectData[] = [
  {
    slug: "ctrlask",
    title: "CtrlAsk",
    description:
      "Question answering over long PDFs where every answer cites its page and block, outlined on the page itself. A Claude router sends each question to hybrid vector search or a PageIndex-style tree agent over Docling-parsed documents. Each answer costs under half a cent.",
    tags: ["Agentic RAG", "Docling", "PageIndex", "Claude API", "pgvector", "FastAPI", "Python"],
    links: {
      demo: "https://github.com/PreethamNimmagadda02/Docling-PageIndex-RAG",
      repo: "https://github.com/PreethamNimmagadda02/Docling-PageIndex-RAG",
    },
    status: "Complete",
    results: [
      { figure: "97.3%", unit: "Correct" },
      { figure: "599", unit: "Questions" },
      { figure: "14,710", unit: "Pages" },
    ],
    caseStudy: "ctrlask",
  },
  {
    slug: "college-central",
    title: "College Central",
    description:
      "Grades, timetables, the academic calendar and the campus map behind one college sign-in, launched independently at IIT (ISM) Dhanbad. Gemini reads grade sheets and calendars from PDFs, each college can run its own copy, and guests can try it with sample data.",
    tags: ["React", "TypeScript", "Firebase", "Gemini", "PWA", "Tailwind CSS", "Vite"],
    links: { demo: "https://college-central-7fab2.web.app/", repo: "https://github.com/PreethamNimmagadda02/College-Central" },
    status: "Live",
    resultsLabel: "Unofficial launch at IIT (ISM)",
    results: [
      { figure: "700+", unit: "Students" },
      { figure: "17", unit: "Admin modules" },
      { figure: "170", unit: "Unit tests" },
    ],
    caseStudy: "college-central",
  },
  {
    slug: "careerops",
    title: "CareerOps",
    description:
      "Scans 1000+ company job boards every six hours into one shared pool, filters it against each user's profile, and has an LLM grade every shortlisted role against their CV, all tracked in one dashboard on AWS.",
    tags: ["TypeScript", "Playwright", "PostgreSQL", "Next.js", "NVIDIA Nemotron", "Terraform", "AWS"],
    links: {
      demo: "https://rnqvowgq45.execute-api.ap-southeast-2.amazonaws.com/",
      repo: "https://github.com/PreethamNimmagadda02/CareerOps",
    },
    status: "Live",
    caseStudy: "careerops",
  },
  {
    slug: "festflow",
    title: "FestFlow",
    description:
      "Multi-agent AI that turns event requirements into complete logistical plans. Scheduling, budgets and vendor coordination, generated automatically.",
    tags: ["Agentic AI", "AI Agents", "React", "Firebase", "Gemini API"],
    links: { demo: "https://festflow-805bb.web.app/", repo: "https://github.com/PreethamNimmagadda02/FestFlow" },
    status: "Live",
  },
  {
    slug: "ai-trading-system",
    title: "AI Trading System",
    description:
      "Four AI agents that read live market news on a stock, then draft trading strategies, plan how to execute them and assess the risk, ending in one report.",
    tags: ["Python", "CrewAI", "Claude API", "Financial Tech"],
    links: {
      demo: "https://github.com/PreethamNimmagadda02/Automated-Financial-Trading-Strategy-System",
      repo: "https://github.com/PreethamNimmagadda02/Automated-Financial-Trading-Strategy-System",
    },
    status: "Complete",
  },
  {
    slug: "agentic-vs-code",
    title: "Agentic VS Code",
    description:
      "A custom VS Code build with agentic AI at its core. Natural language becomes working code, and routine project work runs itself.",
    tags: ["Electron", "TypeScript", "Agentic AI", "LLMs"],
    links: {
      demo: "https://github.com/PreethamNimmagadda02/Agentic-VS-Code",
      repo: "https://github.com/PreethamNimmagadda02/Agentic-VS-Code",
    },
    status: "Complete",
  },
  {
    slug: "slack-ai-data-bot",
    title: "Slack AI Data Bot",
    description:
      "A Slack assistant that turns plain English into PostgreSQL insights, with auto-generated charts, one-click CSV exports and smart query caching built in.",
    tags: ["Node.js", "Claude API", "PostgreSQL", "Slack API", "NLP"],
    links: {
      demo: "https://github.com/PreethamNimmagadda02/Slack-AI-Data-Bot",
      repo: "https://github.com/PreethamNimmagadda02/Slack-AI-Data-Bot",
    },
    status: "Complete",
  },
];

/* The build with the strongest measured result opens first. */
const DEFAULT_OPEN = "ctrlask";

/* The panel's travel, matching .grid-accordion in globals.css. */
const ACCORDION_S = 0.65;
/* Room left under a panel scrolled into view. */
const REVEAL_MARGIN = 24;

/**
 * The document offset a row's header settles at once the other panels have
 * closed: every panel above it that is open, or still closing, gives its
 * height back as this row opens. Measured at the click, before anything moves.
 */
function settledHeaderTop(slug: string): number | null {
  const header = document.getElementById(`project-${slug}-trigger`);
  if (!header) return null;
  const top = header.getBoundingClientRect().top;
  let settled = top + window.scrollY;
  for (const { slug: other } of projects) {
    if (other === slug) continue;
    const panel = document.getElementById(`project-${other}-panel`);
    if (panel && panel.getBoundingClientRect().top < top) settled -= panel.offsetHeight;
  }
  return settled;
}

/* The return point never changes during a page's life; it is read once. */
const subscribeNever = () => () => {};
const readReturnSlug = () => {
  const slug = returnPointFor("projects");
  return slug && projects.some((project) => project.slug === slug) ? slug : null;
};
const noReturnSlug = () => null;

/* Rows rise 12px once, 800ms, staggered 70ms (hierarchy). */
const rowVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: EASE_SETTLE, delay: i * 0.07 },
  }),
};

/* Panel copy fades in after the grid has begun to open (state). */
const copyVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.35, delay: 0.2, ease: EASE_SETTLE } },
};

/* The product is unveiled: a left-to-right wipe behind the frame
   (storytelling). Both keyframes carry the same units so every
   intermediate value is valid CSS. */
const plateVariants: Variants = {
  hidden: { clipPath: "inset(0 100% 0 0)" },
  show: { clipPath: "inset(0 0% 0 0)", transition: { duration: 0.9, delay: 0.2, ease: EASE_HEAVY } },
};

/* On close the copy is gone within the first 230ms but the node stays
   mounted for the full 650ms grid collapse, so the panel keeps its height
   while the rows above it settle. */
const EXIT_SLOW = { opacity: [1, 0, 0], transition: { duration: 0.65, times: [0, 0.35, 1], ease: "linear" as const } };
const EXIT_FAST = { opacity: 0, transition: { duration: 0.2 } };

interface ProjectRowProps {
  project: ProjectData;
  index: number;
  open: boolean;
  /** True once the list has scrolled into view; gates the panel reveal. */
  ready: boolean;
  reduced: boolean;
  onToggle: (slug: string) => void;
  /** Reports the row under the hand, for the preview plate. */
  onHover: (slug: string | null) => void;
}

function ProjectRow({ project, index, open, ready, reduced, onToggle, onHover }: ProjectRowProps) {
  const { slug, title, description, tags, links, status, results, resultsLabel = "Benchmark", caseStudy } = project;
  const triggerId = `project-${slug}-trigger`;
  const panelId = `project-${slug}-panel`;
  const shot = shots[slug];
  const isLive = status === "Live";
  const plate = shot ? <ScreenshotPlate src={shot} title={title} href={isLive ? links.demo : undefined} /> : null;

  return (
    <motion.div
      variants={rowVariants}
      custom={index}
      initial={reduced ? false : "hidden"}
      animate={ready ? "show" : "hidden"}
      data-open={open}
      className={cn(
        "border-t border-hairline last:border-b",
        "transition-colors duration-300 ease-heavy",
        "has-[button:hover]:border-t-hairline-strong data-[open=true]:border-t-hairline-strong"
      )}
    >
      <h3>
        <button
          type="button"
          id={triggerId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => {
            onToggle(slug);
            onHover(null);
          }}
          onPointerEnter={() => onHover(open ? null : slug)}
          onPointerLeave={() => onHover(null)}
          data-cursor={open ? "Close" : "Open"}
          className="group relative w-full grid grid-cols-12 items-center h-[84px] lg:h-[112px] text-left"
        >
          {/* A gold rule drawn along the row's own hairline under the hand,
              the motif the ledger, the Index and the chapter turn share. */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-px h-px origin-left scale-x-0 bg-aurum-300/60 transition-transform duration-700 ease-heavy group-hover:scale-x-100 group-focus-visible:scale-x-100"
          />
          {/* Hanging index. The rows of a dossier should be numbered. */}
          <span
            aria-hidden
            className="ledger hidden lg:block lg:col-span-1 caption text-ivory-300 transition-colors duration-300 ease-heavy group-hover:text-aurum-300"
          >
            {pad2(index + 1)}
          </span>

          {/* No text colour utility here: .foil paints the glyphs from a
              gradient and needs the transparent fill it sets to survive. The
              transition names background-position beside translate for the
              same reason: a transition utility replaces .foil's own, and the
              band then jumps past the glyphs instead of sweeping through. */}
          <span
            className={cn(
              "col-span-11 sm:col-span-8 lg:col-span-5 pr-4",
              "font-display font-normal text-[26px] leading-none tracking-[-0.01em] lg:text-[clamp(2rem,3.1vw,2.75rem)]",
              "foil [transition:translate_500ms_var(--ease-heavy),background-position_1100ms_var(--ease-heavy)] group-hover:translate-x-[10px]"
            )}
          >
            {title}
          </span>

          <span
            className={cn(
              "sr-only sm:not-sr-only sm:flex sm:items-center sm:gap-2.5 sm:col-span-3 lg:col-span-2",
              "caption tabular-nums",
              isLive ? "text-aurum-300" : "text-ivory-300"
            )}
          >
            {/* A live build gets a breathing gold detent. Nothing else on the
                row moves on its own, so it is the one thing that reads as
                still running. */}
            {isLive ? <span aria-hidden className="breathe size-1.5 shrink-0 bg-aurum-300" /> : null}
            {status}
          </span>

          <span className="hidden lg:block lg:col-span-3 caption tabular-nums text-ivory-300">
            {tags[0]}
          </span>

          <span
            aria-hidden
            className="col-span-1 justify-self-end inline-flex text-ivory-200 transition-colors duration-300 group-hover:text-ivory-100"
          >
            {reduced ? (
              open ? (
                <X size={20} weight="light" />
              ) : (
                <Plus size={20} weight="light" />
              )
            ) : (
              <motion.span
                className="inline-flex"
                animate={{ rotate: open ? 45 : 0 }}
                transition={{ duration: 0.4, ease: EASE_HEAVY }}
              >
                <Plus size={20} weight="light" />
              </motion.span>
            )}
          </span>
        </button>
      </h3>

      {/* The tint bleeds to the container's padding edges while the content
          stays on the grid; the inner div is the foundation's clipped track. */}
      <div id={panelId} role="region" aria-labelledby={triggerId} className="grid-accordion -mx-6 lg:-mx-10" data-open={open}>
        <div className="bg-obsidian-1/60" inert={!open}>
          <AnimatePresence>
            {open ? (
              <motion.div
                key="panel"
                exit={reduced ? EXIT_FAST : EXIT_SLOW}
                className="grid grid-cols-12 gap-x-6 lg:gap-x-10 gap-y-8 px-6 lg:px-10 pt-2 pb-10"
              >
                <motion.div
                  variants={copyVariants}
                  initial="hidden"
                  animate={ready ? "show" : "hidden"}
                  transition={reduced ? { duration: 0.2, delay: 0 } : undefined}
                  className={cn("col-span-12 flex flex-col items-start", plate ? "lg:col-span-6" : "lg:col-span-9")}
                >
                  <p className="font-sans text-[17px] leading-[1.6] text-ivory-200 max-w-[52ch]">{description}</p>

                  {/* The measured result, ruled like the Achievements ledger:
                      the figures carry it, so the description no longer
                      repeats them. Each figure turns gold under the hand. */}
                  {results ? (
                    <div className="mt-8 w-full max-w-[52ch]">
                      <p className="caption text-aurum-300">{resultsLabel}</p>
                      <dl className="mt-4 grid grid-cols-3 border-t border-hairline">
                        {results.map((result, i) => (
                          <div
                            key={result.unit}
                            className={cn(
                              "group/figure flex flex-col-reverse gap-2.5 pt-4",
                              i > 0 && "border-l border-hairline pl-4 sm:pl-5"
                            )}
                          >
                            <dt className="caption text-ivory-300">{result.unit}</dt>
                            <dd>
                              <LedgerNumber
                                value={result.figure}
                                delayMs={i * 120}
                                className="font-display text-[1.75rem] leading-none text-ivory-100 transition-colors duration-300 ease-heavy group-hover/figure:text-aurum-200 sm:text-[2.25rem]"
                              />
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ) : null}

                  {/* Small caps and a wide gutter carry the separation here.
                      A hairline between items does not survive the wrap: the
                      stack runs to two lines at this column width, and a
                      divider drawn before each entry leaves the second line
                      starting with a rule and no tag in front of it. */}
                  <ul
                    className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2.5 caption tabular-nums text-ivory-300"
                    aria-label="Stack"
                  >
                    {tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>

                  <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
                    {caseStudy ? (
                      <TextButton
                        variant="secondary"
                        href={caseStudyPath(caseStudy)}
                        onClick={() => rememberReturnPoint("projects", slug)}
                        className="rule-hover text-aurum-300 hover:text-aurum-200"
                        icon={<ArrowRight size={14} weight="light" />}
                      >
                        Read the case study
                      </TextButton>
                    ) : null}
                    {isLive ? (
                      <TextButton
                        variant="secondary"
                        href={links.demo}
                        className="rule-hover text-aurum-300 hover:text-aurum-200"
                        icon={<ArrowUpRight size={14} weight="light" />}
                      >
                        Open live site
                      </TextButton>
                    ) : null}
                    <TextButton
                      variant="secondary"
                      href={links.repo}
                      className="rule-hover text-aurum-300 hover:text-aurum-200"
                      icon={<GithubLogo size={14} weight="light" />}
                    >
                      View source
                    </TextButton>
                  </div>
                </motion.div>

                {plate ? (
                  <div className="col-span-12 lg:col-span-6">
                    {reduced ? (
                      plate
                    ) : (
                      <motion.div variants={plateVariants} initial="hidden" animate={ready ? "show" : "hidden"}>
                        {plate}
                      </motion.div>
                    )}
                  </div>
                ) : null}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * A product screenshot as a framed plate. It rests in the photogravure grade
 * and lifts to colour under the hand (or keyboard focus) by raising a colour
 * layer's opacity, so the filter is painted once and never animated. For a
 * live product the whole plate is the way in.
 *
 * The glass is the portrait's (PlateGlass), set flush: at rest the interface
 * is seen whole, so it does not drift and only the outer bezel frames it.
 * Under the hand it expands a little toward the viewer, inside the frame.
 */
function ScreenshotPlate({ src, title, href }: { src: string; title: string; href?: string }) {
  const sheen = useSheen();
  const frame = (
    <PlateGlass
      flush
      overlay={
        href ? (
          <span
            aria-hidden
            className="absolute bottom-6 left-6 z-2 inline-flex translate-y-1 items-center gap-2 caption text-ivory-100 opacity-0 transition-[opacity,translate] duration-500 ease-heavy group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
          >
            Visit the live site
            <ArrowUpRight size={12} weight="light" />
          </span>
        ) : null
      }
    >
      <div className="absolute inset-0 transition-transform duration-1400 ease-settle group-hover:scale-[1.035]">
        <Image
          src={src}
          alt={`Screenshot of ${title}`}
          width={1600}
          height={1000}
          className="plate-mono block h-full w-full object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 opacity-0 transition-opacity duration-900 ease-heavy group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <Image src={src} alt="" width={1600} height={1000} className="block h-full w-full object-cover" />
        </div>
      </div>
    </PlateGlass>
  );

  const classes = "group sheen relative block aspect-[16/10] overflow-hidden";

  if (href) {
    return (
      <a
        {...sheen}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Visit ${title}, opens the live site`}
        data-cursor="Visit"
        className={classes}
      >
        {frame}
      </a>
    );
  }

  return (
    <div {...sheen} className={classes}>
      {frame}
    </div>
  );
}

/**
 * The preview plate that follows the cursor over a closed row. Every plate
 * is mounted once and cross-fades by opacity, so moving from one row to the
 * next dissolves the prints rather than swapping them. The plate leans a few
 * degrees into its travel and straightens as it catches up.
 *
 * Portalled to the body: the section sits inside a content-visibility
 * wrapper, and containment makes that wrapper the containing block for fixed
 * descendants, which would measure the plate from the section instead of the
 * viewport. It only ever renders on the client (enabled is false on the
 * server and through hydration), so the portal target always exists.
 */
function HoverPreview({ slug, enabled, preload }: { slug: string | null; enabled: boolean; preload: boolean }) {
  const nodeRef = useRef<HTMLDivElement>(null);

  const write = useCallback((x: number, y: number, dx: number) => {
    const el = nodeRef.current;
    if (!el) return;
    const lean = Math.max(-7, Math.min(7, dx * 0.12));
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${lean.toFixed(2)}deg)`;
  }, []);

  useFollowPointer({ lerp: 0.14, enabled, write });

  /* The plate sits in the viewport's corner, so the browser treats its prints
     as visible and lazy loading never defers them. They are mounted once the
     list scrolls into view (or on a first hover, whichever comes first), so
     about 490 KB of screenshots never compete with the cover. */
  const [primed, setPrimed] = useState(false);
  if ((slug || preload) && !primed) setPrimed(true);

  if (!enabled) return null;
  const entries = Object.entries(shots);

  return createPortal(
    <div ref={nodeRef} aria-hidden className="pointer-events-none fixed left-0 top-0 z-40 origin-top-left will-change-transform">
      <div
        className={cn(
          "relative -translate-x-1/2 -translate-y-1/2 transition-[opacity,scale] duration-500 ease-heavy",
          slug ? "scale-100 opacity-100" : "scale-[0.86] opacity-0"
        )}
      >
        <div className="relative aspect-[16/10] w-[21rem] overflow-hidden bg-obsidian-1">
          {primed && entries.map(([key, src]) => (
            <Image
              key={key}
              src={src}
              alt=""
              width={672}
              height={420}
              className={cn(
                "plate-mono absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-heavy",
                key === slug ? "opacity-100" : "opacity-0"
              )}
            />
          ))}
          <span className="pointer-events-none absolute inset-0 border border-hairline-strong" />
          <span className="pointer-events-none absolute inset-2 border border-hairline" />
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function Projects() {
  const reduced = useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);
  const inView = useInView(listRef, { once: true, amount: 0.1 });
  /* Back from a case study, the row it was read from, whichever that was.
     Null on the server and through hydration, so the prerendered page (the
     default row open) hydrates as it was built, then the row switches. */
  const returnSlug = useSyncExternalStore(subscribeNever, readReturnSlug, noReturnSlug);
  /* Undefined until the reader opens or closes a row: until then the open
     row is the returned one, or the default. */
  const [chosenSlug, setChosenSlug] = useState<string | null | undefined>(undefined);
  const openSlug = chosenSlug === undefined ? (returnSlug ?? DEFAULT_OPEN) : chosenSlug;
  /* A restored row is already open when the page arrives: no travel, until
     the reader's first click. */
  const instant = chosenSlug === undefined && returnSlug !== null;
  /* The row being opened by a click, and where its header will settle. */
  const reveal = useRef<{ slug: string; headerTop: number } | null>(null);
  const [hoverSlug, setHoverSlug] = useState<string | null>(null);
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine) and (min-width: 1024px)");
  const previewEnabled = finePointer && !reduced;

  const toggle = (slug: string) => {
    const headerTop = openSlug === slug ? null : settledHeaderTop(slug);
    reveal.current = headerTop === null ? null : { slug, headerTop };
    setChosenSlug(openSlug === slug ? null : slug);
  };

  /* Keep a row opened by a click on screen. Its panel's full height is known
     the moment it mounts (the track clips it; the content keeps its size), so
     the scroll is planned against the settled layout and travels with the
     accordion: down only as far as shows the whole panel, never so far that
     the header slides under the letterhead, and back up when a panel closing
     above has carried the header out of view. */
  useEffect(() => {
    const pending = reveal.current;
    reveal.current = null;
    if (!pending || pending.slug !== openSlug) return;
    const header = document.getElementById(`project-${pending.slug}-trigger`);
    const track = document.getElementById(`project-${pending.slug}-panel`)?.firstElementChild;
    if (!header || !track) return;
    const viewTop = window.scrollY;
    const headerFirst = pending.headerTop - LETTERHEAD_BAND;
    const rowBottom = pending.headerTop + header.offsetHeight + track.scrollHeight;
    let target = viewTop;
    if (pending.headerTop < viewTop + LETTERHEAD_BAND) target = headerFirst;
    else if (rowBottom > viewTop + window.innerHeight - REVEAL_MARGIN)
      target = Math.min(headerFirst, rowBottom - window.innerHeight + REVEAL_MARGIN);
    if (Math.abs(target - viewTop) > 2) scrollAlongside(target, ACCORDION_S);
  }, [openSlug]);

  /* ...and bring that row into view at once, as though the reader never left.
     One frame first, for the snapped layout to commit. */
  useEffect(() => {
    if (!returnSlug) return;
    const raf = requestAnimationFrame(() => void jumpTo(`project-${returnSlug}-trigger`));
    return () => cancelAnimationFrame(raf);
  }, [returnSlug]);
  // Only rows that have a print to show send the plate out.
  const hover = (slug: string | null) => setHoverSlug(slug && shots[slug] ? slug : null);

  return (
    <section id="projects" aria-labelledby="projects-heading" className="relative w-full py-32 lg:py-40">
      <HoverPreview slug={hoverSlug} enabled={previewEnabled} preload={inView} />
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="grid grid-cols-12 gap-x-6 lg:gap-x-10">
          <div className="col-span-12 lg:col-span-8">
            <SectionHeading
              id="projects-heading"
              chapter="projects"
              eyebrow="SOURCE LINKED FOR EVERY BUILD"
              title="Selected work."
              subtext="Seven builds, three of them live."
            />
          </div>

          <div ref={listRef} data-instant={instant || undefined} className="col-span-12 mt-16 lg:mt-20">
            {projects.map((project, i) => (
              <ProjectRow
                key={project.slug}
                project={project}
                index={i}
                open={openSlug === project.slug}
                ready={inView}
                reduced={reduced}
                onToggle={toggle}
                onHover={hover}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
