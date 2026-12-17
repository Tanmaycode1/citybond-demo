import type { SiteContent } from "./schema";
import { canonicalPath, hiddenRoutes, resolveRoute } from "../routes";

/**
 * The content the public website may see: pages, products, projects and resources the owner has
 * switched off ("Hidden" in the portal) are removed, together with menu, footer and page links to them,
 * their imported copy and their search metadata. Signed-in draft previews use the full content instead.
 */
export function publicContent(c: SiteContent): SiteContent {
  const hidden = hiddenRoutes(c);
  if (!hidden.size) return c;
  const hiddenPaths = new Set([...hidden].map(canonicalPath));
  const linksHidden = (href: string) => {
    if (!href.startsWith("/") || href.startsWith("//")) return false;
    const path = href.split(/[?#]/)[0];
    const route = resolveRoute(path, c);
    return route !== null ? hidden.has(route) : hiddenPaths.has(path.replace(/\/$/, "") || "/");
  };
  const hiddenProducts = new Set(c.products.filter((p) => !p.live).map((p) => p.slug));
  return {
    ...c,
    pages: c.pages.filter((p) => p.live),
    products: c.products.filter((p) => p.live),
    projects: c.projects.filter((p) => p.live).map((p) => ({ ...p, products: p.products.filter((id) => !hiddenProducts.has(id)) })),
    resources: c.resources.filter((p) => p.live),
    originalPages: c.originalPages
      .filter((p) => !hidden.has(p.route))
      .map((p) => ({ ...p, blocks: p.blocks.filter((b) => b.type !== "link" || !linksHidden(b.href)) })),
    seoPages: c.seoPages.filter((p) => !hiddenPaths.has(p.path) && !linksHidden(p.path)),
    site: {
      ...c.site,
      nav: c.site.nav
        .filter((item) => !linksHidden(item.href))
        .map((item) => ({ ...item, children: item.children.filter((child) => !linksHidden(child.href)) })),
      footerLinks: c.site.footerLinks.filter((link) => !linksHidden(link.href)),
    },
  };
}
