import Link from "next/link";
import { EXPLORE_ENABLED } from "@/lib/features";
import { imageSources, exploreHref } from "@/lib/explore-search";
import type { CuratedSection } from "@/lib/curated-collections";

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
    <section
      id="looks"
      data-nav-theme="light-bg"
      aria-label={label}
      className="relative z-20 bg-[#ffffff] py-24 px-6"
    >
      <div className="max-w-6xl mx-auto space-y-20">
        {shown.map((section) => (
          <div key={section.id} id={section.id}>
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-black leading-tight">{section.heading}</h2>
              <p className="mt-4 text-black/45 text-lg max-w-xl mx-auto">{section.intro}</p>
            </div>
            <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 list-none p-0">
              {section.looks.map((look) => {
                const photo = (
                  <span className="relative block w-full aspect-[2/3] overflow-hidden rounded-2xl bg-[#f4f3f0]">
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
                      className="absolute inset-0 w-full h-full object-cover object-top"
                    />
                  </span>
                );
                return (
                  <li key={look.id}>
                    <figure className="m-0">
                      {EXPLORE_ENABLED ? (
                        // opens the same look in Explore's outfit sheet
                        <Link href={exploreHref({ look: look.id })} className="block">
                          {photo}
                        </Link>
                      ) : (
                        photo
                      )}
                      <figcaption className="mt-3 text-sm leading-snug text-black/70">{look.caption}</figcaption>
                    </figure>
                  </li>
                );
              })}
            </ul>
            {section.more && (
              <p className="mt-8 text-center">
                <Link href={section.more.href} className="text-sm font-medium text-black/60 underline underline-offset-4 hover:text-black">
                  {section.more.label}
                </Link>
              </p>
            )}
          </div>
        ))}
        {EXPLORE_ENABLED && cta && (
          <p className="text-center">
            <Link
              href={cta.href}
              className="inline-block border-b border-black pb-0.5 font-medium text-black hover:text-black/60 hover:border-black/60"
            >
              {cta.label}
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
