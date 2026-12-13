import assert from "node:assert/strict";
import { COLLECTION_LINKS, OUTFIT_INSPIRATION_SLUGS, matchCollection } from "../collections.ts";

assert.equal(matchCollection("brown leather jacket with black jeans")?.path, "/outfit-inspiration/brown-leather-jacket-outfits-men");
assert.equal(matchCollection("Brown-Leather Jacket!")?.label, "Brown Leather Jacket Outfits for Men", "case and punctuation do not matter");
assert.equal(matchCollection("leather jacket"), null, "too broad to be reliable");
assert.equal(matchCollection("brown leather jackets"), null, "whole words only");
assert.equal(matchCollection("brown leather jacket", "women"), null, "a men's page is not offered on the women's filter");
assert.equal(matchCollection("brown leather jacket", "men")?.path.endsWith("men"), true);
assert.equal(matchCollection("winter date night outfits")?.path, "/date-night-outfit-ideas");
assert.equal(matchCollection("date-night", "women")?.path, "/date-night-outfit-ideas", "unrestricted collections show for any audience");
assert.equal(matchCollection("update nightly"), null, "no partial-word matches");
assert.equal(matchCollection("   "), null);
assert.equal(matchCollection("dress"), null);
for (const c of COLLECTION_LINKS) assert.ok(c.path.startsWith("/") && c.aliases.length > 0, c.path);
for (const s of OUTFIT_INSPIRATION_SLUGS) assert.ok(COLLECTION_LINKS.some((c) => c.path === `/outfit-inspiration/${s}`), `${s} is linkable`);
console.log("All collection tests passed.");
