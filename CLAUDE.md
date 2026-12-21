# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## OpenWiki

This repository has documentation located in the /openwiki directory.

Start here:
- [OpenWiki quickstart](openwiki/quickstart.md)

OpenWiki includes repository overview, architecture notes, workflows, domain concepts, operations, integrations, testing guidance, and source maps.

When working in this repository, read the OpenWiki quickstart first, then follow its links to the relevant architecture, workflow, domain, operation, and testing notes.

## Commands

```bash
npm run dev          # Start dev server on port 3001
npm run build        # Static export to out/ directory
npm run lint         # ESLint (flat config, Next.js rules)
```

No test framework is configured.

## Architecture

**Next.js 16 App Router** portfolio site, statically exported (`output: "export"`) and deployed to **Firebase Hosting** via GitHub Actions on push to `main`.

### Tech Stack
- **React 19 + TypeScript** with strict mode
- **Tailwind CSS 4** (PostCSS plugin, not legacy config file)
- **Framer Motion** for component animations (imported only through `@/lib/motion`)
- **Three.js + React Three Fiber** for the single fixed background canvas (`src/components/scene/CosmicScene.tsx`)
- **Bodoni Moda, Geist and Geist Mono** via `next/font/google` (display, body, numerals)
- **Phosphor Icons** (`@phosphor-icons/react`, always `weight="light"`); lucide-react is removed
- **Lenis** for smooth scrolling, advanced from Framer Motion's frame loop in `SmoothScroll.tsx`, which also gives the keyboard the same glide (arrows, Space, Page Up/Down, Home/End; keys a widget claims with `preventDefault` are left alone). It is not created under reduced motion, where the browser scrolls natively
- **EmailJS** for contact form (env vars: `NEXT_PUBLIC_SERVICE_ID`, `NEXT_PUBLIC_TEMPLATE_ID`, `NEXT_PUBLIC_PUBLIC_KEY`)
- **Web app manifest** (`public/manifest.json`) for home-screen install; there is no service worker

### Key Patterns

- **All components are client-side** (`"use client"`) due to heavy interactivity
- **Three.js components are dynamically imported** with `ssr: false` in `page.tsx` to avoid server-side rendering issues
- **Path alias**: `@/*` maps to `src/*`
- **Utility functions**: `cn()` in `src/lib/utils.ts` merges Tailwind classes via clsx + tailwind-merge; `pad2()` there formats every two-digit numeral ("03"). Live figures cache through `readCache`/`writeCache` in `src/lib/cache.ts`
- **Theming**: single committed dark theme (Obsidian & Aurum tokens in globals.css @theme inline); no toggle
- **Plate lift reveals**: `SectionHeading` and `InViewClass` (src/components/Reveal.tsx) add `.in-view` via IntersectionObserver to drive the `.line-rise`, `.rule-draw` and `.draw-path` CSS. Body copy under a headline settles in after it with `.ink-in` (rise, sharpen, fade; set `--ink-delay`), and `.glint-in-view` sends one foil pass across a `.foil` word on arrival
- **Chapter registry**: `src/lib/chapters.ts` is the single source for section ids, chapter numerals and labels. The letterhead's running chapter indicator, the Index overlay and `SectionHeading chapter="<id>"` all read it; the WebGL scene calibrates its chapter map against the same section ids at runtime (`useChapterCalibration` in `scene-store.ts`). Add or reorder a section there, not in each consumer
- **Positioning**: the site presents Preetham as an AI architect. Every figure and claim must already be on the record (experience, projects, rankings); new copy reframes, it never invents metrics
- **Brand mark**: `Emblem` and `BrandLockup` in `src/components/ui/BrandMark.tsx` are the logo (the letterhead lockup, and the drawing the app icons are rendered from by `scripts/brand/icons.mjs`). Change the mark there, then re-render the icons
- **Buttons**: `TextButton` primary fills with gold from the foot of its frame on hover and leans a few pixels toward the mouse (its own pointer listener, off for touch, reduced motion, full-width and disabled buttons). A plain-string label rolls over letter by letter on hover (`RollLabel`, also exported for a label wrapped in its own motion span), and a fine-pointer press sinks the button to 0.98. Use it rather than styling a new CTA. The lean is `useMagnet` (src/hooks); give any other control the same lean with it plus a `translate` transition. `onNavigate` lets an in-page `TextButton` hand its click to the caller (the Index uses it)
- **In-page navigation**: `smoothScrollTo(id | px)` in `src/lib/utils.ts` flies: the duration grows with the distance (0.9s to 2.3s) on the `EASE_GLIDE` curve, with drift-correcting passes for sections that arrive lazily. `jumpTo` arrives at once and resolves when the section holds; the Index uses it to land behind its panel before the panel lifts. Without Lenis (reduced motion) both arrive instantly. A return from a case study restores where the reader left: the case-study links in Projects and Experience call `rememberReturnPoint`, and on a Back/Forward load, or a load at that section's hash, `returnPointFor` (src/lib/session.ts) hands the section its key. Projects reads it through `useSyncExternalStore` (null through hydration, so the prerendered default row hydrates first), reopens that row with the accordion's travel off (`data-instant`) and `jumpTo`s its header; Experience `jumpTo`s `role-<id>`. A row opened by a click is kept on screen by `scrollAlongside`, planned against the settled layout and timed to the accordion's 650ms
- **Local time**: `useLocalTime` (src/hooks) gives Hyderabad's time as HH:MM after mount; the hero cover row and the Contact address both read it
- **Custom cursor**: `Cursor.tsx` (fine pointers only; off under reduced motion, forced colours, touch, and over text fields). Give an element `data-cursor="Word"` to have the cursor ring show that word over it. Trailing elements use `useFollowPointer` (src/hooks), which reads the shared pointer store; never add a window pointer listener
- **About** is three movements numbered 01.1 to 01.3: `about/Manifesto.tsx` (the thesis pinned on a 200vh/230vh sticky track: each word rises, sharpens and lights with scroll progress, the two gold sentences catch a foil band as they ignite, a reading lamp travels the text, a I to V folio names the movement, an outlined chapter numeral drifts through the right of the field, and the signature is written in), `about/Profile.tsx` (the architect: a monogram seal with a slowly turning lettered rim, sticky beside a short bio and a six-figure ledger of facts already on record elsewhere on the page; a raking light follows the pointer across the seal and each ledger cell answers hover), and `about/ArchitectureLoop.tsx` (the Perceive, Decide, Act, Adapt blueprint with evidence per stage, a ticked bezel that catches light from the signal, a pointer tilt, and an outlined stage numeral behind the panel; `about/Ornament.tsx` is the lozenge break between movements, and `about/ChapterTurn.tsx` closes the chapter with a link on to the next one, named from the registry). None of them may sit under `.cv-auto`: containment breaks `position: sticky`, and it also makes a wrapper the containing block for `position: fixed` descendants, which is why the Projects hover preview is portalled to `document.body`
- **Avoid `useId` inside `next/dynamic` sections**: the server render carries preload siblings the client tree lacks, so generated ids mismatch on hydration. Use fixed ids for single-instance components
- **Testimonials** (desktop) set the quote against a margin column with a monogram seal, and a segmented dwell track replaces the name strip. **Contact** is two columns: the address (sticky) and a framed letter plate that turns into a sealed receipt once a message sends; errors still use the toast. The address's Based row carries a postmark: Hyderabad marked on a dotted world map, drawn from `src/data/world-map.json`, which `scripts/world-map.mjs` generates (see its header for the one-off install). The postmark is hidden from 1024 to 1279px, where the sticky column has no height to spare
- **Data is hardcoded in components** (no CMS or content collections): project data lives in `Projects.tsx`, experience in `Experience.tsx`, the architecture loop's stages in `about/ArchitectureLoop.tsx`

### Layout Structure

`src/app/layout.tsx` wraps every route with: LazyMotion + MotionConfig, ScrollProgress, KonamiEasterEgg, Cursor, SmoothScroll. Each route group brings its own frame inside that:

- `src/app/(home)/layout.tsx`: PageLoader (it waits on the WebGL scene), Navbar (letterhead + Index overlay) + main + Footer (colophon + signature). The letterhead and footer link to in-page chapters, so they belong to the home page only. The loader plays once per tab: `announceLoaderDone` sets a session flag, a head script (`loaderSeenScript`, src/lib/session.ts) marks `<html data-loader-seen>` before first paint on later loads, and an unlayered rule in globals.css hides the panel (a layered rule would lose to its `flex` utility)
- `src/app/work/[slug]/page.tsx` wraps each case study in `PageFrame` (src/components/PageFrame.tsx): a letterhead whose lockup leads home and whose one link leads back to the section that links to the study (`section` in the registry: "All work" to `/#projects`, or "Experience" to `/#experience`), plus main and a short colophon. There is no `/work` layout, since a layout cannot read its child's slug. `src/app/not-found.tsx` (exported as `404.html`) uses the same frame. Links from these pages to the home page are plain `<a>` full loads, because the loader, scene and scroll engine expect to start fresh; build them with `homeHref("<chapter id>")` from `src/lib/site.ts`, which throws on an unknown chapter

`src/app/(home)/page.tsx` composes all sections top-to-bottom; every section after the hero is a dynamic() import with a sized skeleton, and the single CosmicScene canvas mounts once the main thread is idle.

Case studies live at `/work/<slug>`, all served by one route, `src/app/work/[slug]/page.tsx`. `src/lib/case-studies.ts` is the registry: slug, name, share-card headline, description, sitemap priority and the home section that links to it. The route prerenders one page per entry (`generateStaticParams`, `dynamicParams = false`), builds each page's title, canonical, Open Graph card and Article JSON-LD from it, and the sitemap lists it. The page bodies are mapped to slugs in `src/components/case-study/index.ts`, typed so an entry without a body (or the reverse) fails to compile. To add a case study: an entry in the registry, a body in its own file, the mapping in index.ts, and a link through `caseStudy: "<slug>"` in `Projects.tsx` or `Experience.tsx` (typed to the registry's slugs, turned into a path by `caseStudyPath`). Compose a body from `case-study/parts.tsx` (cover, chapters, screen plate, the numbered spine and its fork, step, note, figure and decision lists, close) and keep only project-specific drawings, such as a chart, in its own file. The bodies and parts.tsx are server components: their text renders to HTML at build time and ships no JavaScript, and only the interactive pieces they use (reveals, ledgers, buttons, plates) are client components. Keep `"use client"` off them, and import Phosphor icons there from `@phosphor-icons/react/dist/ssr`. Every figure on a case study must already be in the project's own public record: its README, its docs, or a count anyone can make from the public code (a README that lags the code loses to the code), or a figure the owner has stated directly (College Central: launched unofficially at IIT (ISM) Dhanbad, never adopted by the institute, used by more than 700 students; never word it as the college running it, and never use the 600 hardcoded on its login page; CareerOps: 1000+ company job boards, above the 685 its board list held in Dec 2026). A role under NDA (SEVA) keeps to what the company has published plus what the portfolio already says, and names no vendor, model, person or internal figure.

### Custom CSS Animations

`src/app/globals.css` holds the design tokens (`@theme inline static`), the base layer and the shared component classes (`.eyebrow`, `.caption` (the small mono small-caps label; use it instead of spelling out the mono 11px uppercase utilities), `.line-mask`, `.line-rise`, `.rule-draw`, `.draw-path`, `.ledger`, `.foil`, `.glint`, `.grid-accordion`, `.cell-in`, `.grain`, `.breathe`, `.node-pulse`, `.scroll-cue`, `.ink-in`, `.glint-in-view`, `.roll`, `html.has-cursor`). Every animated class has a final state in the reduced-motion block at the end of the file, and custom `:hover` rules sit inside `@media (hover: hover)` so a tap on a touch screen never leaves one stuck on. Check this file before adding new animation classes; there is likely an existing one. Zero em or en dashes are allowed under src (enforced by `scripts/check-copy.mjs` at prebuild).

### Deployment

- Static build outputs to `out/`
- Firebase Hosting serves from `out/`. Static assets are cached for a year as immutable. The page is served `no-cache`, so every load revalidates it and a reload after a deploy always gets the new chunk names. Only extension-less paths rewrite to `/index.html`, and never paths under `/work/`, so a missing script, image or case study is a real 404 (`404.html`), never the home page cached under the wrong name. `cleanUrls` serves `/work/ctrlask` from `work/ctrlask.html`, `trailingSlash: false` redirects `/work/ctrlask/` to it, and `/work` itself 301-redirects to `/#projects`. The site's host is `SITE_URL` in `src/lib/site.ts`: metadataBase, canonicals, share cards, sitemap, robots and JSON-LD all read it, so a custom domain is a one-line change there
- CI/CD: `.github/workflows/deploy.yml`: Node 22, build with secrets, deploy to Firebase on push to main
