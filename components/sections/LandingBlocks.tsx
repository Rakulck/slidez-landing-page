"use client";

import Image from "next/image";
import { Block } from "@/components/sections/StylistSections";
import "./stylist-sections.css";

/**
 * Picture-based blocks for the landing pages, drawn in the AI Stylist page's style.
 * Render them inside <div className="ais sx">, next to the blocks from StylistSections.
 */

/** Local images go through next/image; anything else is a plain lazy <img>. */
function Photo({ src, alt, sizes }: { src: string; alt: string; sizes: string }) {
  if (src.startsWith("/")) return <Image src={src} alt={alt} fill sizes={sizes} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" decoding="async" />;
}

export type Card = {
  title: string;
  img?: string;
  alt?: string;
  /** Small label above the title. */
  tag?: string;
  sub?: string;
  body?: string;
  chips?: string[];
  chipsLabel?: string;
  note?: React.ReactNode;
  /** Makes the whole card a link. */
  href?: string;
  /** Makes the whole card a button. */
  onClick?: () => void;
  /** Underlined label at the foot of the card. */
  action?: string;
};

export function Cards({ items, cols = 4, wide = false }: { items: Card[]; cols?: 2 | 3 | 4; wide?: boolean }) {
  return (
    <ul className={`cards c${cols}${wide ? " wide" : ""}`}>
      {items.map((c) => {
        const inner = (
          <>
            {c.img && (
              <span className="ph">
                <Photo
                  src={c.img}
                  alt={c.alt ?? c.title}
                  sizes={cols === 2 ? "(max-width: 760px) 100vw, 550px" : "(max-width: 760px) 50vw, 360px"}
                />
              </span>
            )}
            {c.tag && <span className="fi">{c.tag}</span>}
            <h3>{c.title}</h3>
            {c.sub && <span className="sub">{c.sub}</span>}
            {c.body && <span className={`body${c.onClick ? " clamp" : ""}`}>{c.body}</span>}
            {c.chipsLabel && <span className="fi">{c.chipsLabel}</span>}
            {c.chips && (
              <span className="chips">
                {c.chips.map((chip) => (
                  <span key={chip}>{chip}</span>
                ))}
              </span>
            )}
            {c.note && <span className="note">{c.note}</span>}
            {c.action && <span className="act">{c.action}</span>}
          </>
        );
        return (
          <li key={c.title}>
            {c.href ? (
              <a className="card" href={c.href}>{inner}</a>
            ) : c.onClick ? (
              <button type="button" className="card" onClick={c.onClick}>{inner}</button>
            ) : (
              <div className="card">{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function Stats({ items }: { items: [value: string, label: string][] }) {
  return (
    <ul className={`stats${items.length === 3 ? " three" : ""}`}>
      {items.map(([value, label]) => (
        <li key={label}>
          <b>{value}</b>
          <span className="fi">{label}</span>
        </li>
      ))}
    </ul>
  );
}

export type FlowStep = { step: string; tag?: string; title: string; img: string; alt: string; note: string };

/** Item on the left, the same item on a person on the right. */
export function Flow({
  eyebrow,
  title,
  from,
  engine,
  to,
}: {
  eyebrow?: string;
  title?: string;
  from: FlowStep;
  engine: { title: string; note?: string };
  to: FlowStep;
}) {
  const figure = (s: FlowStep) => (
    <div className="fl-s">
      <p className="fi">{s.tag ? `${s.step} · ${s.tag}` : s.step}</p>
      <h3>{s.title}</h3>
      <div className="ph">
        <Photo src={s.img} alt={s.alt} sizes="260px" />
      </div>
      <p>{s.note}</p>
    </div>
  );
  return (
    <div className="flow">
      {(eyebrow || title) && (
        <div className="fl-h">
          {eyebrow && <p className="fi">{eyebrow}</p>}
          {title && <h3>{title}</h3>}
        </div>
      )}
      <div className="fl-row">
        {figure(from)}
        <div className="fl-e">
          <span aria-hidden="true">→</span>
          <p className="fi">{engine.title}</p>
          {engine.note && <p>{engine.note}</p>}
        </div>
        {figure(to)}
      </div>
    </div>
  );
}

/** A wide screenshot with an optional caption underneath. */
export function Figure({ src, alt, width, height, caption }: { src: string; alt: string; width: number; height: number; caption?: string }) {
  return (
    <figure className="fig">
      <Image src={src} alt={alt} width={width} height={height} sizes="(max-width: 1100px) 100vw, 1100px" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/** Text with a short checklist and button on the left, a picture on the right. */
export function Split({
  eyebrow,
  title,
  lead,
  points = [],
  cta,
  img,
  alt,
  as: Heading = "h2",
}: {
  eyebrow?: string;
  title: string;
  lead: string;
  points?: { title: string; body: string }[];
  cta: { label: string; href: string };
  img: string;
  alt: string;
  as?: "h2" | "h3";
}) {
  return (
    <section className="blk">
      <div className="split">
        <div>
          {eyebrow && <p className="fi">{eyebrow}</p>}
          <Heading>{title}</Heading>
          <p className="lead">{lead}</p>
          {points.length > 0 && (
            <ul>
              {points.map((p) => (
                <li key={p.title}>
                  <b>{p.title}</b>
                  <span>{p.body}</span>
                </li>
              ))}
            </ul>
          )}
          <a className="btn" href={cta.href}>{cta.label}</a>
        </div>
        <div className="ph">
          <Image src={img} alt={alt} fill sizes="(max-width: 1024px) 100vw, 550px" />
        </div>
      </div>
    </section>
  );
}

/** A row of rounded text links. */
export function Chips({ items }: { items: { label: string; href: string }[] }) {
  return (
    <ul className="lks">
      {items.map((l) => (
        <li key={l.href}>
          <a href={l.href}>{l.label}</a>
        </li>
      ))}
    </ul>
  );
}

/** A heading, a line of text and a button that returns to the prompt at the top. */
export function ToPrompt({ eyebrow, title, lead, label }: { eyebrow?: string; title?: string; lead: string; label: string }) {
  return (
    <Block eyebrow={eyebrow} title={title} lead={lead}>
      <div className="ex-cta">
        <a className="btn" href="#top">{label}</a>
      </div>
    </Block>
  );
}
