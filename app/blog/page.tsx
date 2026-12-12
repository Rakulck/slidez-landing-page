import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/sections/Navbar";
import Footer from "@/components/sections/Footer";
import BlogSlideAnimation from "@/components/ui/blog-slide-animation";
import { POSTS, type BlogPost } from "./posts";
import "./blog-list.css";

export const metadata: Metadata = {
  title: "Blog | Slidez",
  description: "Read the latest news, guides, and tips on AI styling, fashion trends, and building the perfect wardrobe.",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  alternates: { canonical: "https://www.slidez.social/blog" },
  openGraph: {
    title: "Blog | Slidez",
    description: "Read the latest news, guides, and tips on AI styling, fashion trends, and building the perfect wardrobe.",
    url: "https://www.slidez.social/blog",
    type: "website",
    siteName: "Slidez",
  },
};

function Cover({ post, priority, sizes }: { post: BlogPost; priority?: boolean; sizes: string }) {
  if (post.animated) {
    return (
      <div className="bl-ph">
        <div className="bl-anim">
          <BlogSlideAnimation
            src={post.animated.src}
            alt={post.alt}
            className="w-full max-w-[220px] border-0 shadow-none"
          />
        </div>
      </div>
    );
  }
  const objectFit = post.fit === "contain" ? "object-contain" : post.fit === "top" ? "object-cover object-top" : "object-cover";
  return (
    <div className="bl-ph">
      <Image
        src={post.image!}
        alt={post.alt}
        fill
        sizes={sizes}
        priority={priority}
        className={objectFit}
      />
    </div>
  );
}

function PostText({ post, lead }: { post: BlogPost; lead?: boolean }) {
  const Heading = lead ? "h2" : "h3";
  return (
    <div className="bl-tx">
      <p className="bl-fi">
        {post.category} / {post.date}
      </p>
      <Heading>
        <Link href={post.href}>{post.title}</Link>
      </Heading>
      <p className="bl-ex">{post.excerpt}</p>
      <span className="bl-fl" aria-hidden="true">
        Read article
      </span>
    </div>
  );
}

export default function BlogListingPage() {
  const [lead, ...rest] = POSTS;

  return (
    <main className="bl">
      <Navbar />

      <div data-nav-theme="light-bg" className="bl-wrap">
        <div className="bl-head">
          <p className="bl-fi">Slidez / Blog</p>
          <h1 className="bl-h1">The Slidez blog</h1>
          <p className="bl-lead">
            Guides to dressing for the day ahead: occasions, seasons, and getting more from the clothes you already own.
          </p>
        </div>

        <article className="bl-post bl-lead-post">
          <Cover post={lead} priority sizes="(max-width: 1024px) 100vw, 58vw" />
          <PostText post={lead} lead />
        </article>

        <section className="bl-grid" aria-label="More articles">
          {rest.map((post, i) => (
            <article className="bl-post" key={`${post.href}-${i}`}>
              <Cover post={post} sizes="(max-width: 760px) 100vw, (max-width: 1024px) 50vw, 33vw" />
              <PostText post={post} />
            </article>
          ))}
        </section>
      </div>

      <Footer />
    </main>
  );
}
