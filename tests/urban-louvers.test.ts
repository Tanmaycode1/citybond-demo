import { test } from "node:test";
import assert from "node:assert/strict";
import seed from "../src/data/site.json";
import { validateContent } from "../src/lib/cms/schema";
import { canonicalPath, movedTarget, resolveRoute, sitemapPaths } from "../src/lib/routes";
import { navigationWithProducts } from "../src/lib/product-navigation";
import { importOriginalCopy } from "../src/lib/cms/original-copy";
import { cleanArticleHtml } from "../src/lib/cms/rich-text";

const c = validateContent(seed);

/** Stored portal content from before the rename. */
function oldStoredContent() {
  const old = structuredClone(seed) as unknown as Record<string, unknown> & typeof seed;
  delete (old as Record<string, unknown>).productRevision;
  const product = old.products.find(p => p.slug === "urban-louvers-series")!;
  Object.assign(product, { slug: "3d-panels-series", name: "3D panels", category: "3D panels", imageAlt: "3D ACP Panels Series",
    description: "Elevate modern spaces with CityBond's 3D ACP Panel Series- featuring embossed textures and sculpted designs that add depth, style, and bold visual appeal to every façade." });
  const page = old.originalPages.find(p => p.route === "products/urban-louvers-series")!;
  Object.assign(page, { route: "products/3d-panels-series", title: "3D ACP Panels Series", metaTitle: "3D Textured ACP Panels for Modern Facades | CityBond 3D Series" });
  page.blocks = page.blocks.map(b => b.text === "Urban Louvers Series" ? { ...b, text: "3D ACP Panels Series" } : { ...b, text: (b.text || "").replaceAll("Urban Louvers Series", "3D Series") });
  const seo = old.seoPages.find(p => p.path === "/urban-louvers-series")!;
  Object.assign(seo, { path: "/3d-panels-series", canonical: "/3d-panels-series", title: "3D Textured ACP Panels for Modern Facades | CityBond 3D Series" });
  const child = old.site.nav[0].children.find(link => link.href === "/urban-louvers-series")!;
  Object.assign(child, { href: "/3d-panels-series", label: "3D panels" });
  old.projects[0].products = [...old.projects[0].products, "3d-panels-series"];
  old.blogs[2].contentHtml = old.blogs[2].contentHtml.replaceAll('href="/urban-louvers-series"', 'href="/3d-panels-series"');
  return old;
}

test("the 3D panels series is now Urban Louvers at /urban-louvers-series", () => {
  const product = c.products.find(p => p.slug === "urban-louvers-series")!;
  assert.equal(product.name, "Urban Louvers");
  assert.equal(product.category, "Urban Louvers");
  assert.ok(!c.products.some(p => p.slug === "3d-panels-series"));
  assert.equal(canonicalPath("products/urban-louvers-series"), "/urban-louvers-series");
  assert.equal(resolveRoute("urban-louvers-series", c), "products/urban-louvers-series");
  assert.equal(c.originalPages.find(p => p.route === "products/urban-louvers-series")?.title, "Urban Louvers Series");
  assert.equal(c.seoPages.find(p => p.path === "/urban-louvers-series")?.canonical, "/urban-louvers-series");
  assert.ok(sitemapPaths(c).includes("/urban-louvers-series"));
  assert.ok(!sitemapPaths(c).includes("/3d-panels-series"));
  const menu = navigationWithProducts(c)[0].children;
  assert.deepEqual(menu.filter(link => link.href !== "/tarash-3d-panels" && /urban|3d/i.test(link.href + link.label)).map(link => [link.label, link.href]), [["Urban Louvers", "/urban-louvers-series"]]);
});

test("the old addresses redirect permanently to the new one", () => {
  assert.equal(movedTarget("3d-panels-series", c), "/urban-louvers-series");
  assert.equal(movedTarget("/3d-panels-series/", c), "/urban-louvers-series");
  assert.equal(movedTarget("products/3d-panels-series", c), "/urban-louvers-series");
  assert.equal(movedTarget("urban-louvers-series", c), null);
  assert.equal(movedTarget("lamio-series", c), null);
  // Captured source addresses still find their page (used by the original-copy import).
  assert.equal(resolveRoute("3d-panels-series", c), "products/urban-louvers-series");
  // Article links to the old address are rewritten; their wording is not.
  assert.equal(cleanArticleHtml('<a href="https://citybond.in/3d-panels-series">3D ACP panels</a>'), '<a href="/urban-louvers-series">3D ACP panels</a>');
});

test("stored portal content is renamed once, keeping owner wording", () => {
  const old = oldStoredContent();
  const migrated = validateContent(old);
  const product = migrated.products.find(p => p.slug === "urban-louvers-series")!;
  assert.equal(product.name, "Urban Louvers");
  assert.equal(product.imageAlt, "Urban Louvers Series");
  assert.ok(!migrated.products.some(p => p.slug === "3d-panels-series"));
  const page = migrated.originalPages.find(p => p.route === "products/urban-louvers-series")!;
  assert.equal(page.title, "Urban Louvers Series");
  assert.ok(!page.blocks.some(b => /3D Series|3D ACP Panels Series/.test(b.text)));
  assert.equal(migrated.seoPages.find(p => p.path === "/urban-louvers-series")?.title, "Urban Louvers Series ACP Sheets for Modern Facades | CityBond");
  assert.ok(!migrated.seoPages.some(p => p.path === "/3d-panels-series"));
  assert.ok(migrated.site.nav[0].children.some(link => link.href === "/urban-louvers-series" && link.label === "Urban Louvers"));
  assert.ok(migrated.projects[0].products.includes("urban-louvers-series"));
  assert.ok(!migrated.blogs[2].contentHtml.includes('href="/3d-panels-series"'));
  assert.ok(migrated.blogs[3].contentHtml.includes("3D ACP panels"), "generic article prose is unchanged");

  // An owner's own name survives the migration, and later edits survive later reads.
  const edited = oldStoredContent();
  edited.products.find(p => p.slug === "3d-panels-series")!.name = "Owner louvre name";
  assert.equal(validateContent(edited).products.find(p => p.slug === "urban-louvers-series")?.name, "Owner louvre name");
  migrated.originalPages.find(p => p.route === "products/urban-louvers-series")!.title = "Owner 3D Series title";
  assert.equal(validateContent(migrated).originalPages.find(p => p.route === "products/urban-louvers-series")?.title, "Owner 3D Series title");
});

test("restoring captured page text keeps the Urban Louvers name", () => {
  const { content } = importOriginalCopy(c);
  const page = content.originalPages.find(p => p.route === "products/urban-louvers-series")!;
  assert.equal(page.title, "Urban Louvers Series");
  assert.ok(!content.originalPages.some(p => p.route === "products/3d-panels-series"));
  assert.ok(!page.blocks.some(b => /3D Series|3D ACP Panels Series/.test(b.text)));
});
