/**
 * The CareerOps case study. The board count, 1000+, is the owner's own
 * figure: the repository's scripts/portals.json listed 685 on 2026-12-21, so
 * the page gives no split by job-board API. The other figures are counted
 * from the public repository: the scan
 * schedule and the 57 resources (deploy/terraform), the score weights
 * (src/lib/prompt.ts), the unit suite (tests/), and the reliability settings
 * in the worker, queue, LLM client and pipeline route. The two monthly costs
 * are the deploy guide’s own estimates, then and now, not a bill. The README
 * lags the code (it still names Nextcloud), so the code is the record here.
 */

import type { CSSProperties } from "react";
import { ArrowUpRight, GithubLogo } from "@phosphor-icons/react/dist/ssr";
import { InViewClass } from "@/components/Reveal";
import { cn, pad2 } from "@/lib/utils";
import {
  BODY,
  Caption,
  CaseClose,
  CaseCover,
  CaseLink,
  Chapter,
  DecisionList,
  FigureGrid,
  ForkRow,
  type Lane,
  NoteList,
  ScreenPlate,
  Spine,
  type Station,
  StationRow,
} from "./parts";

const REPO = "https://github.com/PreethamNimmagadda02/CareerOps";
/* The deployed app. It opens on the sign-in page shown in Fig. 1. */
const LIVE = "https://rnqvowgq45.execute-api.ap-southeast-2.amazonaws.com/";

/* ------------------------------------------------------------------------
   The record
   ------------------------------------------------------------------------ */

const HEADLINE_FIGURES = [
  { figure: "1000+", unit: "Company job boards" },
  { figure: "6 h", unit: "Between shared scans" },
  { figure: "195", unit: "Unit tests" },
  { figure: "$45", unit: "Estimated AWS a month" },
];

const SCAN_LANES: Lane[] = [
  {
    name: "Job-board APIs",
    sub: "1000 boards",
    note: "Greenhouse, Ashby and Lever publish their postings as JSON, so their boards are read straight from those APIs, twelve at a time.",
  },
  {
    name: "Browser",
    sub: "56 boards",
    note: "Boards with no API, and any API board that failed, are opened in Playwright. A page that links to a real job board is read from that board instead.",
  },
];

const AFTER_SCAN: Station[] = [
  {
    name: "Pool",
    tool: "Postgres",
    note: "Every posting lands in one shared table. A posting is retired only when its board scanned cleanly, so a board that fails to load keeps its jobs.",
  },
  {
    name: "Match",
    tool: "Code, per user",
    note: "Each user’s own profile filters the pool: a title must name their field and a role, the location must suit them, and remote roles limited to a country pass only where they can work. No model is called.",
  },
  {
    name: "Grade",
    tool: "Nemotron",
    note: "For each shortlisted role, the model reads the job description against the CV and writes a report in six blocks, A to F, ending in a score out of 5 and one of four verdicts.",
  },
  {
    name: "Track",
    tool: "Next.js",
    note: "Reports go to S3 and the rows to Postgres, so the dashboard shows every role with its score, verdict and status, and opens the full report.",
  },
];

/* The overall score’s weights, as the grading prompt states them. */
const WEIGHTS = [
  { name: "Technical fit", weight: 35 },
  { name: "Level match", weight: 30 },
  { name: "Location and remote", weight: 15 },
  { name: "Growth", weight: 10 },
  { name: "Domain", weight: 10 },
];

const RELIABILITY = [
  "Jobs wait in a Postgres queue. Workers claim them with FOR UPDATE SKIP LOCKED and send heartbeats, so a job held by a crashed worker is taken up again after 120 seconds.",
  "Each model call retries up to four times, backing off with jitter and honouring the provider’s Retry-After. One role’s failure is counted and the rest of the batch carries on.",
  "Nemotron’s thinking mode is off: on one prompt it spent 5,962 of 6,000 tokens thinking and cut off the answer.",
  "A user can start one run every ten seconds and have one running at a time. A second click reattaches to the run already going, and a run bound to fail is refused before it starts.",
];

const AWS = [
  {
    figure: "57",
    text: "Terraform resources: API Gateway in front of the Next.js app on Fargate, Postgres on RDS, S3 for reports, DynamoDB for CVs and profiles, and a scheduler for the shared scan.",
  },
  {
    figure: "$45",
    text: "Estimated a month, down from $60 to $75 in the first design, after the load balancer and Redis gave way to API Gateway and the Postgres queue.",
  },
  {
    figure: "0",
    text: "Workers running while the queue is empty. Queuing a job starts one on Fargate Spot, and it stops itself after ten idle minutes.",
  },
  {
    figure: "3",
    text: "Deploy steps on every push to main: build and push the image, run the migrations as a one-off task, then roll the app and the worker.",
  },
];

const LIMITS = [
  "Only the shared scan runs on a schedule. Each user starts their own match and grading, applying is still theirs to do, and the PDF CV is a separate command.",
  "The model does the weighted arithmetic itself, and code reads the score back. The dashboard’s weights are for display.",
  "API Gateway caps a request at 30 seconds and 10 MB, and the app runs on a single web task, which the rate limit relies on.",
  "A worker waking from zero takes about a minute.",
  "There are no frontend tests, and the end-to-end suite runs locally, not in CI.",
];

const DECISIONS = [
  {
    title: "Scan once for everyone.",
    text: "Every user scraping every board multiplies the load and risks a ban from the boards. One shared scan reads each board once and each user filters the result. Postings can be up to six hours old, and closed Ashby roles need a browser check per user.",
  },
  {
    title: "Queue in the database.",
    text: "Postgres already held the data, so it holds the jobs too, with locked claims, heartbeats and reclaim. Redis went. The cost is polling: a new job waits for the next poll, from two to ten seconds.",
  },
  {
    title: "Let the bill shape the design.",
    text: "The first AWS design was estimated at $60 to $75 a month. API Gateway, a Spot worker that scales to zero and no Redis brought the estimate to $45, at the price of a request cap, a cold start and one web task.",
  },
  {
    title: "Keep a failed parse visible.",
    text: "When code cannot read a score from the report, the report is kept and the score reads N/A, and the next run grades that role again. Nothing is dropped and nothing is guessed.",
  },
];

/* ------------------------------------------------------------------------
   Pieces
   ------------------------------------------------------------------------ */

/** The scan forks by source, then every posting runs the same four stations. */
function PipelineFigure() {
  return (
    <Spine caption="Fig. 2 · The pipeline. The scan runs every six hours for everyone; the rest runs for each user.">
      <StationRow
        numeral="01"
        station={{
          name: "Shared scan",
          tool: "Every 6 hours",
          note: "One scheduled task reads all 1000+ boards for every user at once, and caches up to 300 job descriptions per run.",
        }}
      />
      <ForkRow lanes={SCAN_LANES} />
      {AFTER_SCAN.map((station, i) => (
        <StationRow key={station.name} numeral={pad2(i + 2)} station={station} last={i === AFTER_SCAN.length - 1} />
      ))}
    </Spine>
  );
}

/** The five weights as bars from zero: one measure, one hue. */
function WeightsChart() {
  return (
    <figure>
      <InViewClass amount={0.4} className="max-w-[60rem]">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Weights of the five scored dimensions in the overall score</caption>
          <tbody>
            {WEIGHTS.map((w, i) => (
              <tr key={w.name} className="group/row border-b border-hairline">
                <th scope="row" className="w-[9.5rem] py-4 pr-4 font-sans text-[15px] font-normal text-ivory-100 sm:w-[13rem]">
                  {w.name}
                </th>
                <td aria-hidden className="py-4">
                  <div className="relative h-2">
                    <span
                      className="absolute inset-y-0 left-0 origin-left scale-x-0 rounded-r-[4px] bg-aurum-300/70 transition-[scale,background-color] duration-900 ease-heavy group-hover/row:bg-aurum-300 [.in-view_&]:scale-x-100 motion-reduce:scale-x-100 motion-reduce:transition-none"
                      style={{ width: `${(w.weight / 35) * 100}%`, transitionDelay: `${200 + i * 120}ms` } as CSSProperties}
                    />
                  </div>
                </td>
                <td className="ledger w-[4rem] py-4 pl-4 text-right font-display text-[1.375rem] leading-none text-ivory-100">
                  {w.weight}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </InViewClass>
      <Caption>Fig. 3 · How the overall score weighs each dimension, each rated 1 to 5. The longest bar is 35%.</Caption>
    </figure>
  );
}

/* ------------------------------------------------------------------------
   Page
   ------------------------------------------------------------------------ */

export function CareerOpsCaseStudy() {
  return (
    <article>
      <CaseCover
        name="CareerOps"
        lines={["Read every job board once,", "grade each role against the CV."]}
        deck="CareerOps scans 1000+ company job boards every six hours into one shared pool, filters it against each user’s own profile, and has a language model grade every shortlisted role against their CV. This is how the pipeline is built, what runs on AWS, and where it still needs a person."
        figures={HEADLINE_FIGURES}
        stack="2026 · TypeScript · Playwright · Postgres · Next.js · Terraform · AWS"
        actions={
          <>
            <CaseLink href={LIVE} icon={<ArrowUpRight size={14} weight="light" />}>
              Visit the live site
            </CaseLink>
            <CaseLink href={REPO} icon={<GithubLogo size={14} weight="light" />}>
              View source
            </CaseLink>
          </>
        }
        plate={
          <ScreenPlate
            src="/projects/careerops.webp"
            alt="CareerOps’ sign-in page: a sample pipeline of graded roles with scores out of 5 and their status, beside the sign-in card."
            caption="Fig. 1 · The sign-in page. The pipeline drawn on it is sample data, not a real search."
            priority
          />
        }
      />

      <Chapter
        id="cs-problem"
        numeral="01"
        eyebrow="The problem"
        title="The same boards, checked by everyone."
        subtext="A focused job search repeats itself: the same boards checked every day, each role read against the CV, the applications kept somewhere. Automate it one user at a time and every user hits the same boards, so the load grows with users times boards, and so does the risk of a ban."
      />

      <Chapter
        id="cs-pipeline"
        numeral="02"
        eyebrow="How it works"
        title="Scan once, match for each user."
        subtext="The expensive step, reading the boards, happens once for everyone. Each user’s step is a filter over what was already read, then a model call per role that made the shortlist."
      >
        <PipelineFigure />
      </Chapter>

      <Chapter
        id="cs-score"
        numeral="03"
        eyebrow="The grade"
        title="A score that code can read back."
        subtext="The model rates five dimensions from 1 to 5 and gives a weighted overall score with one of four verdicts: apply now, apply with tweaks, monitor, or skip."
      >
        <WeightsChart />
        <p className={cn(BODY, "mt-12")}>
          Code reads the score back in any of three forms the model writes it in, and rejects any dimension outside 0 to 5. A
          test keeps the weights in the prompt and the weights on the dashboard in step. The A to F report format comes from
          the open-source career-ops prompt kit this project began from; the TypeScript pipeline around it, from the shared
          scan to the dashboard, was rebuilt here.
        </p>
      </Chapter>

      <Chapter
        id="cs-reliability"
        numeral="04"
        eyebrow="Reliability"
        title="Built to be interrupted."
        subtext="Workers run on Spot capacity that can vanish, and the model sits behind a rate-limited API, so every step assumes it can fail halfway."
      >
        <NoteList notes={RELIABILITY} />
      </Chapter>

      <Chapter
        id="cs-aws"
        numeral="05"
        eyebrow="On AWS"
        title="Live, and idle most of the time."
        subtext="All of it is Terraform in one region, deployed by GitHub Actions on every push to main."
      >
        <FigureGrid items={AWS} />
      </Chapter>

      <Chapter id="cs-limits" numeral="06" eyebrow="Limits" title="Where it still needs a person.">
        <NoteList notes={LIMITS} />
      </Chapter>

      <Chapter id="cs-decisions" numeral="07" eyebrow="What I would keep" title="Four decisions that paid off.">
        <DecisionList items={DECISIONS} />
      </Chapter>

      <CaseClose
        title="The pipeline is public, and it runs live on AWS."
        action={{ href: LIVE, label: "Visit the live site", icon: <ArrowUpRight size={16} weight="light" /> }}
      />
    </article>
  );
}
