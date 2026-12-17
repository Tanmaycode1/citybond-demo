import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import seed from "../src/data/site.json";
import { validateContent } from "../src/lib/cms/schema";
import { applyClientReview, fixFigures } from "../src/lib/cms/client-review";

const c = validateContent(seed);
const text = JSON.stringify([c.originalPages, c.pages, c.blogs, c.ui, c.home]);

test("the site uses one set of figures: 73+ cities, 52,000+ projects, 30 million sq ft, 38+ tests, 4,200+ outlets", () => {
  for (const old of ["38,729", "72+ cities", "74+ cities", "4500+", "4,500+", "52,200+", "36 million", "36M", "31+", "180 tests", "3 crore"])
    assert.ok(!text.toLowerCase().includes(old.toLowerCase()), old);
  assert.deepEqual(c.home.stats.map(s => s.value), ["12", "73+", "30 Million+"]);
  assert.match(c.ui.dealerFacts, /73\+::Cities \| 52,000\+::Projects done \| 4,200\+::Retail outlets/);
});

test("stored content from before the review is updated once, and owner edits are kept", () => {
  const old = structuredClone(seed) as Record<string, any>;
  delete old.reviewRevision;
  old.ui.aboutStat2Value = "37+";
  old.ui.aboutStat1Value = "My own figure";
  old.home.stats[1].value = "72+";
  old.brands[1] = { name: "Partner brand 2", image: "/assets/images/homepage/partner/partner-logo-2.jpg", imageAlt: "" };
  const result = validateContent(old);
  assert.equal(result.ui.aboutStat2Value, "73+");
  assert.equal(result.ui.aboutStat1Value, "My own figure");
  assert.equal(result.home.stats[1].value, "73+");
  assert.equal(result.brands[1].name, "ITC");
  assert.equal(result.brands.filter(b => b.name === "HPCL").length, 1);
  // Running it again changes nothing.
  assert.deepEqual(applyClientReview(structuredClone(result) as never), structuredClone(result));
});

test("client images exist and the new shades show their real swatches", () => {
  for (const path of text.match(/\/assets\/images\/client\/[a-z0-9/._-]+/g) || [])
    assert.ok(fs.existsSync(`public${path}`), path);
  const solid = c.products.find(p => p.slug === "solid-series")!;
  assert.equal(solid.finishes.find(f => f.name === "Purple")!.hex, "#531853");
  assert.match(solid.finishes.find(f => f.name === "King Red")!.image, /ct-88-king-red\.webp$/);
  assert.equal(fixFigures("Delivered more than 38,729 Projects in last 8+ years"), "Delivered more than 52,000 Projects");
});
