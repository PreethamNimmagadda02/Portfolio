/**
 * The College Central case study. The adoption figure is the owner's own
 * statement: it was launched at IIT (ISM) Dhanbad unofficially, the institute
 * never adopted it, and more than 700 students used it. Never word it as the
 * college running or endorsing the app. Every other
 * figure is counted from the public repository (admin modules, course codes,
 * the unit suite) or read from its own docs: the guest-mode design spec, the
 * onboarding guide and the deploy workflows. The README’s performance numbers
 * and the login page’s hardcoded student count and rating have no measurement
 * behind them, so this page does not use them. The screens are guest mode,
 * whose student and grades are invented.
 */

import { ArrowUpRight, GithubLogo } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/utils";
import {
  BODY,
  CaseClose,
  CaseCover,
  CaseLink,
  Chapter,
  DecisionList,
  NoteList,
  ScreenPlate,
  type Station,
  StationSpine,
  StepList,
} from "./parts";

const REPO = "https://github.com/PreethamNimmagadda02/College-Central";
const LIVE = "https://college-central-7fab2.web.app/";

/* ------------------------------------------------------------------------
   The record
   ------------------------------------------------------------------------ */

const HEADLINE_FIGURES = [
  { figure: "700+", unit: "Students used it" },
  { figure: "17", unit: "Admin modules" },
  { figure: "727", unit: "Timetabled courses" },
  { figure: "170", unit: "Unit tests" },
];

const LAYERS: Station[] = [
  {
    name: "Build per college",
    tool: "GitHub Actions",
    note: "Each college has its own Firebase project. A workflow fills in that college’s settings, builds the app, fails the build if a credential reaches the bundle, and deploys to that college’s site.",
  },
  {
    name: "Sign in",
    tool: "Google",
    note: "Only accounts on the college’s email domain get in. The app signs anyone else straight back out, and the database rules check the domain again.",
  },
  {
    name: "Sync",
    tool: "Firestore",
    note: "Grades, timetable and saved places sync live across devices, and the screen updates before the write lands.",
  },
  {
    name: "Read the PDFs",
    tool: "Gemini",
    note: "A grade sheet or the institute calendar is split into overlapping chunks, read in parallel into JSON, then validated, normalized and deduplicated in code. Calls go through Firebase AI Logic with App Check, so no model key ships in the app.",
  },
  {
    name: "Run the college",
    tool: "Admin console",
    note: "Seventeen modules let an admin manage courses, the calendar, directory imports from Excel, broadcasts and analytics without a redeploy.",
  },
  {
    name: "Install it",
    tool: "PWA · Android",
    note: "The same build installs from the browser with a service worker, and ships to Android through Capacitor.",
  },
];

const ONBOARDING = [
  "The college creates its own Firebase project and sends its web settings and institution details.",
  "A folder for the college holds its settings template, and its keys go into the repository’s GitHub secrets.",
  "One workflow deploys a single college on demand. Another deploys every college at once, but only after someone types deploy-all.",
  "Every pull request gets its own preview site, which expires after seven days.",
];

const LIMITS = [
  "No college has adopted it officially. I launched it at IIT (ISM) Dhanbad myself and more than 700 students used it. The second folder is the template a new college would start from.",
  "A new college cannot yet set up its own database: the first admin has to be seeded by hand, and the script that does it is still in review.",
  "Deploys ship the site only. Database rules and indexes are deployed by hand.",
  "The unit and end-to-end suites run locally, not in CI, and most end-to-end tests cover signed-out routing. The guest tests are the thorough ones.",
];

const DECISIONS = [
  {
    title: "A project per college.",
    text: "Each college gets its own Firebase project instead of a college field in one shared database. Its data is isolated and its sign-in domain is its own. The cost is six secrets per college and workflow files edited by hand.",
  },
  {
    title: "No key in the bundle.",
    text: "Every build variable ends up in the public JavaScript, so a Gemini key there is a public key. Calls now go through Firebase AI Logic with App Check. The cost is Firebase’s list of models, and App Check is skipped inside the Android app.",
  },
  {
    title: "Guests fail closed.",
    text: "Anonymous sign-in was rejected, because guests could then write to production. Guest mode has no Firebase identity at all, so every screen that touches student data needs a guest branch, and a branch that gets missed fails closed.",
  },
  {
    title: "Make the model fill a form.",
    text: "Gemini is asked for JSON, never prose. Each grade or calendar entry comes back as fields that code can validate, normalize and deduplicate across the overlapping chunks.",
  },
];

/* ------------------------------------------------------------------------
   Page
   ------------------------------------------------------------------------ */

export function CollegeCentralCaseStudy() {
  return (
    <article>
      <CaseCover
        name="College Central"
        lines={["The campus in one app,", "built for any college to run."]}
        deck="College Central puts grades, timetables, the academic calendar, forms and the campus map behind one college sign-in, and it is built so each college runs its own copy on its own Firebase project. I launched it at IIT (ISM) Dhanbad on my own, not through the institute, and more than 700 students used it. This is how it is built, how a guest can try it without touching real data, and what is still open."
        figures={HEADLINE_FIGURES}
        stack="2025 to 2026 · React · TypeScript · Firebase · Gemini · Capacitor"
        actions={
          <>
            <CaseLink href={LIVE} icon={<ArrowUpRight size={14} weight="light" />}>
              Try it as a guest
            </CaseLink>
            <CaseLink href={REPO} icon={<GithubLogo size={14} weight="light" />}>
              View source
            </CaseLink>
          </>
        }
        plate={
          <ScreenPlate
            src="/projects/college-central-grades.webp"
            alt="College Central’s grades screen in guest mode: CGPA, credits, semesters completed and latest SGPA, with semester cards below, under a banner that says the data is a sample."
            caption="Fig. 1 · Grades, in guest mode. The student and every figure are invented, as the banner says."
            priority
          />
        }
      />

      <Chapter
        id="cs-problem"
        numeral="01"
        eyebrow="The problem"
        title="Campus life arrives as PDFs."
        subtext="Grade sheets, the academic calendar and the timetable reach students as PDFs and spreadsheets, and CGPA is worked out by hand. Forms, contacts and directions sit on separate pages. College Central gathers them behind one sign-in."
      />

      <Chapter
        id="cs-architecture"
        numeral="02"
        eyebrow="How it works"
        title="One codebase, six layers."
        subtext="The same code serves every college. What changes per college is its Firebase project, its email domain and the data its admins load."
      >
        <StationSpine stations={LAYERS} caption="Fig. 2 · From a college’s build to a student’s phone." />
      </Chapter>

      <Chapter
        id="cs-guest"
        numeral="03"
        eyebrow="Guest mode"
        title="Try it without an account."
        subtext="Sign-in is limited to one college’s email domain, so a visitor from anywhere else would see nothing. Guest mode gives them a full student to explore instead."
      >
        <ScreenPlate
          src="/projects/college-central-guest.webp"
          alt="College Central’s dashboard in guest mode, greeting the invented student Aarav and showing the semester’s progress."
          caption="Fig. 3 · The guest dashboard. Reset demo restores the sample; Exit demo returns to sign-in."
        />
        <p className={cn(BODY, "mt-12")}>
          A guest gets an invented student, Aarav Mehta, whose grades, timetable and calendar live only in the browser, with
          dates seeded around the day of the visit. A test walks eight guest screens and asserts that not one request reaches
          the database or file storage, and another confirms a guest cannot open the admin console.
        </p>
      </Chapter>

      <Chapter
        id="cs-colleges"
        numeral="04"
        eyebrow="Many colleges"
        title="A new college is a folder and its secrets."
        subtext="Adding a college changes no application code. It is configuration, and the deploy workflows do the rest."
      >
        <StepList steps={ONBOARDING} />
      </Chapter>

      <Chapter id="cs-limits" numeral="05" eyebrow="Limits" title="What is still open.">
        <NoteList notes={LIMITS} />
      </Chapter>

      <Chapter id="cs-decisions" numeral="06" eyebrow="What I would keep" title="Four decisions that paid off.">
        <DecisionList items={DECISIONS} />
      </Chapter>

      <CaseClose
        title="More than 700 students used it, and a guest can try every screen."
        action={{ href: LIVE, label: "Try it as a guest", icon: <ArrowUpRight size={16} weight="light" /> }}
      />
    </article>
  );
}
