/**
 * The pieces every case study is set from: the cover, chapters, captions,
 * the screen plate, the numbered spine, and the lists for steps, limits,
 * figures and decisions. A case study supplies its record as data and
 * composes these; anything drawn for one project alone (a chart, a fork in
 * the spine) stays in that project's file.
 *
 * Server components, like the case studies that use them: no state, no
 * handlers. The reveals, rolling figures, buttons and plate glass they
 * render are client components of their own. Keep it that way, so a page's
 * text never ships as JavaScript (and BODY stays a plain string: a value
 * exported from a "use client" file reaches the server as a reference, not
 * its value).
 */

import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import { InViewClass } from "@/components/Reveal";
import { LedgerNumber, SectionHeading, TextButton } from "@/components/ui";
import { PlateGlass } from "@/components/ui/Plate";
import { cn, pad2 } from "@/lib/utils";
import { homeHref } from "@/lib/site";

export const BODY = "font-sans text-[17px] leading-[1.7] text-ivory-200 max-w-[62ch]";

/* ------------------------------------------------------------------------
   Cover
   ------------------------------------------------------------------------ */

export interface HeadlineFigure {
  figure: string;
  unit: string;
}

/**
 * The opening: eyebrow, a two-line headline (the second line italic gold),
 * the deck, the headline figures, a stack line with the page's actions, and
 * the screen plate below.
 */
export function CaseCover({
  name,
  lines,
  deck,
  figures,
  stack,
  actions,
  plate,
}: {
  name: string;
  lines: [string, string];
  deck: ReactNode;
  figures: HeadlineFigure[];
  stack: string;
  actions?: ReactNode;
  plate?: ReactNode;
}) {
  return (
    <header className="pb-20 pt-36 lg:pb-28 lg:pt-44">
      <InViewClass amount={0.2} className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <span className="line-mask mb-5">
          <span className="line-rise">
            <span className="eyebrow">
              <span className="ledger text-aurum-300">Case study</span>
              <span aria-hidden className="h-px w-6 bg-hairline-gold" />
              {name}
            </span>
          </span>
        </span>

        <h1 className="font-display text-[2.5rem] font-normal leading-[1.05] tracking-[-0.01em] text-ivory-100 sm:text-[3.25rem] lg:text-[4.5rem]">
          <span className="line-mask">
            <span className="line-rise" style={{ "--rise-delay": "120ms" } as CSSProperties}>
              {lines[0]}
            </span>
          </span>
          <span className="line-mask -mt-2">
            <span className="line-rise italic text-aurum-200" style={{ "--rise-delay": "240ms" } as CSSProperties}>
              {lines[1]}
            </span>
          </span>
        </h1>

        <p className={cn(BODY, "ink-in mt-8 text-[1.1875rem]")} style={{ "--ink-delay": "700ms" } as CSSProperties}>
          {deck}
        </p>

        <dl
          className="ink-in mt-14 grid max-w-[60rem] grid-cols-2 border-t border-hairline sm:grid-cols-4"
          style={{ "--ink-delay": "900ms" } as CSSProperties}
        >
          {figures.map((f, i) => (
            <div
              key={f.unit}
              className={cn(
                "flex flex-col-reverse gap-2.5 pt-5 pb-5 sm:pb-0",
                i % 2 === 1 && "border-l border-hairline pl-5",
                i >= 2 && "sm:border-l sm:border-hairline sm:pl-5",
                i >= 2 && "border-t border-hairline sm:border-t-0"
              )}
            >
              <dt className="caption text-ivory-300">{f.unit}</dt>
              <dd>
                <LedgerNumber
                  value={f.figure}
                  delayMs={900 + i * 120}
                  className="font-display text-[1.875rem] leading-none text-ivory-100 sm:text-[2.5rem]"
                />
              </dd>
            </div>
          ))}
        </dl>

        <div className="ink-in mt-10 flex flex-wrap items-center gap-x-8 gap-y-3" style={{ "--ink-delay": "1100ms" } as CSSProperties}>
          <p className="caption text-ivory-300">{stack}</p>
          {actions}
        </div>
      </InViewClass>

      {plate ? <div className="mx-auto mt-16 max-w-[1280px] px-6 lg:mt-20 lg:px-10">{plate}</div> : null}
    </header>
  );
}

/** A quiet gold link beside the stack line or in the close. */
export function CaseLink({ href, icon, children }: { href: string; icon: ReactNode; children: string }) {
  return (
    <TextButton variant="secondary" href={href} className="rule-hover text-aurum-300 hover:text-aurum-200" icon={icon}>
      {children}
    </TextButton>
  );
}

/* ------------------------------------------------------------------------
   Chapters and figures
   ------------------------------------------------------------------------ */

export function Chapter({
  id,
  numeral,
  eyebrow,
  title,
  subtext,
  children,
}: {
  id: string;
  numeral: string;
  eyebrow: string;
  title: string;
  subtext?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="border-t border-hairline py-24 lg:py-32">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="max-w-[52rem]">
          <SectionHeading id={id} numeral={numeral} eyebrow={eyebrow} title={title} subtext={subtext} />
        </div>
        {children ? <div className="mt-14 lg:mt-16">{children}</div> : null}
      </div>
    </section>
  );
}

export function Caption({ children }: { children: ReactNode }) {
  return <figcaption className="caption mt-5 leading-[1.6] text-ivory-300 normal-case tracking-[0.04em]">{children}</figcaption>;
}

/** A screen, graded like the project plates and full colour under the hand. */
export function ScreenPlate({
  src,
  alt,
  caption,
  priority = false,
}: {
  src: string;
  alt: string;
  caption: ReactNode;
  priority?: boolean;
}) {
  return (
    <figure>
      <div className="group relative block aspect-[16/10] overflow-hidden">
        <PlateGlass flush>
          <div className="absolute inset-0 transition-transform duration-1400 ease-settle group-hover:scale-[1.02]">
            <Image src={src} alt={alt} width={1600} height={1000} priority={priority} className="plate-mono block h-full w-full object-cover" />
            <div aria-hidden className="absolute inset-0 opacity-0 transition-opacity duration-900 ease-heavy group-hover:opacity-100">
              <Image src={src} alt="" width={1600} height={1000} className="block h-full w-full object-cover" />
            </div>
          </div>
        </PlateGlass>
      </div>
      <Caption>{caption}</Caption>
    </figure>
  );
}

/* ------------------------------------------------------------------------
   The spine: numbered stations joined by one gold line
   ------------------------------------------------------------------------ */

export interface Station {
  name: string;
  tool: string;
  note: string;
}

export function StationRow({ numeral, station, last = false }: { numeral: string; station: Station; last?: boolean }) {
  return (
    <li className={cn("relative grid grid-cols-[2.25rem_1fr] gap-x-5 sm:gap-x-7", !last && "pb-10")}>
      {/* The last ring ends the spine: cover the run below it. */}
      {last ? <span aria-hidden className="absolute bottom-0 left-0 top-9 w-9 bg-obsidian-0" /> : null}
      <span
        aria-hidden
        className="relative z-1 flex size-9 items-center justify-center rounded-full border border-hairline-gold bg-obsidian-0 ledger text-[11px] text-aurum-300"
      >
        {numeral}
      </span>
      <div className="pt-1">
        <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="font-display text-[1.375rem] leading-tight text-ivory-100">{station.name}</span>
          <span className="caption text-aurum-300">{station.tool}</span>
        </p>
        <p className="mt-2 max-w-[58ch] font-sans text-[15px] leading-[1.65] text-ivory-200">{station.note}</p>
      </div>
    </li>
  );
}

export interface Lane {
  name: string;
  sub: string;
  note: string;
}

/** Where the spine splits into parallel lanes, marked by a lozenge. */
export function ForkRow({ lanes }: { lanes: Lane[] }) {
  return (
    <li className="relative grid grid-cols-[2.25rem_1fr] gap-x-5 pb-10 sm:gap-x-7">
      <span aria-hidden className="relative z-1 mt-5 flex size-9 items-center justify-center">
        <span className="size-2 rotate-45 border border-aurum-300 bg-obsidian-0" />
      </span>
      <div className="grid gap-4 sm:grid-cols-2">
        {lanes.map((lane) => (
          <div key={lane.name} className="border border-hairline bg-obsidian-1/60 p-5 sm:p-6">
            <p className="font-display text-[1.25rem] leading-tight text-ivory-100">{lane.name}</p>
            <p className="caption mt-2 text-aurum-300">{lane.sub}</p>
            <p className="mt-4 font-sans text-[15px] leading-[1.65] text-ivory-200">{lane.note}</p>
          </div>
        ))}
      </div>
    </li>
  );
}

/** The spine itself. Pass StationRow and ForkRow children; mark the final StationRow `last`. */
export function Spine({ caption, children }: { caption: ReactNode; children: ReactNode }) {
  return (
    <figure>
      <ol className="relative max-w-[60rem]">
        {/* The spine runs through the centre of every numeral ring. */}
        <span aria-hidden className="absolute bottom-0 left-[1.125rem] top-5 w-px -translate-x-1/2 bg-hairline-gold" />
        {children}
      </ol>
      <Caption>{caption}</Caption>
    </figure>
  );
}

/** A plain run of stations, numbered from 01. */
export function StationSpine({ stations, caption }: { stations: Station[]; caption: ReactNode }) {
  return (
    <Spine caption={caption}>
      {stations.map((station, i) => (
        <StationRow key={station.name} numeral={pad2(i + 1)} station={station} last={i === stations.length - 1} />
      ))}
    </Spine>
  );
}

/* ------------------------------------------------------------------------
   Lists
   ------------------------------------------------------------------------ */

/** Numbered steps in two columns. */
export function StepList({ steps }: { steps: ReactNode[] }) {
  return (
    <ol className="grid max-w-[60rem] gap-x-10 gap-y-8 border-t border-hairline pt-8 md:grid-cols-2">
      {steps.map((step, i) => (
        <li key={i} className="grid grid-cols-[2.25rem_1fr] gap-x-4">
          <span aria-hidden className="ledger pt-[3px] font-mono text-[12px] text-aurum-300">
            {pad2(i + 1)}
          </span>
          <p className="font-sans text-[16px] leading-[1.65] text-ivory-200">{step}</p>
        </li>
      ))}
    </ol>
  );
}

/** Ruled notes, each led by a short gold rule: limits, caveats, open questions. */
export function NoteList({ notes }: { notes: ReactNode[] }) {
  return (
    <ul className="max-w-[60rem] border-t border-hairline">
      {notes.map((note, i) => (
        <li key={i} className="grid grid-cols-[2.25rem_1fr] gap-x-4 border-b border-hairline py-5">
          <span aria-hidden className="mt-[0.7em] h-px w-4 bg-hairline-gold" />
          <p className="font-sans text-[16px] leading-[1.65] text-ivory-200">{note}</p>
        </li>
      ))}
    </ul>
  );
}

/** Figures in a two-column ledger, each over the sentence that explains it. */
export function FigureGrid({ items }: { items: { figure: string; text: ReactNode }[] }) {
  return (
    <dl className="grid max-w-[60rem] border-t border-hairline sm:grid-cols-2">
      {items.map((t, i) => (
        <div
          key={t.figure}
          className={cn(
            "group/figure flex flex-col-reverse justify-end gap-4 border-b border-hairline py-8",
            i % 2 === 1 && "sm:border-l sm:pl-8",
            i % 2 === 0 && "sm:pr-8"
          )}
        >
          <dt className="font-sans text-[15px] leading-[1.65] text-ivory-200">{t.text}</dt>
          <dd>
            <LedgerNumber
              value={t.figure}
              className="font-display text-[2.25rem] leading-none text-ivory-100 transition-colors duration-300 ease-heavy group-hover/figure:text-aurum-200"
            />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Numbered decisions, each a short title over its reasoning. */
export function DecisionList({ items }: { items: { title: string; text: ReactNode }[] }) {
  return (
    <ol className="grid max-w-[60rem] gap-x-12 gap-y-12 md:grid-cols-2">
      {items.map((d, i) => (
        <li key={d.title} className="border-t border-hairline-gold pt-6">
          <p className="flex items-baseline gap-4">
            <span aria-hidden className="ledger font-mono text-[12px] text-aurum-300">
              {pad2(i + 1)}
            </span>
            <span className="font-display text-[1.5rem] leading-tight text-ivory-100">{d.title}</span>
          </p>
          <p className="mt-4 font-sans text-[16px] leading-[1.65] text-ivory-200">{d.text}</p>
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------------------
   Close
   ------------------------------------------------------------------------ */

/** The last word: one line, the page's main action, and the way back (all work, unless a study was reached from elsewhere). */
export function CaseClose({
  title,
  action,
  back = { href: homeHref("projects"), label: "Back to all work" },
}: {
  title: string;
  action?: { href: string; label: string; icon: ReactNode };
  back?: { href: string; label: string };
}) {
  return (
    <section aria-labelledby="cs-close" className="border-t border-hairline py-24 lg:py-32">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <h2 id="cs-close" className="max-w-[24ch] font-display text-[2rem] font-normal leading-[1.15] text-ivory-100 lg:text-[2.75rem]">
          {title}
        </h2>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          {action ? (
            <TextButton variant="primary" href={action.href} icon={action.icon}>
              {action.label}
            </TextButton>
          ) : null}
          <TextButton variant="secondary" href={back.href} className="rule-hover text-aurum-300 hover:text-aurum-200">
            {back.label}
          </TextButton>
        </div>
      </div>
    </section>
  );
}
