# Batch 3: indexing investigation and technical fixes (2026-12-03)

Verified against: live site (curl with a Googlebot UA), Search Console URL Inspection (read-only, via OpenSEO), and a local production-mode build (`VERCEL_ENV=production`). Nothing was deployed or committed. Batch 1/2 edits in the working tree were preserved.

Note: `gsc-audit.md` in this folder is dated 2026-07-17, not 5 November. It was treated as historical.

## 1. What Search Console says today (URL Inspection)

| URL | Coverage state | Last crawl |
|---|---|---|
| /outfit-ideas | Submitted and indexed (Google canonical = declared) | 2026-12-02 |
| /blog/fall-date-night-outfits | Submitted and indexed | 2026-11-10 |
| /ai-outfit-generator (control) | Submitted and indexed | 2026-11-15 |
| /blog/best-outfit-planner-apps (control) | Submitted and indexed | 2026-11-24 |
| /winter-outfit-ideas, /ai-virtual-try-on, /ai-stylist, /concert-outfit-ideas, /try-on-from-anywhere, /blog/best-outfit-planner-apps-2026 | **Discovered - currently not indexed** (never crawled) | none |

"Discovered - not indexed" means Google knows the URL (from the sitemap) but has not fetched it. It is not a robots, canonical, noindex or 404 verdict, and the inspection does not say why Google has not crawled the URL yet. Two of the eight priority URLs were already indexed (the Nov 5 report listed both as discovered-not-indexed), so the premise was partly stale and the status is moving.

## 2. Technical comparison (live, all 11 URLs incl. controls)

All return HTTP 200 with no redirect, no X-Robots-Tag and `index, follow`. Each has a self-referencing canonical, a matching og:url, one H1, 700 to 3,200 words of server-rendered text, and JSON-LD (FAQPage plus BreadcrumbList/WebPage, Article on the 2026 post). All are in the correct sitemap on the www host. The five product pages are linked from the homepage, navbar, footer and shared link blocks as plain `<a href>`. **No technical indexing blocker found.** No difference in these checks separates the unindexed pages from the indexed ones. This does not establish why Google has not crawled the six URLs: the cause is unknown. Crawl scheduling, site-level quality or demand signals, and the near-templated outfit pages are untested hypotheses, not findings.

## 3. Defects found and fixed

1. Sitemap `lastmod` was `new Date()` at build time for every URL (all 72 claimed the same instant). Google discounts lastmod once it proves unreliable. Fix: `lib/sitemap-lastmod.ts` holds per-URL dates; URLs without an entry emit no lastmod. Basis (re-verified in the final cleanup): a page's date is its last git commit date, or 2026-12-03 if its rendered text differs from HEAD in the uncommitted tree. Four pages differ (best-ai-stylist-apps, best-outfit-planner-apps, ai-outfit-recommendations, how-to-match-clothes-like-a-stylist) and carry 2026-12-03. Markup-only edits (download-link constant, heading levels, TOC label) did not bump dates. Maintenance: bump a page's date when its content meaningfully changes.
2. Two 404 internal links, found by crawling all 72 sitemap URLs:
   - `/blog/best-ai-stylist-apps-2026` (3 links: ai-fashion-stylist, how-to-dress-better-without-trends, style-new-clothes-before-you-buy-online) now points to `/blog/best-ai-stylist-apps`.
   - `/blog/outfit-combinations-with-ai` (2 links in how-to-match-clothes-like-a-stylist) now points to `/blog/how-ai-outfit-generators-work`; anchor text adjusted.
3. `/blog/best-ai-stylist-apps` (top impression page) linked to itself in "Recommended Readings". Replaced with a link to `/blog/best-outfit-planner-apps-2026`, which previously had only the `/blog` index (plus one post) pointing at it.
4. Heading skips: the shared tool widget rendered "Choose a model" as an H3 between H1 and the first H2 on every tool page. Now a `<p>` (same classes). Both planner posts had H2 to H4 jumps; FAQ/card headings are now H3.
5. `/blog/best-outfit-planner-apps` numbered its list 1, 2, 3, 5. Fixed to 4. Added one contextual link to the 2026 post.

## 4. Planner posts: /blog/best-outfit-planner-apps vs /blog/best-outfit-planner-apps-2026

| | Original | 2026 |
|---|---|---|
| Length / depth | ~990 words, 4 short app blurbs | ~3,200 words, 7 apps, feature matrix, sources |
| Apps covered | Slidez, Acloset, Whering, Cladwell | Slidez, Alta, Fitted, Style DNA, Ensemble, Acloset, Whering |
| Schema | layout-level only | Article + FAQPage (6 Q&As) |
| Date shown | May 2026 | August 2026 |
| Index status | Indexed | Discovered, not indexed |

Overlap: the same query intent ("best outfit planner apps" 2026), near-identical H2 sequence (Why people buy clothes they never wear / How planner apps improve shopping / What makes a great app / Best apps / Conclusion / FAQs), same intro hook, and the same 4 FAQ questions with the same answers.

Distinct value: the 2026 post is the substantive one. The original's only unique content is Cladwell (capsule planning), which the 2026 post lacks.

Both planner URLs are intact: no redirect, canonical or sitemap removal was made. The only cross-link added is a contextual one-way link from the original to the 2026 post, plus a Recommended Readings card on `/blog/best-ai-stylist-apps` pointing to the 2026 post.

**Future consolidation: assess the existing indexed evergreen URL, `/blog/best-outfit-planner-apps`, as the destination (not the 2026 post).** This follows the Nov 5 report ("Preserve the indexed URL while comparing the useful sections"); an earlier draft of this note recommended the opposite and is superseded. Assessment:

- For keeping the original as destination: it is the only one Google has indexed (Submitted and indexed, last crawl 2026-11-24, 79 worldwide impressions in the report window); the 2026 post has never been crawled, so it has no accrued signals to lose; the slug has no year and can stay current; a 301 from an uncrawled URL is low risk.
- Against: the 2026 post is the stronger document (about 3,200 words, 7 apps, feature matrix, Article and FAQPage schema), so the destination would need a substantial rewrite. A rewrite changes the indexed page's content and could shift how it ranks. The original's schema is layout-level only.
- Conditions before acting: (1) wait for Search Console data on both URLs after the post-deployment steps below; (2) compare the useful 2026 sections (apps, matrix, FAQs) against the original, and add Cladwell coverage from the original where the 2026 post lacks it; (3) move the Article and FAQPage schema to the destination and update its date; (4) only then 301 `/blog/best-outfit-planner-apps-2026` to the original, drop it from the sitemap, and re-point the internal links that currently target it (the Recommended Readings card and the original's one-way link) to the destination.
- Do not add a canonical from either page to the other in the meantime.

## 5. Remaining actions (outside the code)

See the final cleanup note (section 6) for the full list, including the broken `linkly.link/3I3Bc` mobile redirect, which must be fixed before the blog download links go live.

- Apex redirect: `https://slidez.social/*` returns **307** to www (verified). It should be permanent (308/301). This is a Vercel domain setting, not in the repo.
- Other blog posts still have H2 to H4 heading skips (18 posts, listed in section 6). The `/blog/best-ai-stylist-apps` skips and the H3 "Table of Contents" labels on all blog posts were fixed in the final cleanup.
- `/winter-outfit-ideas` and `/concert-outfit-ideas` are generated from one shared template and share much of their body copy. If they stay unindexed, differentiated copy is a candidate lever, but this is a hypothesis, not a finding. No new pages were added.


## 6. Final cleanup and combined validation of Batches 1 to 3 (2026-12-03)

Nothing was committed or deployed. Unrelated edits were preserved.

### 6.1 Report reconciliation

- The prompt named `Slidez_SEO_Audit_2026-11-05(1).html`. **That file does not exist** anywhere on this machine (searched by name). The only matching report is `~/Downloads/Slidez_SEO_Audit_2026-11-05.html` (md5 `c0c66786b38b35ddea470093b00ce3f5`, file mtime 2026-12-03 15:48, content dated "Data as of November 5, 2026"). That is the November report and it is the one used here. It cannot be proved from the file system whether it is identical to the "(1)" copy. `seo-reports/gsc-audit.md` is dated 2026-07-17 and was treated as historical.
- Recommendations versus implementation:
  - Rec 1 (replace the legacy download link in 34 articles): done. HEAD has 249 `hoihf7.short.gy/slidez-ai` occurrences in 41 articles (the report counted 211 in 34; the extra 7 articles were published after Nov 5, and the report's count differs by how multiple links on one line were tallied). All blog pages now use `BLOG_DOWNLOAD_URL` (`https://linkly.link/3I3Bc`): 266 rendered hrefs, 0 legacy. **Mismatch:** the report says to use "the verified download route" (the header link `linkly.link/2FWYm`, which it tested). The blog uses a different link, `3I3Bc`, which fails on mobile (section 6.5).
  - Rec 2 (generator links and examples): contextual links to `/ai-outfit-generator` are correct. The examples block is built but renders nothing, because `lib/generator-examples.ts` is empty by design (no real generations to show yet). The "Generate a similar look" action label from the report is not implemented. The reference-image disclaimer text is in place for when examples exist.
  - Keep the free stylist page: unchanged apart from the shared "Choose a model" H3 to `<p>`.
  - Planner consolidation: report says preserve the indexed URL. An earlier draft of section 4 contradicted that; fixed above.
  - Index status moved since Nov 5 (`/outfit-ideas`, `/blog/fall-date-night-outfits` are now indexed). Sitemaps grew from 22 and 42 URLs to 23 and 49.

### 6.2 ESLint

`npm run lint` crashed ("Converting circular structure to JSON") because `FlatCompat` was wrapping `eslint-config-next` 16.2.4, which ships native flat configs. `eslint.config.mjs` now imports `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript` directly, with the same ignores. No dependency changes, no rules disabled.

Lint now runs and exits 1 with **43 errors and 88 warnings in 50 files**. Running the same config against a clean HEAD checkout gives the identical 43 and 88, with no per-file or per-rule differences, so none are from Batches 1 to 3. Errors: `react/no-unescaped-entities` 19, `react-hooks/set-state-in-effect` 12, `react-hooks/refs` 6, `no-explicit-any` 2, `no-require-imports` 2 (`generate-blog.js`), `react-hooks/purity` 1, `preserve-manual-memoization` 1. Warnings: `no-unused-vars` 57, `no-img-element` 28, others 3. Largest: `app/blog/body-type-calculator/page.tsx` (15 errors). Left as is; `next.config.ts` still sets `ignoreBuildErrors`, so the build does not gate on these.

### 6.3 Analytics correction

Present and complete. `lib/tryOnOutcome.ts` classifies each run: only a usable `finalImageUrl` counts as completed (writes `try_on_events`, `analytics_tryons`, `analytics_users`). An empty, missing, blank, junk or `itemResults`-only response logs a non-counting `try_on_empty_result` event; a thrown error logs `try_on_failed`. A per-run guard prevents duplicates. `StylistTool.tsx` is the only caller of `trackWebTryOn`. 8 outcome tests pass (`npm test`).

### 6.4 Heading cleanup

- All 48 blog posts and the `generate-blog.js` template: the "Table of Contents" label was an H3 straight after the H1; it is now a `<p>` with the same classes (rendered output differs only in the tag).
- `/blog/best-ai-stylist-apps`: 11 H4s directly under H2s (feature cards, wardrobe vs shopping cards, decision guide, closing CTA, 6 FAQs) are now H3, same classes. Outline is H1, H2, H3, H4 with no skips.
- Still open: 18 other posts have H2 to H4 jumps (ai-fashion-stylist-benefits, ai-outfit-recommendations, ai-stylist-vs-human-stylist, algorithmic-fashion-recommendation-systems, best-virtual-closet-apps, body-type-calculator, clothes-that-match-your-skin-tone, clothing-styles-for-body-types, how-ai-outfit-generators-work, how-to-choose-clothes-personal-style, how-to-dress-better-without-trends, how-to-read-a-clothing-size-chart, how-to-shop-for-clothes-online, how-to-stop-buying-clothes-you-never-wear, style-new-clothes-before-you-buy-online, virtual-try-on-vs-online-shopping, what-is-ai-fashion-stylist, what-to-wear-every-occasion-ai-guide). Out of scope here.

### 6.5 Combined validation (working tree, production build, local server)

| Check | Result |
|---|---|
| `tsc --noEmit` | exit 0 |
| `npm run lint` | exit 1 (43 errors, 88 warnings, identical to HEAD baseline) |
| `npm run build` (also with `VERCEL_ENV=production`) | exit 0 both |
| `npm test` | exit 0, 8 of 8 pass |
| Blog download links use the shared constant | Pass: no hard-coded download URL in `app/blog`; 266 rendered hrefs, all `3I3Bc` (plus 96 header/footer `2FWYm`) |
| `linkly.link/3I3Bc` mobile redirects | **FAIL (external, not in the repo).** iPhone UA gets `Location: https://https//apps.apple.com/us/app/slidez-ai-stylist-try-on/id6777857331`; Android UA gets `https://https//play.google.com/store/apps/details?id=com.Slidez.app`. The doubled `https://https//` prefix makes the host `https`, which does not resolve (curl exit 6). Desktop goes to `https://www.slidez.social/`. Destinations are otherwise the intended direct listings. The link must be fixed in Linkly. |
| Blog-to-generator links | Pass: all 48 posts link `/ai-outfit-generator`; the recommendations and comparison posts have the contextual link |
| Internal links | Pass: 71 distinct internal targets from all 72 sitemap pages, 0 dead |
| Sitemaps | Pass: 23 plus 49 URLs, no duplicates, every URL has lastmod and returns 200 |
| Canonicals | Pass: one self-referencing canonical per page, all match the sitemap URL, `index, follow`, one H1, no noindex header in production mode. Exception: `/brands-privacy-policy` has `og:url` set to the homepage (pre-existing, not changed) |
| lastmod basis | Pass: every date equals the last git commit date of its page file, except 4 pages dated 2026-12-03 whose rendered text differs from HEAD. Corrected in this pass: `/blog/best-outfit-planner-apps-2026` back to 2026-08-17 and `/ai-outfit-generator` back to 2026-09-09 (markup-only changes); `/blog/ai-outfit-recommendations` and `/blog/how-to-match-clothes-like-a-stylist` set to 2026-12-03 (visible link text changed), with their Article `dateModified` updated to match |
| Residual date mismatch | 3 posts have on-page `dateModified` 1 to 6 days older than the commit-based lastmod (style-new-clothes-before-you-buy-online, how-to-read-a-clothing-size-chart, how-to-choose-accessories-for-an-outfit). Left as is |
| `/free-ai-stylist-app` | No unintended regressions: rendered HTML from a HEAD build and the working tree differ only in "Choose a model" H3 to `<p>`. Same for `/ai-outfit-generator` |

### 6.6 Unresolved items

1. **Fix `linkly.link/3I3Bc` in Linkly before deploying** (strip the extra `https://` from the iOS and Android destinations). Until then every in-article download link is broken for mobile users, which is worse than the legacy link. If it cannot be fixed first, the one-line fallback is to point `BLOG_DOWNLOAD_URL` at the verified `2FWYm` (that is a decision for the owner; not made here). Note `2FWYm` sends Android users to a Play Store search page, not the direct listing.
2. Generator examples are empty by design; add genuine generations to `lib/generator-examples.ts` and bump `/ai-outfit-generator` lastmod when you do.
3. Apex `slidez.social` returns 307 instead of a permanent redirect (Vercel domain setting).
4. 18 posts with H2 to H4 jumps; 43 lint errors and 88 warnings (pre-existing).
5. Why the six URLs are not crawled is unknown (see section 2).

### 6.7 Post-deployment Search Console steps

Do these only after the `3I3Bc` redirect is fixed and the build is deployed. Property: `sc-domain:slidez.social`.

1. Open `https://www.slidez.social/sitemap.xml` and `https://www.slidez.social/blog/sitemap.xml` in a browser. Confirm both load and show varied `lastmod` dates (not today's date). Confirm `https://www.slidez.social/free-ai-stylist-app` has no `X-Robots-Tag`.
2. Search Console, Sitemaps: submit both sitemap URLs again. Confirm status "Success" and discovered counts of 23 and 49.
3. URL Inspection, one URL at a time: paste each URL, click "Test live URL", confirm "URL is available to Google", then "Request indexing". URLs: `/winter-outfit-ideas`, `/ai-virtual-try-on`, `/ai-stylist`, `/concert-outfit-ideas`, `/try-on-from-anywhere`, `/blog/best-outfit-planner-apps-2026`. Do not request indexing for any URL that redirects.
4. After 7 days and again after 14 days, re-run URL Inspection on those six plus the controls (`/ai-outfit-generator`, `/blog/best-outfit-planner-apps`). Record coverage state, last crawl date and Google-selected canonical. A status of "Discovered - currently not indexed" with no last crawl means Google has still not fetched the page.
5. At 28 days, Performance, Search results, filter by page: compare clicks and impressions for `/ai-outfit-generator`, `/blog/best-ai-stylist-apps`, `/blog/best-outfit-planner-apps` and the 2026 post against the previous 28 days. Treat the planner consolidation decision (section 4) as open until both planner URLs have data.
6. Settings, Crawl stats: check for host-status problems or 5xx spikes after deploy.
7. Outside Search Console: confirm in Linkly click reports that `3I3Bc` records iOS and Android clicks, since GA4 is unavailable and install attribution could not be measured.
