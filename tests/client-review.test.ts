import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import seed from "../src/data/site.json";
import { validateContent } from "../src/lib/cms/schema";
import { applyClientReview, applyClientReview2, applyClientReview3, fixFigures, REJECTED_PHOTO } from "../src/lib/cms/client-review";

type HistoricalContent = Omit<typeof seed, "reviewRevision" | "site"> & {
  reviewRevision?: number;
  site: Omit<typeof seed.site, "footerImage"> & {footerImage?: string};
};

const c = validateContent(seed);
const text = JSON.stringify([c.originalPages, c.pages, c.blogs, c.ui, c.home]);

test("the site uses one set of figures: 73+ cities, 52,000+ projects, 30 million sq ft, 38+ tests, 4,200+ outlets", () => {
  for (const old of ["38,729", "72+ cities", "74+ cities", "4500+", "4,500+", "52,200+", "36 million", "36M", "31+", "180 tests", "3 crore"])
    assert.ok(!text.toLowerCase().includes(old.toLowerCase()), old);
  assert.deepEqual(c.home.stats.map(s => s.value), ["12", "73+", "30 Million+"]);
  assert.match(c.ui.dealerFacts, /73\+::Cities \| 52,000\+::Projects done \| 4,200\+::Retail outlets/);
});

test("stored content from before the review is updated once, and owner edits are kept", () => {
  const old = structuredClone(seed) as HistoricalContent;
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

test("second review: soffit length, real project in the home story, magazine card and the two newest issues", () => {
  const soffitText = JSON.stringify([c.originalPages, c.products, c.pages, c.seoPages]);
  assert.ok(!/Panel Length 960 MM|and 960 mm|2,900 mm and 960 mm/i.test(soffitText));
  assert.match(soffitText, /Panel Length 3960 MM/);
  assert.match(c.home.scrollImage, /\/client\/home\/sense-of-place\.webp$/);
  assert.match(c.resources.find(r => r.slug === "growth-magazine")!.image, /growth-magazine-mockup\.webp$/);
  const magazine = c.originalPages.find(p => p.route === "resources/growth-magazine")!;
  const covers = magazine.blocks.filter(b => magazine.media.some(m => m.at === b.id)).map(b => [b.text, b.href]);
  assert.deepEqual(covers.slice(0, 2).map(([t]) => t), ["The Growth Magazine September 2026", "The Growth Magazine Oct-Dec 2025"]);
  assert.ok(covers.slice(0, 2).every(([, href]) => /^https:\/\/drive\.google\.com\/file\/d\//.test(href)));
  assert.equal(covers.length, 4);
  for (const m of magazine.media) for (const i of m.images) assert.ok(fs.existsSync(`public${i.image}`), i.image);
});

test("second review runs once on stored content and keeps owner edits", () => {
  const old = structuredClone(seed) as HistoricalContent;
  old.reviewRevision = 1;
  old.home.scrollImage = "/stock/scroll-panel-facade.webp";
  const page = old.originalPages.find((p) => p.route === "resources/growth-magazine")!;
  page.blocks = page.blocks.filter((b) => !String(b.id).startsWith("review-magazine"));
  page.media = page.media.filter((m) => !String(m.at).startsWith("review-magazine"));
  const mag = old.resources.find((r) => r.slug === "growth-magazine")!;
  mag.image = "/assets/images/my-own-cover.webp";
  const result = validateContent(old);
  assert.equal(result.reviewRevision, 3);
  assert.match(result.home.scrollImage, /sense-of-place/);
  assert.equal(result.resources.find(r => r.slug === "growth-magazine")!.image, "/assets/images/my-own-cover.webp");
  const after = result.originalPages.find(p => p.route === "resources/growth-magazine")!;
  assert.equal(after.blocks.filter(b => b.id.startsWith("review-magazine")).length, 2);
  // Running it again adds nothing.
  assert.deepEqual(applyClientReview2(structuredClone(result) as never), structuredClone(result));
});

test("the rejected stock photo is gone, and stored content gets the swap once without losing owner edits", () => {
  assert.ok(!JSON.stringify(seed).includes(REJECTED_PHOTO));
  const old = structuredClone(seed) as HistoricalContent;
  old.reviewRevision = 2;
  old.home.image = REJECTED_PHOTO;
  const page = (slug: string) => old.pages.find((p) => p.slug === slug)!;
  page("product-finder").image = REJECTED_PHOTO;
  page("products").image = "/assets/images/my-own-photo.webp";
  const result = validateContent(old);
  assert.equal(result.reviewRevision, 3);
  assert.ok(!JSON.stringify(result).includes(REJECTED_PHOTO));
  assert.equal(result.pages.find(p => p.slug === "products")!.image, "/assets/images/my-own-photo.webp");
  const swapped = [result.home, ...result.pages.filter(p => ["collections", "resources", "product-finder"].includes(p.slug)), result.resources.find(r => r.slug.startsWith("how-to-choose"))!];
  assert.equal(new Set(swapped.map(s => s.image)).size, swapped.length); // a different photo in each place
  for (const s of swapped) assert.ok(fs.existsSync(`public${s.image}`), s.image);
  assert.deepEqual(applyClientReview3(structuredClone(result) as never), structuredClone(result));
});

test("the footer gets its Products links once, and an owner's own Products group is left alone", () => {
  const products = (c: { site: { footerLinks: { group: string; href: string }[] } }) => c.site.footerLinks.filter(link => link.group === "Products");
  assert.equal(products(seed as never).length, 5);
  assert.ok(fs.existsSync(`public${seed.site.footerImage}`));
  const old = structuredClone(seed) as HistoricalContent;
  old.reviewRevision = 2;
  delete old.site.footerImage;
  old.site.footerLinks = old.site.footerLinks.filter((link) => link.group !== "Products");
  const result = validateContent(old);
  assert.deepEqual(result.site.footerLinks, seed.site.footerLinks);
  assert.equal(result.site.footerImage, seed.site.footerImage);
  old.site.footerLinks.push({ label: "Lamio", href: "/lamio-series", group: "Products" });
  assert.deepEqual(products(validateContent(old)).map(link => link.href), ["/lamio-series"]);
});
