import type { MetadataRoute } from "next";
import { CASE_STUDIES, caseStudyPath } from "@/lib/case-studies";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

/* Real pages only. The home page's chapters are fragments of one URL
   ("/#projects"), which crawlers fold into "/", so they are not listed. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: absoluteUrl("/"), lastModified, changeFrequency: "monthly", priority: 1 },
    ...CASE_STUDIES.map((study) => ({
      url: absoluteUrl(caseStudyPath(study.slug)),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: study.priority,
    })),
  ];
}
