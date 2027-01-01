import { isValidElement, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/sections/Navbar";
import Footer from "@/components/sections/Footer";
import BlogProductLinks from "@/components/sections/BlogProductLinks";
import { ReadingProgress, ShareButton, TocLinks, TocMobile, type TocItem } from "./ArticleReader";
import "./blog-article.css";

type Props = {
  title: string;
  /** Trailing part of `title` to set in italic. */
  titleAccent?: string;
  /** One-line summary under the headline. */
  dek?: string;
  /** Byline, without "By". */
  author?: string;
  category: string;
  /** "December 2026" */
  date: string;
  /** Omit for a text-only header. */
  image?: { src: string; alt: string; fit?: "cover" | "top" | "contain" };
  toc: TocItem[];
  children: ReactNode;
};

const WORDS_PER_MINUTE = 200;

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join(" ");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

/** The layout every blog post shares: header, contents rail, body, and what to read or try next. */
export default function BlogArticle({ title, titleAccent, dek, author = "Slidez AI Team", category, date, image, toc, children }: Props) {
  const minutes = Math.max(1, Math.round(textOf(children).split(/\s+/).filter(Boolean).length / WORDS_PER_MINUTE));
  const accent = titleAccent && title.endsWith(titleAccent) ? titleAccent : "";

  return (
    <main className="ba">
      <Navbar />
      <ReadingProgress />

      <div data-nav-theme="light-bg">
        <header className="ba-wrap ba-top">
          <nav className="ba-crumbs" aria-label="Breadcrumb">
            <Link href="/blog">Blogs</Link>
            <span aria-hidden="true">/</span>
            <span>{category}</span>
          </nav>
          <div className={image ? "ba-hero" : "ba-hero ba-hero--text"}>
            <div className="ba-hero-copy">
              <h1 className="type-display" data-long={title.length > 60 || undefined}>
                {accent ? title.slice(0, -accent.length) : title}
                {accent && <em>{accent}</em>}
              </h1>
              {dek && <p className="ba-dek">{dek}</p>}
              <p className="ba-meta">
                <span className="ba-author">By {author}</span>
                <span>{date}</span>
                <span>{minutes} min read</span>
              </p>
            </div>
            {image && (
              <figure className="ba-cover" data-fit={image.fit}>
                <Image src={image.src} alt={image.alt} fill priority sizes="(max-width: 760px) 100vw, 55vw" />
              </figure>
            )}
          </div>
        </header>

        <div className="ba-wrap ba-reader">
          <aside className="ba-toc" aria-label="Table of contents">
            <p className="ba-toc-title">In this article</p>
            <TocLinks items={toc} />
          </aside>
          <TocMobile items={toc} />
          <article id="article" className="ba-body">
            {children}
            <div className="ba-end">
              <Link href="/blog">← Back to blogs</Link>
              <ShareButton title={title} />
            </div>
          </article>
        </div>

        <BlogProductLinks />

        <section className="ba-wrap ba-cta-wrap">
          <div className="ba-cta">
            <div>
              <h2 className="type-display">Find your next look.</h2>
              <p>Tell us what you&apos;re dressing for. Get a complete outfit with pieces you can shop.</p>
            </div>
            <div className="ba-cta-actions">
              <Link className="ba-btn" href="/ai-stylist">Try AI Stylist</Link>
              <a className="ba-btn ba-btn--line" href="/download">Download App</a>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </main>
  );
}
