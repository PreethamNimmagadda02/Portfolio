import type { ComponentType } from "react";
import type { CaseStudySlug } from "@/lib/case-studies";
import { CareerOpsCaseStudy } from "./CareerOpsCaseStudy";
import { CollegeCentralCaseStudy } from "./CollegeCentralCaseStudy";
import { CtrlAskCaseStudy } from "./CtrlAskCaseStudy";
import { SevaCaseStudy } from "./SevaCaseStudy";

/**
 * The body of each case study, by slug. The Record type makes a registry
 * entry without a body, or a body without an entry, a type error.
 *
 * The bodies are server components: their text and data render to HTML at
 * build time, and only the shared interactive parts (reveals, figures,
 * buttons) ship as client code, so a page never downloads another page's
 * content. Keep "use client" off these files; put anything that needs state
 * or handlers in a client component of its own.
 */
export const CASE_STUDY_BODIES: Record<CaseStudySlug, ComponentType> = {
  ctrlask: CtrlAskCaseStudy,
  "college-central": CollegeCentralCaseStudy,
  careerops: CareerOpsCaseStudy,
  seva: SevaCaseStudy,
};
