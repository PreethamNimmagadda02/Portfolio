/**
 * The SEVA case study. SEVA is under NDA, so this page keeps to two sources:
 * what SEVA’s public site says (seva-compass.web.app: the home, families and
 * FAQ pages) and the principles already published in the portfolio’s own
 * experience entry (nine languages, code computes every figure, the model
 * writes only the prose, guardrails reject medical advice). It names no
 * vendor, model, person, partner or internal figure, and shows no product
 * screen: the plate is the public site’s own illustrative mockup.
 */

import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { homeHref } from "@/lib/site";
import { CaseClose, CaseCover, CaseLink, Chapter, DecisionList, NoteList, ScreenPlate, type Station, StationSpine } from "./parts";

const SITE = "https://seva.lifesolympian.com/";

/* ------------------------------------------------------------------------
   The record
   ------------------------------------------------------------------------ */

const HEADLINE_FIGURES = [
  { figure: "9", unit: "Languages" },
  { figure: "0", unit: "Figures left to the model" },
  { figure: "AES-256", unit: "Encryption at rest" },
  { figure: "Aug 2026", unit: "First commit" },
];

/* The three moments as the public home page tells them. */
const MOMENTS: Station[] = [
  {
    name: "The call comes",
    tool: "Profile",
    note: "A parent is in the emergency room. Medications, allergies, doctors and key documents are already in one profile, ready to share with the people treating them.",
  },
  {
    name: "Everyone hears once",
    tool: "Care circle",
    note: "One update reaches a brother, a mother and the home aide, each with their part assigned. No one has to pass it on, call by call.",
  },
  {
    name: "Home, with a plan",
    tool: "Morning briefing",
    note: "Medicines, follow-ups and who is on which shift are already shared, with a short briefing each morning for the whole circle.",
  },
];

const BRIEFING: Station[] = [
  {
    name: "Compute",
    tool: "Code",
    note: "Before any model is called, plain code works out the day from the care record: doses, appointments, shifts and notes. These are the only figures the briefing may use.",
  },
  {
    name: "Write",
    tool: "Model",
    note: "The model turns those figures into a short paragraph a family can read over breakfast. It supplies the words, never the numbers.",
  },
  {
    name: "Check",
    tool: "Code",
    note: "Checks written in code, not instructions in the prompt, read the draft once it exists. A draft that strays from the day’s figures or into medical advice is rejected.",
  },
  {
    name: "Send, or fall back",
    tool: "Code",
    note: "A rejected draft gets one more try. If that fails too, the family receives a plain summary built from the computed figures alone, so a briefing always arrives and never says more than the record.",
  },
];

/* SEVA’s public scope line (FAQ), applied to what a briefing may say. */
const WILL_NOT_SAY = [
  "No change to a medicine, and no advice about one.",
  "No diagnosis.",
  "No figure that the day’s record does not hold.",
];

/* The families page’s privacy cells and the FAQ’s certification line. */
const PRIVACY = [
  "Encrypted with AES-256 at rest and TLS 1.3 in transit.",
  "Access is scoped to each person’s role in the circle and can be revoked member by member.",
  "Every access to a record is logged.",
  "SEVA does not sell data.",
  "HIPAA-aligned is a design standard here, not a certificate: SEVA makes no claim of certification or full compliance until its formal review is complete.",
];

const LIMITS = [
  "SEVA is in private beta, with a small number of families on New York City’s Upper East Side, so this page quotes no outcome figures.",
  "The screens on SEVA’s public site, including the one above, are illustrative, and SEVA says specific functions remain subject to verification.",
  "The product is under NDA. This page names no vendors, models, people or partners, gives no internal figures, and shows no product screens.",
];

const DECISIONS = [
  {
    title: "Let code count.",
    text: "A model asked to total a day’s doses can get it wrong inside a fluent sentence. Computing every figure first means each briefing can be checked line by line against the record.",
  },
  {
    title: "Check in code, not in the prompt.",
    text: "An instruction in a prompt is a request. A check that runs after the draft is written is a rule: a draft that breaks it never reaches the family.",
  },
  {
    title: "Fail plain.",
    text: "When no safe draft comes back, the family still gets the day’s figures as a plain summary. A missing briefing would worry them more than a dull one.",
  },
  {
    title: "Log every look.",
    text: "In elder care the record is the most private thing in the house. Access is scoped to each person’s role, and every look at the record is logged.",
  },
];

/* ------------------------------------------------------------------------
   Page
   ------------------------------------------------------------------------ */

export function SevaCaseStudy() {
  return (
    <article>
      <CaseCover
        name="SEVA"
        lines={["One picture of a parent’s day,", "with the model kept to prose."]}
        deck="SEVA is a care coordination service for families of elderly parents, now in private beta. I lead its platform and AI, and built it from the first commit to a live beta in nine languages. The product is under NDA, so this page keeps to what SEVA has published and the principles behind it."
        figures={HEADLINE_FIGURES}
        stack="2026 to present · Lead AI Platform Engineer · Private beta"
        actions={
          <CaseLink href={SITE} icon={<ArrowUpRight size={14} weight="light" />}>
            Visit SEVA
          </CaseLink>
        }
        plate={
          <ScreenPlate
            src="/projects/seva.webp"
            alt="SEVA’s public site: three illustrative phone screens, an emergency-ready profile, one update sent to the whole care circle, and a morning briefing."
            caption="Fig. 1 · Three moments from SEVA’s public site, drawn there as illustrative screens: the emergency profile, one update to the whole circle, and the morning briefing."
            priority
          />
        }
      />

      <Chapter
        id="cs-problem"
        numeral="01"
        eyebrow="The problem"
        title="It scatters in the emergency room."
        subtext="When a parent lands in the emergency room, the family has hours to understand the medications, prepare the home, arrange support and keep everyone informed. The information sits across calls, paper records, appointments, shifts and relatives, and every update travels call by call."
      />

      <Chapter
        id="cs-service"
        numeral="02"
        eyebrow="The service"
        title="Three moments, one shared plan."
        subtext="SEVA is built around the week a parent goes into hospital, and what the family sees at each turn."
      >
        <StationSpine stations={MOMENTS} caption="Fig. 2 · The week everything changes, as SEVA’s public site describes it." />
      </Chapter>

      <Chapter
        id="cs-briefing"
        numeral="03"
        eyebrow="The briefing"
        title="Code counts. The model writes."
        subtext="The morning briefing is where a language model speaks to a family about a parent’s day, so it works under one rule: code computes every figure, and the model only writes the prose around them."
      >
        <StationSpine stations={BRIEFING} caption="Fig. 3 · How a morning briefing is made. Three of its four steps are code." />
      </Chapter>

      <Chapter
        id="cs-line"
        numeral="04"
        eyebrow="The line"
        title="What a briefing will not say."
        subtext="SEVA states publicly that it does not diagnose illness, prescribe medication, provide medical advice, replace a clinician or dispatch emergency help. The briefing’s checks hold the model to the same line."
      >
        <NoteList notes={WILL_NOT_SAY} />
      </Chapter>

      <Chapter
        id="cs-privacy"
        numeral="05"
        eyebrow="Privacy"
        title="Privacy built in, not promised."
        subtext="SEVA calls itself HIPAA-aligned. These are the measures it publishes behind that phrase."
      >
        <NoteList notes={PRIVACY} />
      </Chapter>

      <Chapter id="cs-limits" numeral="06" eyebrow="Limits" title="What a private beta cannot show yet.">
        <NoteList notes={LIMITS} />
      </Chapter>

      <Chapter id="cs-decisions" numeral="07" eyebrow="What I would keep" title="Four decisions I would make again.">
        <DecisionList items={DECISIONS} />
      </Chapter>

      <CaseClose
        title="SEVA is welcoming its first families in New York City."
        action={{ href: SITE, label: "Visit SEVA", icon: <ArrowUpRight size={16} weight="light" /> }}
        back={{ href: homeHref("experience"), label: "Back to experience" }}
      />
    </article>
  );
}
