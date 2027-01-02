"use client";

import { useEffect, useRef, useState } from "react";

export type TocItem = { id: string; label: string };

/** A section counts as current once its heading passes this far down the window. */
const CURRENT_LINE = 185;

export function ReadingProgress() {
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const article = document.getElementById("article");
    if (!article) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const { top, height } = article.getBoundingClientRect();
      const extent = Math.max(1, height - window.innerHeight + CURRENT_LINE);
      const done = Math.min(1, Math.max(0, (CURRENT_LINE - top) / extent));
      if (bar.current) bar.current.style.transform = `scaleX(${done})`;
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div className="ba-progress" aria-hidden="true">
      <span ref={bar} />
    </div>
  );
}

export function TocLinks({ items, onPick }: { items: TocItem[]; onPick?: () => void }) {
  const [current, setCurrent] = useState("");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let next = "";
      for (const { id } of items) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < CURRENT_LINE) next = id;
      }
      setCurrent(next);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
    };
  }, [items]);

  return (
    <ul>
      {items.map(({ id, label }) => (
        <li key={id}>
          <a href={`#${id}`} aria-current={current === id ? "location" : undefined} onClick={onPick}>
            <span>{label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function TocMobile({ items }: { items: TocItem[] }) {
  const ref = useRef<HTMLDetailsElement>(null);
  return (
    <details ref={ref} className="ba-toc-mobile">
      <summary>In this article</summary>
      <nav aria-label="Table of contents">
        <TocLinks items={items} onPick={() => ref.current?.removeAttribute("open")} />
      </nav>
    </details>
  );
}

export function ShareButton({ title }: { title: string }) {
  const [status, setStatus] = useState("");

  const share = async () => {
    const url = window.location.href.split("#")[0];
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        setStatus("");
      } else {
        await navigator.clipboard.writeText(url);
        setStatus("Link copied");
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") setStatus(url);
    }
  };

  return (
    <div className="ba-share">
      <button type="button" onClick={share}>Share article</button>
      <span role="status">{status}</span>
    </div>
  );
}
