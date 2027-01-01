import { forwardRef } from "react";

/* The places a look can come from, drawn as the real thing: a TikTok photo
   post, a Pinterest pin and a store's product page. Illustrations, not controls. */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export type TikTokPost = {
  src: string;
  alt: string;
  handle: string;
  caption: string;
  likes: string;
  comments: string;
  saves: string;
};
export type Pin = { src: string; alt: string; caption: string; author: string };
export type ProductPage = {
  src: string;
  alt: string;
  url: string;
  name: string;
  price: string;
  swatches: readonly string[];
};

export const TikTokCard = forwardRef<HTMLElement, { post: TikTokPost }>(
  function TikTokCard({ post }, ref) {
    return (
      <figure ref={ref} className="src-card src-tt" role="img" aria-label={post.alt}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="photo" src={post.src} alt="" decoding="async" />
        <span className="feed">
          Following <b>For You</b>
        </span>
        <span className="rail">
          <span className="like">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 21s-8.5-5.2-8.5-11.6A4.9 4.9 0 0 1 12 6.3a4.9 4.9 0 0 1 8.5 3.1C20.5 15.8 12 21 12 21z" />
            </svg>
            {post.likes}
          </span>
          <span>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 3.5c-5.2 0-9.3 3.4-9.3 7.7 0 4.2 4 7.6 9 7.7v2.6c4.3-1.7 9.6-5.3 9.6-10.3 0-4.3-4.1-7.7-9.3-7.7z" />
            </svg>
            {post.comments}
          </span>
          <span>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 3h12v18l-6-4.5L6 21z" />
            </svg>
            {post.saves}
          </span>
          <span>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M13.5 4.5 22 12l-8.5 7.5V15C8 15 4.5 16.5 2 20c.5-6 4-10.5 11.5-11.2z" />
            </svg>
            Share
          </span>
        </span>
        <span className="cap">
          <b>{post.handle}</b>
          {post.caption}
          <span className="by">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/share-inspiration/icon-tiktok.png" alt="" />
            TikTok
          </span>
        </span>
      </figure>
    );
  },
);

export const PinCard = forwardRef<HTMLElement, { pin: Pin }>(function PinCard(
  { pin },
  ref,
) {
  return (
    <figure ref={ref} className="src-card src-pin" role="img" aria-label={pin.alt}>
      <span className="ph">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={pin.src} alt="" decoding="async" />
        <span className="save">Save</span>
      </span>
      <span className="tools">
        <svg viewBox="0 0 24 24" {...stroke}>
          <path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" />
        </svg>
        <svg viewBox="0 0 24 24" {...stroke}>
          <path d="M20 11.5a7.5 7.5 0 0 1-11 6.7L4 20l1.7-4.6A7.5 7.5 0 1 1 20 11.5z" />
        </svg>
        <svg viewBox="0 0 24 24" {...stroke}>
          <path d="M12 15V4M8 7.5 12 4l4 3.5M5 13v6h14v-6" />
        </svg>
      </span>
      <b>{pin.caption}</b>
      <span className="by">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/share-inspiration/icon-pinterest.png" alt="" />
        {pin.author}
      </span>
    </figure>
  );
});

export const ProductCard = forwardRef<HTMLElement, { product: ProductPage }>(
  function ProductCard({ product }, ref) {
    return (
      <figure ref={ref} className="src-card src-web" role="img" aria-label={product.alt}>
        <span className="chrome">
          <i />
          <i />
          <i />
          <span className="url">
            <svg viewBox="0 0 24 24" {...stroke}>
              <path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
            </svg>
            {product.url}
          </span>
        </span>
        <span className="page">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={product.src} alt="" decoding="async" />
          <span className="info">
            <b>{product.name}</b>
            <span className="price">{product.price}</span>
            <span className="sw">
              {product.swatches.map((c, i) => (
                <i key={c} className={i === 0 ? "on" : undefined} style={{ background: c }} />
              ))}
            </span>
            <span className="sizes">
              {["XS", "S", "M", "L"].map((z) => (
                <i key={z} className={z === "M" ? "on" : undefined}>
                  {z}
                </i>
              ))}
            </span>
            <span className="bag">Add to bag</span>
          </span>
        </span>
      </figure>
    );
  },
);
