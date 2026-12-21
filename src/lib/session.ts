/**
 * What the home page remembers across full page loads within one tab: whether
 * the intro loader has played, and which project or role the reader left from
 * to read its case study.
 *
 * Case studies link home with full loads (see CLAUDE.md), so without this
 * every return would replay the loader and land on the default project.
 * sessionStorage lives as long as the tab, so a new visit still gets the
 * loader once. Storage can be unavailable (privacy modes, blocked site data),
 * so every access is guarded and a failure only means the old behaviour.
 */

const LOADER_KEY = "pn.loader-seen";
const RETURN_KEY = "pn.return";

/** Set on <html> by the head script when the loader has already played in this tab. */
export const LOADER_SEEN_ATTR = "data-loader-seen";

/**
 * Runs in <head> before first paint, so the loader panel is hidden by CSS
 * (globals.css) on a return and never flashes.
 */
export const loaderSeenScript = `try{if(sessionStorage.getItem("${LOADER_KEY}"))document.documentElement.setAttribute("${LOADER_SEEN_ATTR}","")}catch(e){}`;

/** True when this load began with the loader already played in this tab. */
export function loaderAlreadySeen(): boolean {
  return typeof document !== "undefined" && document.documentElement.hasAttribute(LOADER_SEEN_ATTR);
}

export function markLoaderSeen() {
  try {
    sessionStorage.setItem(LOADER_KEY, "1");
  } catch {
    /* Storage unavailable: the loader plays on every load, as before. */
  }
}

/* ------------------------------------------------------------------------
   The return point
   ------------------------------------------------------------------------ */

/** The home sections that link out to case studies, by chapter id. */
export type ReturnSection = "projects" | "experience";

interface ReturnPoint {
  section: ReturnSection;
  /** The section's own key for what was open: a project slug, a role id. */
  key: string;
}

/** Called as the reader follows a link to a case study. */
export function rememberReturnPoint(section: ReturnSection, key: string) {
  try {
    sessionStorage.setItem(RETURN_KEY, JSON.stringify({ section, key } satisfies ReturnPoint));
  } catch {
    /* Storage unavailable: the return lands on the default view. */
  }
}

let arrival: ReturnPoint | null | undefined;

/**
 * The point this load should restore, if it is a return: the browser's Back
 * or Forward, or a link back to the same section (the case study's "All
 * work" lands on /#projects). Any other arrival forgets the point, so opening
 * the portfolio afresh starts from the default view. A return keeps it, so
 * Back and Forward can be used again. Resolved once per page load.
 */
function resolveArrival(): ReturnPoint | null {
  try {
    const raw = sessionStorage.getItem(RETURN_KEY);
    if (!raw) return null;
    const point = JSON.parse(raw) as ReturnPoint;
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (navigation?.type === "back_forward" || window.location.hash === `#${point.section}`) return point;
    sessionStorage.removeItem(RETURN_KEY);
  } catch {
    /* Unreadable or unavailable: nothing to restore. */
  }
  return null;
}

/** The key to restore in `section` on this load, or null. */
export function returnPointFor(section: ReturnSection): string | null {
  if (typeof window === "undefined") return null;
  if (arrival === undefined) arrival = resolveArrival();
  return arrival?.section === section ? arrival.key : null;
}
