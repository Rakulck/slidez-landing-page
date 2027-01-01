import Link from "next/link";
import { EXPLORE_ENABLED } from "@/lib/features";
import { imageSources, exploreHref } from "@/lib/explore-search";
import type { CuratedSection } from "@/lib/curated-collections";
import { Block } from "@/components/sections/StylistSections";

const SIZES = "(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 46vw";

/**
 * A hand-picked grid of real outfits, rendered on the server: every photo, alt text and caption is in
 * the page's HTML. On the live site only "approved" looks appear; previews and local development also
 * show "pending" ones so the page can be reviewed first (see lib/curated-collections.ts).
 */
export default function CuratedGallery({
  sections,
  label,
  cta,
}: {
  sections: CuratedSection[];
  label: string;
  /** The link under the grids; shown in previews, where Explore exists. */
  cta?: { href: string; label: string };
}) {
  const shown = sections
    .map((s) => ({ ...s, looks: s.looks.filter((l) => l.approval === "approved" || EXPLORE_ENABLED) }))
    .filter((s) => s.looks.length > 0);
  if (shown.length === 0) return null;

  return (
    <div id="looks" className="gal" aria-label={label}>
      {shown.map((section) => (
        <Block key={section.id} id={section.id} title={section.heading} lead={section.intro}>
          <ul className="cards c4">
            {section.looks.map((look) => {
              const photo = (
                <span className="ph" style={{ aspectRatio: "2/3" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={look.src}
                    {...imageSources(look.src)}
                    sizes={SIZES}
                    alt={look.alt}
                    width={look.w}
                    height={look.h}
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: "top" }}
                  />
                </span>
              );
              return (
                <li key={look.id}>
                  <figure className="card">
                    {EXPLORE_ENABLED ? (
                      // opens the same look in Explore's outfit sheet
                      <Link href={exploreHref({ look: look.id })} className="card">
                        {photo}
                      </Link>
                    ) : (
                      photo
                    )}
                    <figcaption className="body">{look.caption}</figcaption>
                  </figure>
                </li>
              );
            })}
          </ul>
          {section.more && (
            <div className="ex-cta">
              <Link href={section.more.href} style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>
                {section.more.label}
              </Link>
            </div>
          )}
        </Block>
      ))}
      {EXPLORE_ENABLED && cta && (
        <div className="ex-cta" style={{ marginTop: 0, paddingBottom: 96 }}>
          <Link href={cta.href} style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>
            {cta.label}
          </Link>
        </div>
      )}
    </div>
  );
}
