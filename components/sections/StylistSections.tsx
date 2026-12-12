"use client";

import { useEffect, useRef, useState } from "react";
import "./stylist-sections.css";

/**
 * Text-based content below the hero: statement, point grids, steps, comparison
 * table, download panel, FAQ and link rows. Every section is optional; they
 * render in the order listed in the component.
 */

export type StylistStep = { title: string; body: string };
export type StylistComparisonRow = { feature: string; ai: boolean; other: boolean };
export type StylistFaq = { q: string; a: React.ReactNode };
export type StylistRelated = { label: string; href: string; desc: string };

export type StylistPoints = {
  eyebrow: string;
  title: string;
  lead?: string;
  /** Optional block between the heading and the points, e.g. sample images. */
  media?: React.ReactNode;
  items: { title: string; body: string }[];
};
export type StylistLinkRow = { eyebrow: string; title: string; items: StylistRelated[] };

export interface StylistSectionsProps {
  what?: { eyebrow: string; statement: string; statementMuted: string; columns: [React.ReactNode, React.ReactNode] };
  features?: StylistPoints;
  how?: { eyebrow: string; title: string; steps: StylistStep[] };
  /** A worked example: the prompt beside the outfit it produced, with the reasoning. */
  example?: {
    eyebrow: string;
    title: string;
    promptLabel: string;
    prompt: string;
    outfitLabel: string;
    pieces: string[];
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

function Points({ id, eyebrow, title, lead, media, items }: StylistPoints & { id: string }) {
  return (
    <section className="blk" aria-labelledby={id}>
      <div className="shd">
        <p className="fi">{eyebrow}</p>
        <h2 id={id}>{title}</h2>
        {lead && <p className="lead">{lead}</p>}
      </div>
      {media && <div className="media">{media}</div>}
      <ul className={`pts${items.length % 3 ? " two" : ""}`}>
        {items.map((p) => (
          <li key={p.title}>
            <h3>{p.title}</h3>
            <p>{p.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function LinkRow({ id, eyebrow, title, items }: StylistLinkRow & { id: string }) {
  return (
    <section className="blk" aria-labelledby={id}>
      <div className="shd">
        <p className="fi">{eyebrow}</p>
        <h2 id={id}>{title}</h2>
      </div>
      <nav className={`rel${items.length === 2 ? " two" : ""}`} aria-label={title}>
        {items.map((r) => (
          <a key={r.href} href={r.href}>
            <b>{r.label}</b>
            <span>{r.desc}</span>
            <Arrow />
          </a>
        ))}
      </nav>
    </section>
  );
}

export default function StylistSections({ what, features, how, example, benefits, comparison, cta, faq, reading, related }: StylistSectionsProps) {
  const stepsRef = useRef<HTMLOListElement>(null);
  const [stepsIn, setStepsIn] = useState(false);
  const [open, setOpen] = useState<number | null>(null);

  /* steps: the line draws across each step once, as it comes into view */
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

      {features && <Points id="feat-h" {...features} />}

      {/* 2. How it works */}
      {how && (
        <section className="blk" aria-labelledby="how-h">
          <div className="shd">
            <p className="fi">{how.eyebrow}</p>
            <h2 id="how-h">{how.title}</h2>
          </div>
          <ol className={`steps${how.steps.length === 4 ? " four" : ""}${stepsIn ? " in" : ""}`} ref={stepsRef}>
            {how.steps.map((s, i) => (
              <li key={s.title}>
                <span className="fi">{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* 2b. Worked example */}
      {example && (
        <section className="blk" aria-labelledby="ex-h">
          <div className="shd">
            <p className="fi">{example.eyebrow}</p>
            <h2 id="ex-h">{example.title}</h2>
          </div>
          <div className="ex">
            <div className="ex-p">
              <p className="fi">{example.promptLabel}</p>
              <blockquote>{example.prompt}</blockquote>
            </div>
            <div className="ex-o">
              <p className="fi">{example.outfitLabel}</p>
              <ul>
                {example.pieces.map((piece) => (
                  <li key={piece}>{piece}</li>
                ))}
              </ul>
              <p className="fi">{example.whyLabel}</p>
              <p className="why">{example.why}</p>
            </div>
          </div>
          <div className="ex-cta">
            <a className="btn" href={example.ctaHref}>{example.ctaLabel}</a>
          </div>
        </section>
      )}

      {benefits && <Points id="ben-h" {...benefits} />}

      {/* 3. Comparison */}
      {comparison && (
        <section className="blk" aria-labelledby="cmp-h">
          <div className="shd">
            <p className="fi">{comparison.eyebrow}</p>
            <h2 id="cmp-h">{comparison.title}</h2>
            <p className="lead">{comparison.lead}</p>
          </div>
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
        </section>
      )}

      {/* 4. Download panel */}
      {cta && (
        <section className="blk" aria-labelledby="cta-h">
          <div className={`cta${cta.large ? " lg" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="mdl l" src={cta.leftImage} alt="" loading="lazy" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="mdl r" src={cta.rightImage} alt="" loading="lazy" />
            <div className="in">
              <p className="fi">{cta.eyebrow}</p>
              <h2 id="cta-h">{cta.title}</h2>
              <p className="lead">{cta.lead}</p>
              <div className="acts">
                <a className="btn" href={cta.href}>{cta.label}</a>
                {cta.secondary && <a className="lnk" href={cta.secondary.href}>{cta.secondary.label}</a>}
              </div>
              {cta.note && <small>{cta.note}</small>}
            </div>
          </div>
        </section>
      )}

      {/* 5. FAQ */}
      {faq && (
        <section className="blk" aria-labelledby="qa-h">
          <div className="qa">
            <div className="shd">
              <p className="fi">{faq.eyebrow}</p>
              <h2 id="qa-h">{faq.title}</h2>
              {faq.lead && <p className="lead">{faq.lead}</p>}
            </div>
            <ul className="ql">
              {faq.items.map((f, i) => {
                const isOpen = open === i;
                return (
                  <li key={f.q} className={isOpen ? "open" : undefined}>
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`qa${i}`}
                        id={`qb${i}`}
                        onClick={() => setOpen(isOpen ? null : i)}
                      >
                        <span className="t">{f.q}</span>
                        <span className="ic" aria-hidden="true" />
                      </button>
                    </h3>
                    <div className="a" id={`qa${i}`} role="region" aria-labelledby={`qb${i}`}>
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
      )}

      {/* 6. Link rows */}
      {reading && <LinkRow id="read-h" {...reading} />}
      {related && <LinkRow id="rel-h" {...related} />}
    </div>
  );
}
