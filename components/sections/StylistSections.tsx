"use client";

import { useEffect, useId, useRef, useState } from "react";
import "./stylist-sections.css";

/**
 * Text-based content below the hero: statement, point grids, steps, comparison
 * table, download panel, FAQ and link rows. Every section is optional; they
 * render in the order listed in the component.
 */

export type StylistStep = { title: string; body: string; tag?: string };
export type StylistComparisonRow = { feature: string; ai: boolean; other: boolean };
export type StylistFaq = { q: string; a: React.ReactNode };
export type StylistRelated = { label: string; href: string; desc: string };

export type StylistPoints = {
  eyebrow: string;
  title: string;
  lead?: string;
  /** Optional block between the heading and the points, e.g. sample images. */
  media?: React.ReactNode;
  items: { title: string; body: React.ReactNode }[];
};
export type StylistLinkRow = { eyebrow: string; title: string; items: StylistRelated[] };

export interface StylistSectionsProps {
  what?: { eyebrow: string; statement: string; statementMuted: string; columns: [React.ReactNode, React.ReactNode] };
  features?: StylistPoints;
  how?: { eyebrow: string; title: string; steps: StylistStep[] };
  /** A worked example: the prompt and reasoning, the finished look, then its pieces. */
  example?: {
    eyebrow: string;
    title: string;
    promptLabel: string;
    prompt: string;
    model: { src: string; alt: string };
    piecesLabel: string;
    pieces: { name: string; image: string; alt: string }[];
    whyLabel: string;
    why: string;
    ctaLabel: string;
    ctaHref: string;
  };
  benefits?: StylistPoints;
  comparison?: {
    eyebrow: string;
    title: string;
    lead: string;
    caption: string;
    aiLabel: string;
    otherLabel: string;
    rows: StylistComparisonRow[];
  };
  cta?: {
    eyebrow: string;
    title: string;
    lead: string;
    label: string;
    href: string;
    /** Small text under the button. */
    note?: string;
    /** A quieter text link next to the button. */
    secondary?: { label: string; href: string };
    /** Slightly larger model images; a "\n" in the title breaks the heading. */
    large?: boolean;
    leftImage: string;
    rightImage: string;
  };
  faq?: { eyebrow: string; title: string; lead?: string; items: StylistFaq[] };
  reading?: StylistLinkRow;
  related?: StylistLinkRow;
}

const Check = () => (
  <>
    <svg viewBox="0 0 24 24" fill="none" stroke="#0a0a0a" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
    <span className="sr">Yes</span>
  </>
);

const Cross = () => (
  <>
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
      <path d="M7 7l10 10M17 7L7 17" />
    </svg>
    <span className="sr">No</span>
  </>
);

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#0a0a0a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/** A section with the centred mono eyebrow, heading and lead, followed by whatever it holds. */
export function Block({
  id,
  eyebrow,
  title,
  lead,
  children,
}: {
  /** Anchor for the section. */
  id?: string;
  eyebrow?: string;
  title?: string;
  lead?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const headingId = useId();
  return (
    <section id={id} className="blk" aria-labelledby={title ? headingId : undefined}>
      {(eyebrow || title || lead) && (
        <div className="shd">
          {eyebrow && <p className="fi">{eyebrow}</p>}
          {title && <h2 id={headingId}>{title}</h2>}
          {lead && <p className="lead">{lead}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

export function PointList({ items }: { items: StylistPoints["items"] }) {
  return (
    <ul className={`pts${items.length % 3 ? " two" : ""}`}>
      {items.map((p) => (
        <li key={p.title}>
          <h3>{p.title}</h3>
          {typeof p.body === "string" ? <p>{p.body}</p> : p.body}
        </li>
      ))}
    </ul>
  );
}

export function Points({
  id,
  eyebrow,
  title,
  lead,
  media,
  items,
  children,
}: StylistPoints & { id?: string; children?: React.ReactNode }) {
  return (
    <Block id={id} eyebrow={eyebrow} title={title} lead={lead}>
      {media && <div className="media">{media}</div>}
      <PointList items={items} />
      {children}
    </Block>
  );
}

export function Steps({
  eyebrow,
  title,
  lead,
  steps,
}: NonNullable<StylistSectionsProps["how"]> & { lead?: React.ReactNode }) {
  const stepsRef = useRef<HTMLOListElement>(null);
  const [stepsIn, setStepsIn] = useState(false);

  /* the line draws across each step once, as it comes into view */
  useEffect(() => {
    const el = stepsRef.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setStepsIn(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setStepsIn(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Block eyebrow={eyebrow} title={title} lead={lead}>
      <ol className={`steps${steps.length === 4 ? " four" : ""}${stepsIn ? " in" : ""}`} ref={stepsRef}>
        {steps.map((s, i) => (
          <li key={s.title}>
            <span className="fi">
              {String(i + 1).padStart(2, "0")}
              {s.tag && ` · ${s.tag}`}
            </span>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </li>
        ))}
      </ol>
    </Block>
  );
}

export function Example(example: NonNullable<StylistSectionsProps["example"]>) {
  return (
    <Block eyebrow={example.eyebrow} title={example.title}>
      <div className="ex">
        <div className="ex-p">
          <p className="fi">{example.promptLabel}</p>
          <blockquote>{example.prompt}</blockquote>
          <p className="fi">{example.whyLabel}</p>
          <p className="why">{example.why}</p>
          <a className="btn" href={example.ctaHref}>{example.ctaLabel} <span aria-hidden="true">→</span></a>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ex-m" src={example.model.src} alt={example.model.alt} width={616} height={1536} loading="lazy" />
        <div className="ex-o">
          <p className="fi">{example.piecesLabel}</p>
          <ul>
            {example.pieces.map((piece) => (
              <li key={piece.name}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={piece.image} alt={piece.alt} width={627} height={627} loading="lazy" />
                {piece.name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Block>
  );
}

export function Comparison(comparison: NonNullable<StylistSectionsProps["comparison"]>) {
  return (
    <Block eyebrow={comparison.eyebrow} title={comparison.title} lead={comparison.lead}>
      <table className="cmp">
        <caption className="sr">{comparison.caption}</caption>
        <thead>
          <tr>
            <td />
            <th scope="col" className="ai">{comparison.aiLabel}</th>
            <th scope="col">{comparison.otherLabel}</th>
          </tr>
        </thead>
        <tbody>
          {comparison.rows.map((r) => (
            <tr key={r.feature}>
              <th scope="row">{r.feature}</th>
              <td className={`ai${r.ai ? "" : " no"}`}>{r.ai ? <Check /> : <Cross />}</td>
              <td className={`pro${r.other ? "" : " no"}`}>{r.other ? <Check /> : <Cross />}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Block>
  );
}

/** The grey panel with a model on each side. */
export function Cta(cta: NonNullable<StylistSectionsProps["cta"]>) {
  const headingId = useId();
  return (
    <section className="blk" aria-labelledby={headingId}>
      <div className={`cta${cta.large ? " lg" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="mdl l" src={cta.leftImage} alt="" loading="lazy" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="mdl r" src={cta.rightImage} alt="" loading="lazy" />
        <div className="in">
          <p className="fi">{cta.eyebrow}</p>
          <h2 id={headingId}>{cta.title}</h2>
          <p className="lead">{cta.lead}</p>
          <div className="acts">
            <a className="btn" href={cta.href}>{cta.label}</a>
            {cta.secondary && <a className="lnk" href={cta.secondary.href}>{cta.secondary.label}</a>}
          </div>
          {cta.note && <small>{cta.note}</small>}
        </div>
      </div>
    </section>
  );
}

export function Faq({ id, eyebrow, title, lead, items }: NonNullable<StylistSectionsProps["faq"]> & { id?: string }) {
  const uid = useId();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id={id} className="blk" aria-labelledby={`${uid}h`}>
      <div className="qa">
        <div className="shd">
          <p className="fi">{eyebrow}</p>
          <h2 id={`${uid}h`}>{title}</h2>
          {lead && <p className="lead">{lead}</p>}
        </div>
        <ul className="ql">
          {items.map((f, i) => {
            const isOpen = open === i;
            return (
              <li key={f.q} className={isOpen ? "open" : undefined}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${uid}a${i}`}
                    id={`${uid}b${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    <span className="t">{f.q}</span>
                    <span className="ic" aria-hidden="true" />
                  </button>
                </h3>
                <div className="a" id={`${uid}a${i}`} role="region" aria-labelledby={`${uid}b${i}`}>
                  <div>
                    <p>{f.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function LinkRow({ eyebrow, title, items }: StylistLinkRow) {
  const cols = items.length === 2 ? " two" : [3, 5, 6].includes(items.length) ? " three" : "";
  return (
    <Block eyebrow={eyebrow} title={title}>
      <nav className={`rel${cols}`} aria-label={title}>
        {items.map((r) => (
          <a key={r.href} href={r.href}>
            <b>{r.label}</b>
            <span>{r.desc}</span>
            <Arrow />
          </a>
        ))}
      </nav>
    </Block>
  );
}

export default function StylistSections({ what, features, how, example, benefits, comparison, cta, faq, reading, related }: StylistSectionsProps) {
  return (
    <div className="ais sx">
      {/* 1. Why */}
      {what && (
        <section className="what" aria-labelledby="what-h">
          <p className="fi" id="what-h">{what.eyebrow}</p>
          <p className="st">
            {what.statement} <span>{what.statementMuted}</span>
          </p>
          <div className="cols">
            <p>{what.columns[0]}</p>
            <p>{what.columns[1]}</p>
          </div>
        </section>
      )}

      {features && <Points {...features} />}
      {/* 2. How it works */}
      {how && <Steps {...how} />}
      {/* 2b. Worked example */}
      {example && <Example {...example} />}
      {benefits && <Points {...benefits} />}
      {/* 3. Comparison */}
      {comparison && <Comparison {...comparison} />}
      {/* 4. Download panel */}
      {cta && <Cta {...cta} />}
      {/* 5. FAQ */}
      {faq && <Faq {...faq} />}
      {/* 6. Link rows */}
      {reading && <LinkRow {...reading} />}
      {related && <LinkRow {...related} />}
    </div>
  );
}
