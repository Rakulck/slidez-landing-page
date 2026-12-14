"use client";

import { AnimatePresence } from "framer-motion";
import AuthGate from "@/components/features/ai-stylist/AuthGate";
import { trackWebEvent } from "@/lib/webAnalytics";
import { occasionFromPrompt, inferBrandFromLink, openExternalLinksInNewTabs, type WtwProductItem } from "./wtw-utils";
import "./wtw-result.css";

const APP_STORE_URL = "/download";

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
    </svg>
  );
}

type WtwResultProps = {
  query: string;
  gender: string;
  modelName: string;
  tryOnFinalImageUrl: string | null;
  productItems: WtwProductItem[];
  tryOnError: string | null;
  onRestart: () => void;
  onRetry: () => void;
  isGated?: boolean;
  onSignIn?: () => Promise<void> | void;
  gateBusy?: boolean;
  gateError?: string | null;
};

function ArrowIcon({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={back ? "M19 12H5M11 18l-6-6 6-6" : "M5 12h14M13 6l6 6-6 6"} />
    </svg>
  );
}

function trackProduct(item: WtwProductItem, brand: string | null) {
  trackWebEvent("product_clicked", {
    name: item.name,
    brand,
    category: item.category,
    productLink: item.productLink,
  });
}

/** One piece: a row between hairlines. */
function PieceRow({ item }: { item: WtwProductItem }) {
  const brand = item.brand ?? inferBrandFromLink(item.productLink);
  const body = (
    <>
      <span className="wr-thumb">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {item.imageUrl && <img src={item.imageUrl} alt="" />}
      </span>
      <span className="wr-row-text">
        <span className="wr-fi">{brand || item.category}</span>
        <b>{item.name}</b>
      </span>
    </>
  );

  if (!item.productLink) return <div className="wr-row">{body}</div>;

  return (
    <a className="wr-row" href={item.productLink} target="_blank" rel="noopener noreferrer" onClick={() => trackProduct(item, brand)}>
      {body}
      <span className="wr-go">
        Shop<span className="wr-sr"> {item.name} (opens in a new tab)</span>
        <ArrowIcon />
      </span>
    </a>
  );
}

/** Several pieces: product tiles. */
function PieceTile({ item }: { item: WtwProductItem }) {
  const brand = item.brand ?? inferBrandFromLink(item.productLink);
  const body = (
    <>
      <span className="wr-ti">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {item.imageUrl && <img src={item.imageUrl} alt="" />}
      </span>
      <span className="wr-fi">{brand || item.category}</span>
      <b>{item.name}</b>
    </>
  );

  if (!item.productLink) return <div className="wr-tile">{body}</div>;

  return (
    <a className="wr-tile" href={item.productLink} target="_blank" rel="noopener noreferrer" onClick={() => trackProduct(item, brand)}>
      {body}
      <span className="wr-sr"> (opens in a new tab)</span>
    </a>
  );
}

export default function WtwResult({
  query,
  gender,
  modelName,
  tryOnFinalImageUrl,
  productItems,
  tryOnError,
  onRestart,
  onRetry,
  isGated = false,
  onSignIn,
  gateBusy = false,
  gateError = null,
}: WtwResultProps) {
  const occasion = occasionFromPrompt(query);
  const title = occasion ? `Your ${occasion.toLowerCase()} look` : "Your new look";
  const validProductItems = productItems.filter(
    (item) =>
      Boolean(item.imageUrl) ||
      Boolean(item.productLink) ||
      (Boolean(item.name) && item.name.trim().toLowerCase() !== item.category.trim().toLowerCase())
  );
  const shopLinks = validProductItems
    .map((p) => p.productLink)
    .filter((link): link is string => Boolean(link));
  const many = validProductItems.length > 1;
  const onWho = modelName === "Your photo" ? "On your photo" : `On ${modelName}`;
  const pieceNames = validProductItems.map((p) => p.name).join(", ");

  const trackShopLook = () => trackWebEvent("shop_the_look_clicked", { productCount: shopLinks.length });

  return (
    <div className={many ? "wr wr-many" : "wr"}>
      <div className="wr-grid">
        {/* The look */}
        <figure className="wr-shot">
          <div className="wr-stage" data-gated={isGated || undefined}>
            {tryOnFinalImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={tryOnFinalImageUrl}
                alt={pieceNames ? `${pieceNames}, styled ${onWho.replace("On ", "on ")}` : "Your try-on"}
              />
            ) : (
              <div className="wr-empty" />
            )}

            {/* Google sign-in overlay directly on top of result image alone */}
            <AnimatePresence>
              {isGated && onSignIn && (
                <AuthGate onSignIn={onSignIn} busy={gateBusy} error={gateError} />
              )}
            </AnimatePresence>
          </div>
          {!isGated && tryOnFinalImageUrl && <figcaption className="wr-fi wr-on">{onWho}</figcaption>}
        </figure>

        {/* The words, the pieces, the actions */}
        <div className="wr-side">
          <div className="wr-krow">
            <p className="wr-fi">{occasion ? `Your look / ${occasion}` : "Your look"}</p>
            <button type="button" className="wr-back" onClick={onRestart}>
              <ArrowIcon back />
              New look
            </button>
          </div>

          <h2 className="wr-title">{title}</h2>
          {query && <p className="wr-ask">&ldquo;{query}&rdquo;</p>}
          {tryOnError && (
            <p className="wr-error" role="alert">
              {tryOnError}
            </p>
          )}

          {validProductItems.length > 0 && (
            <section className="wr-blk">
              <div className="wr-bh">
                <p className="wr-fi">{many ? "The pieces" : "The piece"}</p>
                <p className="wr-fi">
                  {validProductItems.length} piece{many ? "s" : ""} / {gender}
                </p>
              </div>
              <ul className={many ? "wr-tiles" : "wr-rows"}>
                {validProductItems.map((item, i) => (
                  <li key={`${item.category}-${i}`}>
                    {many ? <PieceTile item={item} /> : <PieceRow item={item} />}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="wr-acts">
            <a
              className="wr-btn"
              href={APP_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWebEvent("download_app_clicked")}
            >
              <AppleIcon />
              Download Slidez
            </a>
            {shopLinks.length === 1 ? (
              <a className="wr-shop" href={shopLinks[0]} target="_blank" rel="noopener noreferrer" onClick={trackShopLook}>
                Shop the look
                <ArrowIcon />
              </a>
            ) : shopLinks.length > 1 ? (
              <button
                type="button"
                className="wr-shop"
                onClick={() => {
                  trackShopLook();
                  openExternalLinksInNewTabs(shopLinks);
                }}
              >
                Shop the look
                <ArrowIcon />
              </button>
            ) : null}
            {query && (
              <button type="button" className="wr-retry" onClick={onRetry}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 11a8 8 0 1 0-2.3 6.3M20 4v7h-7" />
                </svg>
                Try again
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
