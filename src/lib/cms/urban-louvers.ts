// The series sold as "3D panels" is the Urban Louvers Series of ACP sheets (client review).
// Its address moved from /3d-panels-series to /urban-louvers-series; the old address redirects (see routes.ts).
// Generic "3D ACP panel" wording in articles is left alone: a separate 3D panels range will be added later.
export const OLD_SLUG = "3d-panels-series";
export const NEW_SLUG = "urban-louvers-series";
export const OLD_ROUTE = "products/" + OLD_SLUG;
export const NEW_ROUTE = "products/" + NEW_SLUG;
export const OLD_PATH = "/" + OLD_SLUG;
export const NEW_PATH = "/" + NEW_SLUG;
const OLD_NAME = "3D panels";
const NEW_NAME = "Urban Louvers";

// Names of the series in its own page copy, longest first. Only these names change, never the descriptive wording.
const NAMES: [string, string][] = [
  ["3D Textured ACP Panels for Modern Facades | CityBond 3D Series", "Urban Louvers Series ACP Sheets for Modern Facades | CityBond"],
  ["Explore the CityBond 3D ACP Series — textured, dimensional aluminium composite panels", "Explore the CityBond Urban Louvers Series — textured, dimensional ACP sheets"],
  ["CityBond's 3D ACP Panel Series- featuring", "CityBond's Urban Louvers Series of ACP sheets, featuring"],
  ["3D ACP Panels Series", "Urban Louvers Series"],
  ["3D ACP Panel Series", "Urban Louvers Series"],
  ["3D ACP Series", "Urban Louvers Series"],
  ["3D Series", "Urban Louvers Series"],
];
export function renameSeriesText(text: string) {
  return NAMES.reduce((value, [from, to]) => value.replaceAll(from, to), text);
}
type Rec = Record<string, unknown>;
const isRec = (v: unknown): v is Rec => !!v && typeof v === "object" && !Array.isArray(v);
const renamed = (v: unknown) => (typeof v === "string" ? renameSeriesText(v) : v);
const swap = (v: unknown, from: string, to: string) => (v === from ? to : v);

/** Rename the series' own imported page (title, SEO and the series name inside its blocks). */
export function renameSeriesPage<T>(page: T): T {
  if (!isRec(page)) return page;
  const blocks = Array.isArray(page.blocks)
    ? page.blocks.map(b => (isRec(b) ? { ...b, text: renamed(b.text), items: Array.isArray(b.items) ? b.items.map(renamed) : b.items } : b))
    : page.blocks;
  return { ...page, route: swap(page.route, OLD_ROUTE, NEW_ROUTE), title: renamed(page.title), description: renamed(page.description),
    metaTitle: renamed(page.metaTitle), metaDescription: renamed(page.metaDescription), blocks } as T;
}

/**
 * One-time rename for content already stored in the portal. Each value changes only while it still holds
 * the old default, so an owner's own wording is kept. Safe to run more than once.
 */
export function renameUrbanLouvers(raw: Rec): Rec {
  const next: Rec = { ...raw };
  const productExists = (slug: string) => Array.isArray(raw.products) && raw.products.some(p => isRec(p) && p.slug === slug);
  // Never collide with a product the owner already created at the new address.
  if (productExists(NEW_SLUG) && productExists(OLD_SLUG)) return raw;
  if (Array.isArray(raw.products))
    next.products = raw.products.map(p => !isRec(p) || p.slug !== OLD_SLUG ? p : {
      ...p, slug: NEW_SLUG, name: swap(p.name, OLD_NAME, NEW_NAME), category: swap(p.category, OLD_NAME, NEW_NAME),
      menuCategory: swap(p.menuCategory, OLD_NAME, NEW_NAME), description: renamed(p.description), imageAlt: renamed(p.imageAlt),
    });
  if (Array.isArray(raw.projects))
    next.projects = raw.projects.map(p => isRec(p) && Array.isArray(p.products) && p.products.includes(OLD_SLUG)
      ? { ...p, products: p.products.map(id => swap(id, OLD_SLUG, NEW_SLUG)) } : p);
  if (Array.isArray(raw.productMenuCategories))
    next.productMenuCategories = raw.productMenuCategories.map(name => swap(name, OLD_NAME, NEW_NAME));
  if (Array.isArray(raw.originalPages) && !raw.originalPages.some(p => isRec(p) && p.route === NEW_ROUTE))
    next.originalPages = raw.originalPages.map(p => isRec(p) && p.route === OLD_ROUTE ? renameSeriesPage(p) : p);
  if (Array.isArray(raw.seoPages) && !raw.seoPages.some(p => isRec(p) && p.path === NEW_PATH))
    next.seoPages = raw.seoPages.map(p => !isRec(p) || p.path !== OLD_PATH ? p : {
      ...p, path: NEW_PATH, canonical: swap(p.canonical, OLD_PATH, NEW_PATH), title: renamed(p.title), description: renamed(p.description),
    });
  if (isRec(raw.site) && Array.isArray(raw.site.nav))
    next.site = { ...raw.site, nav: raw.site.nav.map(item => !isRec(item) || !Array.isArray(item.children) ? item : {
      ...item, children: item.children.map(child => !isRec(child) || child.href !== OLD_PATH ? child
        : { ...child, href: NEW_PATH, label: swap(child.label, OLD_NAME, NEW_NAME) }),
    }) };
  // Article links are rewritten by cleanArticleHtml (rich-text.ts) on every save; their prose is left as written.
  return next;
}
