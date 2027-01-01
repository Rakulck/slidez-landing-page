import Link from "next/link";

const PRODUCT_LINKS = [
  {
    href: "/ai-stylist",
    title: "AI Stylist",
    description: "Personalized outfit ideas for any occasion.",
  },
  {
    href: "/ai-virtual-try-on",
    title: "Virtual Try-On",
    description: "See how clothes look on you before you buy.",
  },
  {
    href: "/outfit-ideas",
    title: "Outfit Generator",
    description: "Discover a complete look in seconds.",
  },
  {
    href: "/try-on-from-anywhere",
    title: "Try On From Anywhere",
    description: "Recreate a look you found online.",
  },
];

/** Closing row of product links on blog posts. Styled by components/blog/blog-article.css. */
export default function BlogProductLinks() {
  return (
    <section className="ba-wrap ba-discover">
      <div className="ba-discover-head">
        <h2 className="type-display">Explore Slidez.</h2>
        <Link href="/outfit-ideas">Explore outfit ideas</Link>
      </div>
      <div className="ba-features">
        {PRODUCT_LINKS.map(({ href, title, description }) => (
          <Link key={href} href={href} className="ba-feature">
            <h3>{title}</h3>
            <p>{description}</p>
            <span aria-hidden="true">→</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
