import type { Metadata } from "next";
import { CtrlAskCaseStudy } from "@/components/case-study/CtrlAskCaseStudy";

const DESCRIPTION =
  "How CtrlAsk answers questions over 14,710 pages of PDFs with page-level citations, how its 97.3% on 599 questions was measured, and what that number leaves out.";

export const metadata: Metadata = {
  title: "CtrlAsk case study | Preetham Nimmagadda",
  description: DESCRIPTION,
  alternates: { canonical: "/work/ctrlask" },
  openGraph: {
    type: "article",
    url: "/work/ctrlask",
    title: "CtrlAsk: answers from long PDFs, with the page to prove it",
    description: DESCRIPTION,
  },
};

export default function CtrlAskPage() {
  return <CtrlAskCaseStudy />;
}
