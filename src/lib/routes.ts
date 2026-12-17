import type { SiteContent } from "./cms/schema";
import canonicalPaths from "@/data/canonical-paths.json";
import { blogPath, blogRoutes, resolveBlog } from "./blog";
const paths: Record<string, string> = canonicalPaths;
const duplicates: Record<string, string> = {
  index: "",
  "hpl-series": "products/hpl-sheet",
  "index.php": "",
  "contact.php": "contact",
  "network.php": "network",
  "projects.php": "projects",
  "infrastructure.php": "about/infrastructure",
  "privacy-policy.php": "privacy",
  "thankyou.php": "thank-you",
  "sitemap.html": "site-map",
};
// Addresses that moved permanently: old path → new public path. Requests for them get a 308 redirect
// (see app/[[...path]]/page.tsx) unless the owner has since published a page at the old address.
export const movedPaths: Record<string, string> = {
  "3d-panels-series": "/urban-louvers-series",
  "products/3d-panels-series": "/urban-louvers-series",
};
export function canonicalPath(route: string): string {
  if (route in duplicates) return canonicalPath(duplicates[route]);
  if (route === "blog" || route.startsWith("blog/"))
    return "/" + route.replace(/\/$/, "") + "/";
  return (
    paths[route] ??
    Object.values(paths).find((p) => p.replace(/^\/|\/$/g, "") === route) ??
    "/" + route
  );
}
export function canonicalHref(href: string): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const match = href.match(/^([^?#]*)(.*)$/)!;
  return canonicalPath(match[1].replace(/^\/|\/$/g, "")) + match[2];
}
export function contentRoutes(c: SiteContent) {
  return [
    "",
    ...c.pages.map((p) => p.slug),
    ...c.products.map((p) => "products/" + p.slug),
    ...c.projects.map((p) => "projects/" + p.slug),
    ...c.resources.map((p) => "resources/" + p.slug),
    ...c.roles.map((p) => "for/" + p.id),
  ];
}
function directRoute(normalized: string, c: SiteContent): string | null {
  const target =
    normalized in duplicates
      ? duplicates[normalized]
      : (Object.entries(paths).find(
          ([, path]) => path.replace(/^\/|\/$/g, "") === normalized,
        )?.[0] ?? normalized);
  return contentRoutes(c).includes(target) ? target : null;
}
// Resolve a legacy address to a renderer, without redirecting the browser.
export function resolveRoute(route: string, c: SiteContent): string | null {
  const normalized = route.replace(/^\/|\/$/g, "");
  const direct = directRoute(normalized, c);
  if (direct !== null || !(normalized in movedPaths)) return direct;
  return directRoute(movedPaths[normalized].replace(/^\/|\/$/g, ""), c);
}
/** The new address for a moved path, when no current page claims the old one (callers redirect permanently). */
export function movedTarget(route: string, c: SiteContent): string | null {
  const normalized = route.replace(/^\/|\/$/g, "");
  if (!(normalized in movedPaths) || directRoute(normalized, c) !== null) return null;
  return directRoute(movedPaths[normalized].replace(/^\/|\/$/g, ""), c) !== null ? movedPaths[normalized] : null;
}
/** Internal routes of pages, products, projects and resources the owner has switched off (not live). */
export function hiddenRoutes(c: SiteContent): Set<string> {
  return new Set([
    ...c.pages.filter((p) => !p.live).map((p) => p.slug),
    ...c.products.filter((p) => !p.live).map((p) => "products/" + p.slug),
    ...c.projects.filter((p) => !p.live).map((p) => "projects/" + p.slug),
    ...c.resources.filter((p) => !p.live).map((p) => "resources/" + p.slug),
  ]);
}
// Kept for older callers; this returns the renderer only, never an HTTP redirect.
export function legacyRoute(route: string, c: SiteContent) {
  const target = resolveRoute(route, c);
  return target !== route ? target : null;
}
export function routes(
  c: SiteContent,
  options: { includeDrafts?: boolean } = {},
) {
  return [
    ...new Set([
      ...contentRoutes(c).map((r) => canonicalPath(r).slice(1)),
      ...contentRoutes(c),
      ...Object.keys(duplicates),
      ...blogRoutes(c),
      ...c.blogs
        .filter((p) => options.includeDrafts || p.status === "published")
        .map((p) => blogPath(p.slug, p.kind).slice(1)),
    ]),
  ];
}
export function sitemapPaths(c: SiteContent) {
  const hidden = hiddenRoutes(c);
  return [
    ...new Set([
      ...contentRoutes(c)
        .filter((r) => !["thank-you", "site-map"].includes(r) && !hidden.has(r))
        .map(canonicalPath),
      ...blogRoutes(c).filter(path => { const view = resolveBlog(path, c); return view?.kind === "index" && view.posts.length > 0; }).map(path => "/" + path),
      ...c.blogs
        .filter((p) => p.status === "published" && !p.example)
        .map((p) => blogPath(p.slug, p.kind)),
    ]),
  ];
}
