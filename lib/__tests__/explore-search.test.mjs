import assert from "node:assert/strict";
import {
  PAGE_SIZE,
  buildFilters,
  buildRequests,
  cleanQuery,
  exploreHref,
  imageSources,
  parseExploreParams,
  hitToLook,
  mergePages,
  planQuery,
  exploreDailySeed,
  exploreFeedRotationSeed,
  applySeededShuffle,
} from "../explore-search.ts";

console.log("Starting /explore search tests...\n");

const ALWAYS = "active:true AND eligible:true";

/* ── query understanding ───────────────────────────────────── */
{
  const p = planQuery("men's fall jackets");
  assert.equal(p.audience, "men");
  assert.deepEqual(p.seasons, ["fall"]);
  assert.equal(p.text, "jackets");

  assert.equal(planQuery("women jackets").audience, "women", '"men" must not match inside "women"');
  assert.equal(planQuery("women and men").audience, null, "both audiences named means no audience filter");

  const date = planQuery("date night outfit ideas");
  assert.deepEqual(date.occasions, ["date_night"]);
  assert.equal(date.text, "", "generic words are dropped");

  assert.deepEqual(planQuery("work").occasions, ["office"]);
  assert.deepEqual(planQuery("formal").occasions, ["formal"]);
  assert.deepEqual(planQuery("boho dress").aesthetics, ["bohemian"]);
  assert.equal(planQuery("boho dress").text, "dress");
  assert.deepEqual(planQuery("autumn layers").seasons, ["fall"]);
  assert.equal(planQuery("leather jacket").text, "leather jacket");
}

/* ── cleaning ──────────────────────────────────────────────── */
{
  assert.equal(cleanQuery("  a \n\t b\u0000c  "), "a b c");
  assert.equal(cleanQuery("x".repeat(500)).length, 100);
  assert.equal(cleanQuery(undefined), "");
  assert.equal(cleanQuery(["a"]), "");
}

/* ── filters ───────────────────────────────────────────────── */
{
  assert.equal(buildFilters({ occasions: [], aesthetics: [], seasons: [], audiences: [] }), ALWAYS);
  assert.equal(
    buildFilters({ occasions: ["office"], aesthetics: ["classic"], seasons: ["fall", "winter"], audiences: ["womenswear", "unisex"] }),
    `${ALWAYS} AND tags.occasions:office AND tags.aesthetics:classic AND (season:fall OR season:winter) AND (outfitAudience:womenswear OR outfitAudience:unisex)`
  );
  // anything that is not a plain facet value is dropped, never passed through to Algolia
  const hostile = buildFilters({ occasions: ["office OR active:false"], aesthetics: ['x" OR eligible:false'], seasons: [], audiences: [] });
  assert.equal(hostile, ALWAYS);
}

/* ── requests ──────────────────────────────────────────────── */
{
  const base = { q: "", occasion: "For You", audience: "all", page: 0 };

  // browsing everything: one women's and one men's query, to interleave
  const all = buildRequests(base);
  assert.equal(all.length, 2);
  assert.equal(all[0].hitsPerPage + all[1].hitsPerPage, PAGE_SIZE);
  assert.match(all[0].filters, /\(outfitAudience:womenswear OR outfitAudience:unisex\)/);
  assert.match(all[1].filters, /outfitAudience:menswear/);
  assert.doesNotMatch(all[1].filters, /unisex/, "unisex is only fetched once");

  // an audience filter includes unisex, as the mobile app does
  const women = buildRequests({ ...base, audience: "women" });
  assert.equal(women.length, 1);
  assert.match(women[0].filters, /\(outfitAudience:womenswear OR outfitAudience:unisex\)/);
  const men = buildRequests({ ...base, audience: "men" });
  assert.match(men[0].filters, /\(outfitAudience:menswear OR outfitAudience:unisex\)/);

  // occasion tabs use the same facet values as the mobile Explore tabs
  const tabs = { Work: "office", "Date Night": "date_night", Weekend: "smart_casual", Travel: "vacation", Events: "formal", Casual: "casual", "Going Out": "going_out" };
  for (const [tab, facet] of Object.entries(tabs)) {
    for (const r of buildRequests({ ...base, occasion: tab })) assert.match(r.filters, new RegExp(`tags\\.occasions:${facet}(?!\\w)`));
  }

  // text search is one relevance-ranked query
  const search = buildRequests({ ...base, q: "leather jacket" });
  assert.equal(search.length, 1);
  assert.equal(search[0].query, "leather jacket");

  // audience words in the text act as the filter when the toggle is on All; the toggle wins otherwise
  assert.match(buildRequests({ ...base, q: "men jackets" })[0].filters, /outfitAudience:menswear/);
  assert.match(buildRequests({ ...base, q: "men jackets", audience: "women" })[0].filters, /outfitAudience:womenswear/);

  // every request carries active + eligible, never readyToStyle, and user text never reaches the filters
  const inputs = [base, { ...base, q: 'jacket" OR eligible:false' }, { ...base, audience: "men", occasion: "Work" }, { ...base, q: "wedding guest summer" }];
  for (const input of inputs) {
    for (const r of buildRequests(input)) {
      assert.ok(r.filters.startsWith(ALWAYS), r.filters);
      assert.doesNotMatch(r.filters, /readyToStyle/);
      assert.doesNotMatch(r.filters, /eligible:false/);
    }
  }

  // paging passes straight through, per query
  assert.deepEqual(buildRequests({ ...base, page: 3 }).map((r) => r.page), [3, 3]);
}

/* ── records -> looks ──────────────────────────────────────── */
{
  const full = {
    objectID: "pin:83387030597362989",
    imageUrl: "https://i.pinimg.com/736x/f7/75/e0/f775e0033ae7721c52d142f9e3b3f1d4.jpg",
    outfitPairTitle: "Boxy Jacket & Plaid Mini Skirt",
    outfitFormula: ["Boxy Jacket", "Brown Polo", "Plaid Mini Skirt", "Lace Up Boots", "Slouchy Bag"],
    stylingSummary: "Style me in an oversized boxy brown jacket over a brown polo and a plaid mini skirt.",
    outfitAudience: "womenswear",
    gender: "female",
    season: "fall",
    tags: { occasions: ["casual", "smart_casual", "going_out"], aesthetics: ["classic", "preppy"] },
  };
  const look = hitToLook(full);
  assert.equal(look.id, "pin:83387030597362989");
  assert.equal(look.caption, "Boxy Jacket & Plaid Mini Skirt");
  assert.equal(look.audience, "women");
  assert.equal(look.unisex, false);
  assert.deepEqual(look.occasions, ["Casual", "Smart casual", "Going out"]);
  assert.deepEqual(look.styles, ["Classic", "Preppy", "Fall"]);
  assert.equal(look.garments.length, 5);
  assert.equal(look.sized, false, "live records carry no image size yet");
  assert.ok(look.w > 0 && look.h > look.w, "placeholder is a portrait");
  assert.equal(look.stylingPrompt, full.stylingSummary);
  assert.equal(look.alt, "Brown boxy jacket over a brown polo, with plaid mini skirt and lace-up boots.");

  // missing fields never break a card
  assert.equal(hitToLook({ ...full, outfitPairTitle: undefined }).caption, "Boxy Jacket & Brown Polo");
  assert.equal(hitToLook({ objectID: "pin:1", imageUrl: "https://i.pinimg.com/a.jpg" }).caption, "Outfit inspiration");
  assert.equal(hitToLook({ objectID: "pin:1", imageUrl: "https://i.pinimg.com/a.jpg" }).garments, undefined);
  assert.deepEqual(hitToLook({ objectID: "pin:1", imageUrl: "https://i.pinimg.com/a.jpg", tags: "nonsense" }).occasions, []);

  // unusable records are skipped, not rendered broken
  assert.equal(hitToLook({ ...full, imageUrl: undefined }), null);
  assert.equal(hitToLook({ ...full, imageUrl: "http://i.pinimg.com/a.jpg" }), null, "https only");
  assert.equal(hitToLook({ ...full, imageUrl: "javascript:alert(1)" }), null);
  assert.equal(hitToLook({ ...full, objectID: "" }), null);

  // unisex looks keep their flag; their avatar default comes from `gender`
  const u = hitToLook({ ...full, outfitAudience: "unisex", gender: "male" });
  assert.equal(u.unisex, true);
  assert.equal(u.audience, "men");

  // real dimensions win when the record has them
  const sized = hitToLook({ ...full, imageWidth: 600, imageHeight: 900 });
  assert.deepEqual([sized.w, sized.h, sized.sized], [600, 900, true]);

  // a long summary is cut at a sentence, or not used as the prompt
  const long = `${"Style me in a long coat. ".repeat(20)}`;
  assert.ok(hitToLook({ ...full, stylingSummary: long }).stylingPrompt.length <= 300);
  assert.equal(hitToLook({ ...full, stylingSummary: "x".repeat(400) }).stylingPrompt, undefined);
}

/* ── merging ───────────────────────────────────────────────── */
{
  const hit = (id) => ({ objectID: id, imageUrl: `https://i.pinimg.com/${id}.jpg` });
  const page = (ids, extra = {}) => ({ hits: ids.map(hit), nbHits: 100, nbPages: 7, page: 0, hitsPerPage: 15, ...extra });

  const merged = mergePages([page(["w1", "w2", "w3"]), page(["m1", "m2"])]);
  assert.deepEqual(merged.looks.map((l) => l.id), ["w1", "m1", "w2", "m2", "w3"], "audiences alternate");
  assert.equal(merged.total, 200);

  assert.deepEqual(mergePages([page(["a", "b"]), page(["b", "c"])]).looks.map((l) => l.id), ["a", "b", "c"], "repeats are dropped");
  assert.equal(mergePages([{ ...page(["a"]), hits: [{ objectID: "bad" }, hit("a")] }]).looks.length, 1, "unusable records are skipped");

  // Algolia returns nothing past 1000 hits per query, so the last reachable page ends the list
  assert.equal(mergePages([page(["a"], { page: 0, nbPages: 7 })]).hasMore, true);
  assert.equal(mergePages([page(["a"], { page: 6, nbPages: 7 })]).hasMore, false, "last page");
  assert.equal(mergePages([page(["a"], { page: 65, nbPages: 111 })]).hasMore, true, "page 66 is still inside the cap");
  assert.equal(mergePages([page(["a"], { page: 66, nbPages: 111 })]).hasMore, false, "cap reached");
  assert.equal(mergePages([page(["a"], { page: 0, nbPages: 1 }), page(["b"], { page: 0, nbPages: 5 })]).hasMore, true, "either list can continue");
  assert.deepEqual(mergePages([page([], { nbHits: 0, nbPages: 0 })]), { looks: [], total: 0, hasMore: false });
}

/* ── alt text ──────────────────────────────────────────────── */
{
  const base = { objectID: "pin:1", imageUrl: "https://i.pinimg.com/a.jpg" };
  const alt = (extra) => hitToLook({ ...base, ...extra }).alt;

  // the saved imageAlt wins, and is the same string the grid and the sheet both read (look.alt)
  const saved = "Brown leather jacket over a black turtleneck, with charcoal straight-leg jeans and black boots.";
  assert.equal(alt({ imageAlt: saved, outfitFormula: ["Jacket"], outfitPairTitle: "Jacket & Jeans" }), saved);
  assert.equal(alt({ imageAlt: "  Grey wool coat over a white shirt  " }), "Grey wool coat over a white shirt.", "trimmed, ends with a period");
  assert.equal(alt({ imageAlt: "   ", outfitFormula: ["Wide Leg Jeans"] }), "Wide-leg jeans.", "blank saved alt falls back");
  assert.equal(alt({ imageAlt: "x".repeat(400), outfitFormula: ["Wide Leg Jeans"] }), "Wide-leg jeans.", "runaway saved alt falls back");

  // built from saved garments: layering, plurals, articles, colors from label or summary
  assert.equal(
    alt({
      outfitFormula: ["Bomber Jacket", "White Tee", "Wide Leg Jeans", "Chunky Sole Loafers", "Black Belt"],
      stylingSummary: "Style me in a white crew neck t-shirt under a burgundy leather-look bomber jacket, and black wide-leg dark wash denim jeans. Finish with black chunky sole loafers.",
    }),
    "Burgundy bomber jacket over a white tee, with wide-leg jeans and black chunky sole loafers.",
    "a color is taken only when it sits right in front of the garment; accessories are left out"
  );
  assert.equal(alt({ outfitFormula: ["Slip Dress", "Ankle Boots"] }), "Slip dress, with ankle boots.");
  assert.equal(alt({ outfitFormula: ["Cargo Shorts Shorts"] }), "Cargo shorts.", "repeated words collapse");

  // a color is never guessed when the summary is ambiguous or names another piece
  assert.equal(
    alt({ outfitFormula: ["Fitted Tee", "Relaxed Tee", "Slim Jeans"], stylingSummary: "A black tee under a white tee and blue jeans." }),
    "Fitted tee and relaxed tee, with blue slim jeans.",
    "two tees: no color attribution for them, while the single pair of jeans still gets its color"
  );
  assert.equal(
    alt({ outfitFormula: ["Relaxed Shirt", "Slim Jeans"], stylingSummary: "A relaxed shirt, with black belt and blue slim jeans." }),
    "Relaxed shirt, with blue slim jeans."
  );

  // incomplete records
  assert.equal(alt({ outfitFormula: ["Silver Watch", "Black Sunglasses"], title: "Utilitarian Grunge, Grunge Style On Men, 2010 Streetwear Men" }), "Silver watch and black sunglasses.", "accessories only; the keyword title is never used");
  assert.equal(alt({ outfitPairTitle: "Tee & Tapered Sweatpants" }), "Tee and tapered sweatpants.", "pair title when there are no garments");
  assert.equal(alt({}), "Outfit photo.");
  assert.equal(alt({ title: "Pinterest keyword soup" }), "Outfit photo.");
  assert.ok(alt({ outfitFormula: Array(40).fill(0).map((_, i) => `Tee ${i} Shirt`) }).length <= 200);
}

/* ── page URLs and image sources ───────────────────────────── */
{
  assert.deepEqual(parseExploreParams({}), { q: "", occasion: "For You", audience: "all", page: 0, look: "" });
  assert.deepEqual(
    parseExploreParams({ q: " trench  coat ", o: "Date Night", a: "men", page: "2", look: "pin:1" }),
    { q: "trench coat", occasion: "Date Night", audience: "men", page: 2, look: "pin:1" }
  );
  const junk = parseExploreParams({ o: "constructor", a: "everyone", page: "-1", look: "x".repeat(300) });
  assert.equal(junk.occasion, "For You", "prototype keys are not occasions");
  assert.equal(junk.audience, "all");
  assert.equal(junk.page, 0);
  assert.equal(junk.look, "", "oversized ids are ignored");
  assert.equal(parseExploreParams({ page: "9999" }).page, 0, "four-digit pages are rejected");
  assert.equal(parseExploreParams({ page: "500" }).page, 70, "deep pages are clamped to the last real one");
  assert.equal(parseExploreParams({ o: ["Work", "Travel"] }).occasion, "Work", "repeated params use the first");

  assert.equal(exploreHref({}), "/explore");
  assert.equal(exploreHref({ page: 1 }), "/explore?page=1");
  assert.equal(exploreHref({ occasion: "Date Night", audience: "women", page: 2 }), "/explore?o=Date+Night&a=women&page=2");
  assert.equal(exploreHref({ occasion: "For You", audience: "all", page: 0 }), "/explore", "defaults are left out");
  assert.equal(exploreHref({ look: "pin:1" }), "/explore?look=pin%3A1");

  const u = "https://i.pinimg.com/736x/f7/75/e0/f775e0033ae7721c52d142f9e3b3f1d4.jpg";
  assert.equal(
    imageSources(u).srcSet,
    "https://i.pinimg.com/236x/f7/75/e0/f775e0033ae7721c52d142f9e3b3f1d4.jpg 236w, https://i.pinimg.com/474x/f7/75/e0/f775e0033ae7721c52d142f9e3b3f1d4.jpg 474w, https://i.pinimg.com/736x/f7/75/e0/f775e0033ae7721c52d142f9e3b3f1d4.jpg 736w"
  );
  assert.deepEqual(imageSources("https://i.pinimg.com/originals/aa/bb/x.jpg"), {}, "only sized paths have variants");
  assert.deepEqual(imageSources("https://example.com/736x/a.jpg"), {}, "other hosts are left alone");
}

/* ── seeded shuffle & daily rotation ───────────────────────── */
{
  assert.equal(exploreDailySeed(new Date("2026-12-28T23:00:00Z")), 20261228);
  assert.equal(exploreDailySeed(new Date("2026-12-29T00:00:00Z")), 20261229);

  const items = Array.from({ length: 20 }, (_, i) => `look-${i}`);
  const s0 = exploreFeedRotationSeed({ daySeed: 20261228, refreshNonce: 0, occasion: "For You", audience: "all", page: 0 });
  const s1 = exploreFeedRotationSeed({ daySeed: 20261228, refreshNonce: 1, occasion: "For You", audience: "all", page: 0 });
  const sDay2 = exploreFeedRotationSeed({ daySeed: 20261229, refreshNonce: 0, occasion: "For You", audience: "all", page: 0 });
  const sPage1 = exploreFeedRotationSeed({ daySeed: 20261228, refreshNonce: 0, occasion: "For You", audience: "all", page: 1 });

  assert.notEqual(s0, s1, "refreshNonce changes the seed");
  assert.notEqual(s0, sDay2, "daySeed changes the seed");
  assert.notEqual(s0, sPage1, "page changes the seed");

  const a = applySeededShuffle(items, s0);
  const b = applySeededShuffle(items, s0);
  const c = applySeededShuffle(items, s1);

  assert.deepEqual(a, b, "same seed produces deterministic order");
  assert.notDeepEqual(a, items, "shuffle reorders items");
  assert.notDeepEqual(a, c, "different refreshNonce produces different order");
  assert.deepEqual([...a].sort(), [...items].sort(), "shuffle preserves all items with no duplicates or drops");
  assert.deepEqual(applySeededShuffle(["only-one"], s0), ["only-one"]);
  assert.deepEqual(applySeededShuffle([], s0), []);
}

console.log("All /explore search tests passed.");
