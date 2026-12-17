import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import seed from "../src/data/site.json";
import { validateContent, type SiteContent } from "../src/lib/cms/schema";
import { applyCatalogueUpdate, NEW_SHADES, SHADE_SPELLINGS } from "../src/lib/cms/catalogue-update";
import { canonicalPath, resolveRoute, sitemapPaths } from "../src/lib/routes";
import { navigationWithProducts } from "../src/lib/product-navigation";
import { importOriginalCopy } from "../src/lib/cms/original-copy";
import { fastMaterials } from "../src/lib/visualizer/fast-types";
import { Website } from "../src/components/site/Website";

const c = validateContent(seed);
const NEW = ["acp-louvers", "tarash-3d-panels"];

/** Stored portal content from before the December 2026 catalogues (product revision 1). */
function storedBeforeCatalogues() {
  const old = structuredClone(seed) as unknown as SiteContent & Record<string, unknown>;
  old.productRevision = 1 as never;
  old.products = old.products.filter(p => !NEW.includes(p.slug)).map(p => {
    const { related: _related, ...rest } = p as typeof p & { related?: string[] }; void _related;
    const finishes = p.finishes
      .filter(f => !NEW_SHADES.some(s => s.product === p.slug && f.name.endsWith(s.name)))
      .map(f => { const fix = SHADE_SPELLINGS.find(s => s.product === p.slug && f.name.endsWith(s.to)); return fix ? { ...f, name: f.name.replace(fix.to, fix.from) } : f; });
    return { ...rest, finishes };
  }) as never;
  old.originalPages = old.originalPages.map(page => ({ ...page, blocks: page.blocks
    .filter(b => !b.id.startsWith("catalogue-ct-"))
    .map(b => b.type !== "list" ? b : { ...b, items: b.items.map(item => { const fix = SHADE_SPELLINGS.find(s => page.route === `products/${s.product}` && item.endsWith(s.to)); return fix ? item.replace(fix.to, fix.from) : item; }) }) }));
  old.site.nav[0].children = old.site.nav[0].children.filter(link => !["/acp-louvers", "/tarash-3d-panels"].includes(link.href));
  old.seoPages = old.seoPages.filter(s => !["/acp-louvers", "/tarash-3d-panels"].includes(s.path));
  return old;
}

function render(content: SiteContent, route: string) {
  return renderToStaticMarkup(createElement(Website, { route, content: { ...content, originalPages: content.originalPages.filter(p => p.route === route) } }));
}

test("ACP Louvers and Tarash 3D Panels are live products at their own addresses", () => {
  for (const slug of NEW) {
    const product = c.products.find(p => p.slug === slug)!;
    assert.ok(product, slug);
    assert.equal(product.live, true);
    assert.equal(canonicalPath(`products/${slug}`), `/${slug}`);
    assert.equal(resolveRoute(slug, c), `products/${slug}`);
    assert.ok(sitemapPaths(c).includes(`/${slug}`));
    assert.equal(c.seoPages.find(s => s.path === `/${slug}`)?.canonical, `/${slug}`);
  }
  const acp = c.products.find(p => p.slug === "acp-louvers")!;
  assert.equal(acp.category, "Louvers");
  assert.deepEqual(acp.designs?.items.map(d => d.name), ["CBL 3200 Series", "CBL 5500 Series", "CBL Pyramid Series", "Fin Louvers"]);
  const tarash = c.products.find(p => p.slug === "tarash-3d-panels")!;
  assert.equal(tarash.name, "3D Panels – Tarash");
  assert.deepEqual(tarash.designs?.items.map(d => d.code), Array.from({ length: 11 }, (_, i) => `TCB-${String(i + 1).padStart(3, "0")}`));
  // Metacity is unchanged apart from its cross link.
  assert.deepEqual(c.products.find(p => p.slug === "metacity")?.related, ["acp-louvers"]);
  assert.deepEqual(c.products.find(p => p.slug === "urban-louvers-series")?.related, ["tarash-3d-panels"]);
});

test("the Products menu lists the new ranges beside their related ranges", () => {
  const ranges = navigationWithProducts(c)[0].children.filter(link => link.group === "Product ranges").map(link => link.label);
  assert.deepEqual(ranges, ["Urban Louvers", "3D Panels – Tarash", "Metacity louvers", "ACP Louvers", "Soffit panels"]);
});

test("the new ranges stay out of the fast visualizer", () => {
  const materials = fastMaterials(c.products);
  assert.ok(!materials.some(m => NEW.some(slug => m.id.startsWith(slug))));
});

test("catalogue pages render their sections, and existing pages keep their layout", () => {
  const acp = render(c, "products/acp-louvers");
  for (const text of ["Strength in style", "CBL Pyramid Series", "625 × 2440 mm", "Third Eye View", 'href="/visualizer"', 'href="/third-eye-view"', "Related ranges", "profile-drawing"]) assert.ok(acp.includes(text), text);
  const tarash = render(c, "products/tarash-3d-panels");
  for (const text of ["TCB-011", "Tilt", "Tray system", "Frame system", 'href="/urban-louvers-series"', "10 years", "Class B"]) assert.ok(tarash.includes(text), text);
  const solid = render(c, "products/solid-series");
  assert.ok(!solid.includes("catalogue-page") && !solid.includes("Related ranges"));
  assert.ok(solid.includes("Coffee Brown") && solid.includes("CT-92"));
});

test("new shades are added once and spellings follow the catalogues", () => {
  const solid = c.products.find(p => p.slug === "solid-series")!;
  const gloss = c.products.find(p => p.slug === "gloss-series")!;
  for (const name of ["Purple", "Emerald Green", "Special White", "King Red", "Dark Grey", "Dholpur Beige", "Matt Black", "Coffee Brown"])
    assert.equal(solid.finishes.filter(f => f.name === name).length, 1, name);
  assert.ok(gloss.finishes.some(f => f.name === "CT-129 Glossy Ivory White"));
  assert.ok(c.products.find(p => p.slug === "exclusive-series")!.finishes.some(f => f.name === "Murky Sky"));
  assert.ok(c.products.find(p => p.slug === "wooden-series")!.finishes.some(f => f.name === "Funder Teak"));
  const text = JSON.stringify([c.products.map(p => p.finishes.map(f => f.name)), c.originalPages.map(p => p.blocks.map(b => b.items))]);
  for (const old of ["Murkey", "Mistey", "Funder Treak", "Coffice"]) assert.ok(!text.includes(old), old);
  // Swatch image paths keep their original file names.
  assert.ok(JSON.stringify(c.products).includes("Coffice"), "image paths are not renamed");
});

test("stored portal content is updated once, keeping owner edits", () => {
  const old = storedBeforeCatalogues();
  const migrated = validateContent(old);
  assert.equal(migrated.productRevision, 2);
  for (const slug of NEW) assert.ok(migrated.products.some(p => p.slug === slug), slug);
  assert.equal(migrated.products.findIndex(p => p.slug === "acp-louvers"), migrated.products.findIndex(p => p.slug === "metacity") + 1);
  assert.deepEqual(migrated.site.nav[0].children.filter(l => l.group === "Product ranges").map(l => l.href), ["/urban-louvers-series", "/tarash-3d-panels", "/metacity/", "/acp-louvers", "/soffit-panels/"]);
  assert.ok(migrated.seoPages.some(s => s.path === "/acp-louvers"));
  assert.deepEqual(migrated.products.map(p => p.finishes.length), c.products.map(p => p.finishes.length));
  assert.deepEqual(migrated.products.find(p => p.slug === "solid-series")!.finishes.map(f => f.name), c.products.find(p => p.slug === "solid-series")!.finishes.map(f => f.name));
  assert.deepEqual(migrated.originalPages.find(p => p.route === "products/solid-series")!.blocks, c.originalPages.find(p => p.route === "products/solid-series")!.blocks);

  // Running again changes nothing.
  assert.deepEqual(applyCatalogueUpdate(structuredClone(migrated) as never), structuredClone(migrated) as never);
  assert.deepEqual(validateContent(migrated), migrated);

  // Owner edits are kept: a renamed shade, a hidden range, a deleted menu link and an owner's own spelling.
  const edited = storedBeforeCatalogues();
  const exclusive = edited.products.find(p => p.slug === "exclusive-series")!;
  exclusive.finishes.find(f => f.name === "Murkey Sky")!.name = "Owner Sky";
  edited.products.find(p => p.slug === "solid-series")!.finishes.push({ name: "CT-82 Owner Purple", image: "", hex: "#550055" });
  const after = validateContent(edited);
  assert.ok(after.products.find(p => p.slug === "exclusive-series")!.finishes.some(f => f.name === "Owner Sky"));
  assert.ok(!after.products.find(p => p.slug === "solid-series")!.finishes.some(f => f.name === "Purple"), "an owner's CT-82 is not duplicated");

  const later = structuredClone(migrated);
  later.products.find(p => p.slug === "acp-louvers")!.live = false;
  later.products.find(p => p.slug === "acp-louvers")!.name = "Owner louvers";
  later.site.nav[0].children = later.site.nav[0].children.filter(l => l.href !== "/tarash-3d-panels");
  const reread = validateContent(later);
  assert.equal(reread.products.find(p => p.slug === "acp-louvers")?.live, false);
  assert.equal(reread.products.find(p => p.slug === "acp-louvers")?.name, "Owner louvers");
  assert.ok(!reread.site.nav[0].children.some(l => l.href === "/tarash-3d-panels"));
});

test("re-importing the captured page text keeps the new shade lists and spellings", () => {
  const { content } = importOriginalCopy(c);
  const solid = content.originalPages.find(p => p.route === "products/solid-series")!;
  const items = solid.blocks.filter(b => b.type === "list").map(b => b.items[0]);
  assert.ok(items.includes("CT-82 Purple") && items.includes("CT-68 Coffee Brown"));
  assert.equal(items.filter(i => i === "CT-82 Purple").length, 1);
  assert.deepEqual(content.products.map(p => p.finishes.length), c.products.map(p => p.finishes.length));
});

test("catalogue page sections are validated", () => {
  const bad = structuredClone(seed) as unknown as SiteContent;
  bad.products.find(p => p.slug === "acp-louvers")!.designs!.items[0].drawing = "zigzag" as never;
  assert.throws(() => validateContent(bad));
  const badImage = structuredClone(seed) as unknown as SiteContent;
  badImage.products.find(p => p.slug === "tarash-3d-panels")!.gallery = { title: "x", text: "", items: [{ image: "javascript:alert(1)", imageAlt: "", label: "" }] };
  assert.throws(() => validateContent(badImage));
});
