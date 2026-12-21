import { chapter } from "@/lib/chapters";

/**
 * Where the site lives and how its pages are addressed.
 *
 * SITE_URL is the host every canonical link, share card, sitemap entry and
 * structured-data URL is built on. It must be the host that actually serves
 * the build (Firebase Hosting, see firebase.json); a custom domain is a
 * one-line change here.
 */
export const SITE_URL = "https://preethamnimmagaddaportfolio.web.app";

export const SITE_NAME = "Preetham Nimmagadda";

/** The share card image, used by every page unless one supplies its own. */
export const SITE_OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Preetham Nimmagadda, AI architect",
};

/** An absolute URL on this site, for structured data and anything read off the site. */
export function absoluteUrl(path = "/"): string {
  return new URL(path, SITE_URL).toString();
}

/**
 * A link to one of the home page's chapters from another route ("/#projects").
 * It is a full load by design (see CLAUDE.md), and an unknown chapter id
 * throws, so a renamed section cannot leave a dead link behind.
 */
export function homeHref(chapterId: string): string {
  return `/#${chapter(chapterId).id}`;
}
