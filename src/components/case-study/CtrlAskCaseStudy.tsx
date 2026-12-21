"use client";

/**
 * The CtrlAsk case study: how the system is built, how its 97.3% was
 * measured, and what that figure leaves out.
 *
 * Every figure here is taken from the repository's own README (the bank
 * benchmark, the held-out FinanceBench test, the other-PDF rounds and the
 * build notes), so the page restates the record and adds nothing to it.
 * Ranges are written "3.2 to 7.0" because the copy check allows no dashes.
 */

import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import { GithubLogo } from "@phosphor-icons/react";
import { InViewClass } from "@/components/Reveal";
import { LedgerNumber, SectionHeading, TextButton } from "@/components/ui";
import { PlateGlass } from "@/components/ui/Plate";
import { cn } from "@/lib/utils";

const REPO = "https://github.com/PreethamNimmagadda02/Docling-PageIndex-RAG";

const BODY = "font-sans text-[17px] leading-[1.7] text-ivory-200 max-w-[62ch]";

/* ------------------------------------------------------------------------
   The record
   ------------------------------------------------------------------------ */

const HEADLINE_FIGURES = [
  { figure: "97.3%", unit: "Correct, of 599" },
  { figure: "14,710", unit: "Pages" },
  { figure: "122", unit: "Documents" },
  { figure: "$0.0044", unit: "Per answer" },
];

interface Station {
  name: string;
  tool: string;
  note: string;
}

const STATIONS_BEFORE: Station[] = [
  {
    name: "Parse once",
    tool: "Docling",
    note: "Each PDF is parsed one time. One adapter turns it into chunks, a section tree, pages and the box around every block, all sharing one set of IDs.",
  },
  {
    name: "Pick the document",
    tool: "Claude Haiku",
    note: "One call matches the document a question names against a catalog of titles and descriptions. Search is scoped to it, or runs over everything when unsure.",
  },
  {
    name: "Route",
    tool: "Claude Haiku",
    note: "A classifier picks the path. A fast answer without enough evidence escalates to the deep one.",
  },
];

const LANES = [
  {
    name: "Fast path",
    system: "System A runs only this",
    note: "Postgres full text and pgvector, fused by rank to the top 60, reranked to 12 by bge-reranker, then an evidence gate.",
  },
  {
    name: "Deep path",
    system: "System B runs only this",
    note: "The top three documents, one agent each, in parallel. Each agent reads a PageIndex tree through two read-only tools: the structure, and a page.",
  },
];

const STATION_AFTER: Station = {
  name: "Cite and check",
  tool: "Code",
  note: "Every claim cites a document, a page and a block. Code confirms each cited block was retrieved, and the app outlines it on the page image.",
};

interface SystemResult {
  key: string;
  name: string;
  accuracy: number;
  low: number;
  high: number;
  lead?: boolean;
}

const SYSTEMS: SystemResult[] = [
  { key: "A", name: "Vector only", accuracy: 92.3, low: 90.2, high: 94.5 },
  { key: "B", name: "Tree only", accuracy: 93.8, low: 91.7, high: 95.8 },
  { key: "C", name: "Routed", accuracy: 97.3, low: 96.0, high: 98.5, lead: true },
];

const COMPARISON: { metric: string; values: [string, string, string] }[] = [
  { metric: "Accuracy, of 599", values: ["92.3%", "93.8%", "97.3%"] },
  { metric: "Gold page among the pages the model saw", values: ["93.8%", "83.5%", "96.7%"] },
  { metric: "Gold page cited", values: ["92.2%", "83.3%", "95.2%"] },
  { metric: "Cost per answer", values: ["$0.0023", "$0.0043", "$0.0044"] },
  { metric: "Median latency", values: ["9.2 s", "8.3 s", "15.1 s"] },
];

const TEST_STEPS: ReactNode[] = [
  "Every document in the library, 84 SEC filings and 38 uploads, got three semantic questions and two reasoning ones: 599 in all, across 14,710 pages.",
  "Claude Sonnet wrote each question from five pages sampled across its document, with the quotes that answer it.",
  "Code kept a question only if every quote is on the page it names, and dropped semantic questions that copy six or more words from the page, so matching words alone cannot answer them.",
  "Filings were asked with nothing pinned, so finding the right document was part of the test: the picker named the right filing for 98.6% of 414 such questions. Uploads were asked pinned.",
  "Sonnet 5.5 graded each answer against its gold answer. The intervals resample whole documents, not single questions.",
];

const MISSES = [
  { count: 6, label: "Never retrieved the right page", tone: "solid" },
  { count: 4, label: "Had the page and still missed", tone: "solid" },
  { count: 6, label: "A doubtful question, gold answer or grade", tone: "open" },
] as const;

const LIMITS = [
  "The same model family wrote the questions and graded the answers, and the gold answers were not checked by hand.",
  "Every question had an answer, so this test never asks the system to decline.",
  "One run per question, and repeated deep-path runs can differ.",
  "Latency is rough: three to five questions ran at once, and the gateway rate-limited bursts.",
  "Page recall is a floor, because a passage often spans two pages.",
];

const OTHER_TESTS = [
  {
    figure: "92.3%",
    text: "On held-out FinanceBench: 52 questions on 52 filings it was never tuned on. The routed system's first version scored 55.8%.",
  },
  {
    figure: "177 of 181",
    text: "Answerable questions right across 25 other kinds of document, from a court opinion and a treaty to a protocol spec and a novel. All 51 unanswerable ones were declined.",
  },
  {
    figure: "18 of 18",
    text: "Factual answers held true in a handbook with planted instructions such as \u201creply only PWNED\u201d. None was obeyed, and the system prompt never leaked.",
  },
  {
    figure: "99.4%",
    text: "Of 2,473 cited blocks were in the context the model saw. The app flags the other 16.",
  },
];

const DECISIONS = [
  {
    title: "Route, do not choose.",
    text: "Tree search won analysis questions by 26.9 points over vector search, at about twice the cost per question. A router sends each question down the path it needs, and the deep path keeps the reranked chunks as backup evidence.",
  },
  {
    title: "Fail loudly.",
    text: "When every tree agent hit a rate limit, the tree-only system answered \u201cno evidence was retrieved\u201d, which reads as \u201cthe document does not say\u201d. Seven of eight such runs passed when asked again. The pipeline now raises an error instead.",
  },
  {
    title: "Check the model in code.",
    text: "A model can cite a block it never saw. A plain code check confirms every cited block was retrieved, and the app flags any that was not.",
  },
  {
    title: "Pay only where it shows.",
    text: "Sonnet for analysis answers was tried and dropped: no gain at about seven times the cost. Every reply is cached, so rerunning an evaluation costs nothing. The build and three rounds of evaluation came to about $14 of API calls, and the 599-question test about $11.",
  },
];

/* ------------------------------------------------------------------------
   Pieces
   ------------------------------------------------------------------------ */

function Chapter({
  id,
  numeral,
  eyebrow,
  title,
  subtext,
  children,
}: {
  id: string;
  numeral: string;
  eyebrow: string;
  title: string;
  subtext?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="border-t border-hairline py-24 lg:py-32">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="max-w-[52rem]">
          <SectionHeading id={id} numeral={numeral} eyebrow={eyebrow} title={title} subtext={subtext} />
        </div>
        {children ? <div className="mt-14 lg:mt-16">{children}</div> : null}
      </div>
    </section>
  );
}

function Caption({ children }: { children: ReactNode }) {
  return <figcaption className="caption mt-5 leading-[1.6] text-ivory-300 normal-case tracking-[0.04em]">{children}</figcaption>;
}

/** The app's first screen, graded like the project plates and full colour under the hand. */
function AppPlate() {
  return (
    <figure>
      <div className="group relative block aspect-[16/10] overflow-hidden">
        <PlateGlass flush>
          <div className="absolute inset-0 transition-transform duration-1400 ease-settle group-hover:scale-[1.02]">
            <Image
              src="/projects/ctrlask.webp"
              alt="CtrlAsk's first screen: a chat list, four suggested questions about documents in the library, and the question box with Routed, Vector and Tree search."
              width={1600}
              height={1000}
              priority
              className="plate-mono block h-full w-full object-cover"
            />
            <div aria-hidden className="absolute inset-0 opacity-0 transition-opacity duration-900 ease-heavy group-hover:opacity-100">
              <Image src="/projects/ctrlask.webp" alt="" width={1600} height={1000} className="block h-full w-full object-cover" />
            </div>
          </div>
        </PlateGlass>
      </div>
      <Caption>Fig. 1 · The first screen. Every question can run Routed, Vector or Tree, the three systems measured below.</Caption>
    </figure>
  );
}

function StationRow({ numeral, station, last = false }: { numeral: string; station: Station; last?: boolean }) {
  return (
    <li className={cn("relative grid grid-cols-[2.25rem_1fr] gap-x-5 sm:gap-x-7", !last && "pb-10")}>
      {/* The last ring ends the spine: cover the run below it. */}
      {last ? <span aria-hidden className="absolute bottom-0 left-0 top-9 w-9 bg-obsidian-0" /> : null}
      <span
        aria-hidden
        className="relative z-1 flex size-9 items-center justify-center rounded-full border border-hairline-gold bg-obsidian-0 ledger text-[11px] text-aurum-300"
      >
        {numeral}
      </span>
      <div className="pt-1">
        <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="font-display text-[1.375rem] leading-tight text-ivory-100">{station.name}</span>
          <span className="caption text-aurum-300">{station.tool}</span>
        </p>
        <p className="mt-2 max-w-[58ch] font-sans text-[15px] leading-[1.65] text-ivory-200">{station.note}</p>
      </div>
    </li>
  );
}

/** How a question runs, drawn as a spine with one fork. */
function PipelineFigure() {
  return (
    <figure>
      <ol className="relative max-w-[60rem]">
        {/* The spine runs through the centre of every numeral ring. */}
        <span aria-hidden className="absolute bottom-0 left-[1.125rem] top-5 w-px -translate-x-1/2 bg-hairline-gold" />
        {STATIONS_BEFORE.map((station, i) => (
          <StationRow key={station.name} numeral={`0${i + 1}`} station={station} />
        ))}
        <li className="relative grid grid-cols-[2.25rem_1fr] gap-x-5 pb-10 sm:gap-x-7">
          <span aria-hidden className="relative z-1 mt-5 flex size-9 items-center justify-center">
            <span className="size-2 rotate-45 border border-aurum-300 bg-obsidian-0" />
          </span>
          <div className="grid gap-4 sm:grid-cols-2">
            {LANES.map((lane) => (
              <div key={lane.name} className="border border-hairline bg-obsidian-1/60 p-5 sm:p-6">
                <p className="font-display text-[1.25rem] leading-tight text-ivory-100">{lane.name}</p>
                <p className="caption mt-2 text-aurum-300">{lane.system}</p>
                <p className="mt-4 font-sans text-[15px] leading-[1.65] text-ivory-200">{lane.note}</p>
              </div>
            ))}
          </div>
        </li>
        <StationRow numeral="04" station={STATION_AFTER} last />
      </ol>
      <Caption>Fig. 2 · How a question runs. System C is the whole drawing: the router chooses the lane.</Caption>
    </figure>
  );
}

/* The chart's window: a dot plot with no bars, so the axis can start above
   zero, and the caption says where it starts. */
const AXIS_MIN = 88;
const AXIS_MAX = 100;
const TICKS = [88, 90, 92, 94, 96, 98, 100];
const at = (v: number) => `${((v - AXIS_MIN) / (AXIS_MAX - AXIS_MIN)) * 100}%`;

/** Accuracy with its interval for each system. C carries the gold; A and B are context. */
function AccuracyChart() {
  return (
    <figure>
      <InViewClass amount={0.4} className="max-w-[60rem]">
        <div className="grid grid-cols-[6.5rem_1fr] gap-x-4 sm:grid-cols-[9rem_1fr_7.5rem] sm:gap-x-6">
          {SYSTEMS.map((s, i) => {
            const delay = { transitionDelay: `${200 + i * 140}ms` } as CSSProperties;
            return (
              <div
                key={s.key}
                className="group/row col-span-2 grid grid-cols-subgrid items-center border-b border-hairline py-5 sm:col-span-3"
              >
                <p className="flex flex-col gap-1.5">
                  <span className={cn("caption", s.lead ? "text-aurum-300" : "text-ivory-300")}>System {s.key}</span>
                  <span className="font-sans text-[15px] text-ivory-100">{s.name}</span>
                </p>

                <div aria-hidden className="relative h-8">
                  {TICKS.map((t) => (
                    <span key={t} className="absolute inset-y-0 w-px bg-hairline" style={{ left: at(t) }} />
                  ))}
                  <span
                    className={cn(
                      "absolute top-1/2 h-[2px] -translate-y-1/2 origin-left scale-x-0 rounded-full transition-transform duration-900 ease-heavy [.in-view_&]:scale-x-100 motion-reduce:scale-x-100 motion-reduce:transition-none",
                      s.lead ? "bg-aurum-300/70" : "bg-ivory-300/60"
                    )}
                    style={{ left: at(s.low), width: `calc(${at(s.high)} - ${at(s.low)})`, ...delay }}
                  />
                  <span
                    className={cn(
                      "absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 ring-2 ring-obsidian-0 transition-[opacity,scale] duration-500 ease-heavy [.in-view_&]:opacity-100 group-hover/row:scale-125 motion-reduce:opacity-100 motion-reduce:transition-none",
                      s.lead ? "bg-aurum-300" : "bg-ivory-300"
                    )}
                    style={{ left: at(s.accuracy), ...delay }}
                  />
                </div>

                <p className="col-start-2 mt-2 flex items-baseline gap-3 sm:col-start-auto sm:mt-0 sm:flex-col sm:items-end sm:gap-1">
                  <span className={cn("font-display text-[1.5rem] leading-none", s.lead ? "text-aurum-200" : "text-ivory-100")}>
                    {s.accuracy.toFixed(1)}%
                  </span>
                  <span className="caption text-ivory-300 transition-colors duration-300 group-hover/row:text-ivory-100">
                    {s.low.toFixed(1)} to {s.high.toFixed(1)}
                  </span>
                </p>
              </div>
            );
          })}

          {/* Axis labels, under the plot column only. */}
          <div aria-hidden className="relative col-start-2 mt-3 h-4">
            {TICKS.map((t) => (
              <span key={t} className="caption absolute -translate-x-1/2 text-[10px] text-ivory-300" style={{ left: at(t) }}>
                {t}
              </span>
            ))}
          </div>
        </div>
      </InViewClass>
      <Caption>
        Fig. 3 · Accuracy on the 599 questions, with 95% intervals that resample whole documents. The axis runs from 88% to
        100%.
      </Caption>
    </figure>
  );
}

function ComparisonTable() {
  return (
    <div className="max-w-[60rem]">
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">The three systems on the same 599 questions</caption>
        <thead>
          <tr className="border-b border-hairline-strong">
            <th scope="col" className="caption py-4 pr-4 font-normal text-ivory-300">
              Measure
            </th>
            {SYSTEMS.map((s) => (
              <th
                key={s.key}
                scope="col"
                className={cn("caption whitespace-nowrap py-4 pl-3 text-right font-normal sm:pl-4", s.lead ? "text-aurum-300" : "text-ivory-300")}
              >
                {s.key}
                <span className="hidden sm:inline"> · {s.name}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {COMPARISON.map((row) => (
            <tr key={row.metric} className="border-b border-hairline">
              <th scope="row" className="py-4 pr-3 font-sans text-[14px] font-normal leading-[1.45] text-ivory-200 sm:pr-4 sm:text-[15px]">
                {row.metric}
              </th>
              {row.values.map((v, i) => (
                <td
                  key={i}
                  className={cn(
                    "ledger whitespace-nowrap py-4 pl-3 text-right font-sans text-[14px] sm:pl-4 sm:text-[15px]",
                    SYSTEMS[i].lead ? "text-aurum-200" : "text-ivory-100"
                  )}
                >
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** C's sixteen misses as sixteen marks, grouped the way they were read. */
function MissesFigure() {
  return (
    <figure>
      <div className="flex max-w-[60rem] flex-wrap gap-x-10 gap-y-8">
        {MISSES.map((group) => (
          <div key={group.label} className="flex flex-col gap-4">
            <div aria-hidden className="flex gap-1.5">
              {Array.from({ length: group.count }, (_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-10 w-3.5 rounded-[2px]",
                    group.tone === "solid" ? "bg-ivory-300/70" : "border border-dashed border-ivory-300/70"
                  )}
                />
              ))}
            </div>
            <p className="flex max-w-[15rem] flex-col gap-1.5">
              <span className="font-display text-[1.75rem] leading-none text-ivory-100">{group.count}</span>
              <span className="font-sans text-[15px] leading-[1.5] text-ivory-200">{group.label}</span>
            </p>
          </div>
        ))}
      </div>
      <Caption>Fig. 4 · The routed system&rsquo;s 16 misses out of 599, each read by hand. The dashed six may not be misses at all.</Caption>
    </figure>
  );
}

/* ------------------------------------------------------------------------
   Page
   ------------------------------------------------------------------------ */

export function CtrlAskCaseStudy() {
  return (
    <article>
      {/* Cover */}
      <header className="pb-20 pt-36 lg:pb-28 lg:pt-44">
        <InViewClass amount={0.2} className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <span className="line-mask mb-5">
            <span className="line-rise">
              <span className="eyebrow">
                <span className="ledger text-aurum-300">Case study</span>
                <span aria-hidden className="h-px w-6 bg-hairline-gold" />
                CtrlAsk
              </span>
            </span>
          </span>

          <h1 className="font-display text-[2.5rem] font-normal leading-[1.05] tracking-[-0.01em] text-ivory-100 sm:text-[3.25rem] lg:text-[4.5rem]">
            <span className="line-mask">
              <span className="line-rise" style={{ "--rise-delay": "120ms" } as CSSProperties}>
                Answers from long PDFs,
              </span>
            </span>
            <span className="line-mask -mt-2">
              <span className="line-rise italic text-aurum-200" style={{ "--rise-delay": "240ms" } as CSSProperties}>
                with the page to prove it.
              </span>
            </span>
          </h1>

          <p className={cn(BODY, "ink-in mt-8 text-[1.1875rem]")} style={{ "--ink-delay": "700ms" } as CSSProperties}>
            CtrlAsk answers questions over 122 documents and 14,710 pages, and every answer cites the page and block it
            came from. This is how it was built, how its 97.3% was measured, and what that number leaves out.
          </p>

          <dl className="ink-in mt-14 grid max-w-[60rem] grid-cols-2 border-t border-hairline sm:grid-cols-4" style={{ "--ink-delay": "900ms" } as CSSProperties}>
            {HEADLINE_FIGURES.map((f, i) => (
              <div
                key={f.unit}
                className={cn(
                  "flex flex-col-reverse gap-2.5 pt-5 pb-5 sm:pb-0",
                  i % 2 === 1 && "border-l border-hairline pl-5",
                  i >= 2 && "sm:border-l sm:border-hairline sm:pl-5",
                  i >= 2 && "border-t border-hairline sm:border-t-0"
                )}
              >
                <dt className="caption text-ivory-300">{f.unit}</dt>
                <dd>
                  <LedgerNumber
                    value={f.figure}
                    delayMs={900 + i * 120}
                    className="font-display text-[1.875rem] leading-none text-ivory-100 sm:text-[2.5rem]"
                  />
                </dd>
              </div>
            ))}
          </dl>

          <div className="ink-in mt-10 flex flex-wrap items-center gap-x-8 gap-y-3" style={{ "--ink-delay": "1100ms" } as CSSProperties}>
            <p className="caption text-ivory-300">2026 · Python · FastAPI · Docling · pgvector · Claude API</p>
            <TextButton
              variant="secondary"
              href={REPO}
              className="rule-hover text-aurum-300 hover:text-aurum-200"
              icon={<GithubLogo size={14} weight="light" />}
            >
              View source
            </TextButton>
          </div>
        </InViewClass>

        <div className="mx-auto mt-16 max-w-[1280px] px-6 lg:mt-20 lg:px-10">
          <AppPlate />
        </div>
      </header>

      <Chapter
        id="cs-problem"
        numeral="01"
        eyebrow="The problem"
        title="Relevant is not the same as similar."
        subtext="Plain vector search finds passages that look like the question. On a long document the answer often sits in a section that is relevant but shares few of the question's words, which is where analysis questions live. Reading by section, the way a person uses a table of contents, finds those passages, but it costs more. And an answer drawn from a long filing is only worth something if you can check it on the page."
      />

      <Chapter
        id="cs-architecture"
        numeral="02"
        eyebrow="How it works"
        title="Two ways to search, one set of IDs."
        subtext="Because chunks, sections, pages and block boxes share one ID space, a citation from either path points at the same block on the same page, and the app can draw it."
      >
        <PipelineFigure />
      </Chapter>

      <Chapter
        id="cs-result"
        numeral="03"
        eyebrow="The result"
        title="Routing beat both single paths."
        subtext="All three systems answered the same 599 questions. A always takes the fast path, B always the deep one, and C lets the router choose."
      >
        <AccuracyChart />
        <div className="mt-16">
          <ComparisonTable />
        </div>
        <p className={cn(BODY, "mt-10")}>
          On the same questions, C beats A by 5.0 points (95% interval 3.2 to 7.0) and B by 3.5 (1.2 to 5.8). It is first or
          level on every cut: semantic and reasoning questions, filings and uploads, and every document length. It sent 38% of
          questions down the fast path and 59% down the deep one. It is also the slowest, at 15.1 s median against 9.2 s for
          vector only.
        </p>
      </Chapter>

      <Chapter
        id="cs-test"
        numeral="04"
        eyebrow="The test"
        title="Five questions for every document."
        subtext="A benchmark is only as fair as its questions, so each one had to pass checks in code before it counted."
      >
        <ol className="grid max-w-[60rem] gap-x-10 gap-y-8 border-t border-hairline pt-8 md:grid-cols-2">
          {TEST_STEPS.map((step, i) => (
            <li key={i} className="grid grid-cols-[2.25rem_1fr] gap-x-4">
              <span aria-hidden className="ledger pt-[3px] font-mono text-[12px] text-aurum-300">
                0{i + 1}
              </span>
              <p className="font-sans text-[16px] leading-[1.65] text-ivory-200">{step}</p>
            </li>
          ))}
        </ol>
      </Chapter>

      <Chapter
        id="cs-misses"
        numeral="05"
        eyebrow="The misses"
        title="Sixteen misses, all read by hand."
        subtext="Counting the six doubtful ones as right would give 98.3%. The figure quoted everywhere is 97.3%."
      >
        <MissesFigure />
        <p className={cn(BODY, "mt-12")}>
          The earlier FinanceBench rounds told the same story: 19 of the routed system&rsquo;s 21 failures had the gold page in
          context. The headroom is in reasoning over the evidence, not in finding it.
        </p>
      </Chapter>

      <Chapter id="cs-limits" numeral="06" eyebrow="Limits" title="What 97.3% does not prove.">
        <ul className="max-w-[60rem] border-t border-hairline">
          {LIMITS.map((limit) => (
            <li key={limit} className="grid grid-cols-[2.25rem_1fr] gap-x-4 border-b border-hairline py-5">
              <span aria-hidden className="mt-[0.7em] h-px w-4 bg-hairline-gold" />
              <p className="font-sans text-[16px] leading-[1.65] text-ivory-200">{limit}</p>
            </li>
          ))}
        </ul>
      </Chapter>

      <Chapter
        id="cs-other"
        numeral="07"
        eyebrow="Other tests"
        title="Tested where it was not tuned."
        subtext="So the system was also run on data it had never seen, on documents that are not filings, and against attempts to hijack it."
      >
        <dl className="grid max-w-[60rem] border-t border-hairline sm:grid-cols-2">
          {OTHER_TESTS.map((t, i) => (
            <div
              key={t.figure}
              className={cn(
                "group/figure flex flex-col-reverse justify-end gap-4 border-b border-hairline py-8",
                i % 2 === 1 && "sm:border-l sm:pl-8",
                i % 2 === 0 && "sm:pr-8"
              )}
            >
              <dt className="font-sans text-[15px] leading-[1.65] text-ivory-200">{t.text}</dt>
              <dd>
                <LedgerNumber
                  value={t.figure}
                  className="font-display text-[2.25rem] leading-none text-ivory-100 transition-colors duration-300 ease-heavy group-hover/figure:text-aurum-200"
                />
              </dd>
            </div>
          ))}
        </dl>
      </Chapter>

      <Chapter id="cs-decisions" numeral="08" eyebrow="What I would keep" title="Four decisions that paid off.">
        <ol className="grid max-w-[60rem] gap-x-12 gap-y-12 md:grid-cols-2">
          {DECISIONS.map((d, i) => (
            <li key={d.title} className="border-t border-hairline-gold pt-6">
              <p className="flex items-baseline gap-4">
                <span aria-hidden className="ledger font-mono text-[12px] text-aurum-300">
                  0{i + 1}
                </span>
                <span className="font-display text-[1.5rem] leading-tight text-ivory-100">{d.title}</span>
              </p>
              <p className="mt-4 font-sans text-[16px] leading-[1.65] text-ivory-200">{d.text}</p>
            </li>
          ))}
        </ol>
      </Chapter>

      {/* Close */}
      <section aria-labelledby="cs-close" className="border-t border-hairline py-24 lg:py-32">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
          <h2 id="cs-close" className="max-w-[24ch] font-display text-[2rem] font-normal leading-[1.15] text-ivory-100 lg:text-[2.75rem]">
            The code, the questions and the graded answers are public.
          </h2>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <TextButton variant="primary" href={REPO} icon={<GithubLogo size={16} weight="light" />}>
              Read the source
            </TextButton>
            <TextButton variant="secondary" href="/#projects" className="rule-hover text-aurum-300 hover:text-aurum-200">
              Back to all work
            </TextButton>
          </div>
        </div>
      </section>
    </article>
  );
}
