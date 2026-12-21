import type { ReactNode } from "react";
import { CaseStudyFrame } from "@/components/case-study/CaseStudyFrame";

export default function WorkLayout({ children }: { children: ReactNode }) {
  return <CaseStudyFrame>{children}</CaseStudyFrame>;
}
