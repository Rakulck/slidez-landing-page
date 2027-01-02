"use client";

import { useState, type CSSProperties } from "react";
import { AnimatePresence } from "framer-motion";
import { SaveIcon, SHOW_SAVE, useSavedLooks } from "@/components/explore/LookCard";
import AuthGate from "@/components/features/ai-stylist/AuthGate";
import { trackWebEvent } from "@/lib/webAnalytics";
import { inferBrandFromLink, type WtwProductItem } from "./wtw-utils";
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

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 12H5M11 18l-6-6 6-6" />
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

/** A try-on URL can be a whole data: URL, so the saved id is a short hash of it. */
function tryOnId(url: string) {
  let h = 0;
  for (let i = 0; i < url.length; i++) h = (Math.imul(h, 31) + url.charCodeAt(i)) | 0;
  return `tryon:${(h >>> 0).toString(36)}`;
}

/** One piece: photo, brand and name, then "Buy now". The whole row is the link. */
function PieceRow({ item }: { item: WtwProductItem }) {
  const brand = item.brand ?? inferBrandFromLink(item.productLink);
  const body = (
    <>
      <span className="wr-ti">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {item.imageUrl && <img src={item.imageUrl} alt="" />}
      </span>
      <span className="wr-tx">
        <span className="wr-brand">{brand || item.category}</span>
        <b>{item.name}</b>
      </span>
    </>
  );

  if (!item.productLink) return <div className="wr-row">{body}</div>;

  return (
    <a className="wr-row" href={item.productLink} target="_blank" rel="noopener noreferrer" onClick={() => trackProduct(item, brand)}>
      {body}
      <span className="wr-buy">
        Buy now
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M7 17L17 7M8 7h9v9" />
        </svg>
      </span>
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
  const validProductItems = productItems.filter(
    (item) =>
      Boolean(item.imageUrl) ||
      Boolean(item.productLink) ||
      (Boolean(item.name) && item.name.trim().toLowerCase() !== item.category.trim().toLowerCase())
  );
  const many = validProductItems.length > 1;
  const onWho = modelName === "Your photo" ? "on your photo" : `on ${modelName}`;
  const pieceNames = validProductItems.map((p) => p.name).join(", ");

  // the card takes the render's own shape, so nothing is cropped
  const [ratio, setRatio] = useState<number | null>(null);
  const { saved, toggleSave, announcement } = useSavedLooks();
  const saveId = tryOnFinalImageUrl ? tryOnId(tryOnFinalImageUrl) : null;

  return (
    <div className="wr">
      <div className="wr-grid">
        {/* The look */}
        <div className="wr-shot">
          <div className="wr-look">
            <div
              className="wr-stage"
              data-gated={isGated || undefined}
              style={ratio ? ({ "--wr-ar": ratio } as CSSProperties) : undefined}
            >
              {tryOnFinalImageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={tryOnFinalImageUrl}
                  alt={pieceNames ? `${pieceNames}, styled ${onWho}` : "Your try-on"}
                  onLoad={(e) => {
                    const { naturalWidth, naturalHeight } = e.currentTarget;
                    if (naturalWidth && naturalHeight) setRatio(naturalWidth / naturalHeight);
                  }}
                />
              )}

              {/* Google sign-in overlay directly on top of result image alone */}
              <AnimatePresence>
                {isGated && onSignIn && (
                  <AuthGate onSignIn={onSignIn} busy={gateBusy} error={gateError} />
                )}
              </AnimatePresence>
            </div>
            {SHOW_SAVE && !isGated && saveId && (
              <button type="button" className="wr-save" aria-pressed={saved.has(saveId)} onClick={() => toggleSave(saveId)}>
                <SaveIcon />
                {saved.has(saveId) ? "Saved" : "Save look"}
              </button>
            )}
          </div>
          <p className="wr-sr" aria-live="polite">
            {announcement}
          </p>
        </div>

        {/* The words and the pieces */}
        <div className="wr-side">
          <div className="wr-head">
            <h2 className="wr-title">Your new look.</h2>
            <button type="button" className="wr-back" onClick={onRestart}>
              <BackIcon />
              New look
            </button>
          </div>
          {tryOnError && (
            <div className="wr-error" role="alert">
              <p>{tryOnError}</p>
              {query && (
                <button type="button" onClick={onRetry}>
                  Try again
                </button>
              )}
            </div>
          )}

          {validProductItems.length > 0 && (
            <section className="wr-blk">
              <div className="wr-bh">
                <h3>Shop the look</h3>
                <p>
                  {validProductItems.length} piece{many ? "s" : ""}
                </p>
              </div>
              <ul className="wr-rows">
                {validProductItems.map((item, i) => (
                  <li key={`${item.category}-${i}`}>
                    <PieceRow item={item} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* stays at the bottom of the screen, or of the sheet, while the pieces scroll */}
        <div className="wr-foot">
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
        </div>
      </div>
    </div>
  );
}
