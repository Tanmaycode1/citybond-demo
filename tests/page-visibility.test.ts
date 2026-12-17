import { test } from "node:test";
import assert from "node:assert/strict";
import seed from "../src/data/site.json";
import { validateContent, type SiteContent } from "../src/lib/cms/schema";
import { publicContent } from "../src/lib/cms/visibility";
import { resolveRoute, sitemapPaths, hiddenRoutes } from "../src/lib/routes";
import { navigationWithProducts } from "../src/lib/product-navigation";

const c = validateContent(seed);

/** An owner-created launch page and product, linked from the menu and footer, saved as hidden. */
function withLaunch(live: boolean): SiteContent {
  const next = structuredClone(c);
  next.pages.push({ ...structuredClone(next.pages.find(p => p.slug === "samples")!), slug: "new-launch", title: "New launch", live });
  next.products.push({ ...structuredClone(next.products[0]), slug: "launch-series", name: "Launch Series", source: "", live });
  next.site.footerLinks.push({ label: "New launch", href: "/new-launch", group: "Explore" });
  next.site.nav = next.site.nav.map((item, i) => i === 1 ? { ...item, children: [...item.children, { label: "New launch", href: "/new-launch", group: "" }] } : item);
  next.seoPages.push({ path: "/new-launch", title: "New launch", description: "", canonical: "/new-launch", robots: "" });
  return validateContent(next);
}

test("existing and older stored pages default to live", () => {
  assert.ok(c.pages.every(p => p.live) && c.products.every(p => p.live) && c.projects.every(p => p.live) && c.resources.every(p => p.live));
  assert.equal(hiddenRoutes(c).size, 0);
  assert.equal(publicContent(c), c);
  const old = structuredClone(seed) as { pages: Record<string, unknown>[] };
  delete old.pages[0].live;
  assert.equal(validateContent(old).pages[0].live, true);
});

test("a hidden page 404s and is left out of the sitemap, menus, footer, listings and search data", () => {
  const hidden = withLaunch(false);
  const site = publicContent(hidden);
  // The public renderer resolves routes against the public content, so these addresses show Page not found.
  assert.equal(resolveRoute("new-launch", site), null);
  assert.equal(resolveRoute("products/launch-series", site), null);
  assert.ok(!sitemapPaths(hidden).includes("/new-launch"));
  assert.ok(!sitemapPaths(hidden).includes("/products/launch-series"));
  assert.ok(!site.products.some(p => p.slug === "launch-series"));
  assert.ok(!navigationWithProducts(site).flatMap(item => [item, ...item.children]).some(link => /new-launch|launch-series/.test(link.href)));
  assert.ok(!site.site.footerLinks.some(link => link.href === "/new-launch"));
  assert.ok(!site.seoPages.some(p => p.path === "/new-launch"));
  // Still editable in the portal and visible to the signed-in preview (full content).
  assert.equal(resolveRoute("new-launch", hidden), "new-launch");
  assert.ok(hidden.pages.some(p => p.slug === "new-launch" && !p.live));
});

test("switching a hidden page back to live restores it everywhere", () => {
  const hidden = withLaunch(false);
  hidden.pages.find(p => p.slug === "new-launch")!.live = true;
  hidden.products.find(p => p.slug === "launch-series")!.live = true;
  const restored = validateContent(hidden), site = publicContent(restored);
  assert.equal(resolveRoute("new-launch", site), "new-launch");
  assert.equal(resolveRoute("products/launch-series", site), "products/launch-series");
  assert.ok(sitemapPaths(restored).includes("/new-launch"));
  assert.ok(navigationWithProducts(site).some(item => item.children.some(link => link.href === "/products/launch-series")));
  assert.ok(site.site.footerLinks.some(link => link.href === "/new-launch"));
});

test("core pages cannot be hidden", () => {
  const next = structuredClone(c);
  next.pages.find(p => p.slug === "contact")!.live = false;
  assert.throws(() => validateContent(next), /Core page cannot be hidden: contact/);
});
