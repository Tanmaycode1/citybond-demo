// Client catalogues of December 2026: the ACP Louvers catalogue and the Tarash 3D Panels catalogue.
// Two new ranges arrive (/acp-louvers and /tarash-3d-panels), the Tarash colour pages add shade codes that were not
// on the website yet, and four shade names are spelt as in the catalogues. Nothing existing is removed or moved.
import seed from "@/data/site.json";

export const ACP_LOUVERS = "acp-louvers";
export const TARASH = "tarash-3d-panels";

/** New ranges, each placed after a related range in the product list and the Products menu. */
const NEW_PRODUCTS = [
  { slug: TARASH, after: "urban-louvers-series", href: "/tarash-3d-panels", afterHref: "/urban-louvers-series" },
  { slug: ACP_LOUVERS, after: "metacity", href: "/acp-louvers", afterHref: "/metacity/" },
];

/** Shade codes listed on the Tarash colour pages (pp. 20–21) that no CityBond series had yet. The catalogue has
 *  no swatch for them, so the colour is an approximation from the shade name until the client sends swatches. */
export const NEW_SHADES: { product: string; code: string; name: string; hex: string }[] = [
  { product: "solid-series", code: "CT-82", name: "Purple", hex: "#5b2a6e" },
  { product: "solid-series", code: "CT-84", name: "Emerald Green", hex: "#0f7a52" },
  { product: "solid-series", code: "CT-85", name: "Special White", hex: "#f4f4f0" },
  { product: "solid-series", code: "CT-88", name: "King Red", hex: "#b5121b" },
  { product: "solid-series", code: "CT-89", name: "Dark Grey", hex: "#3f4244" },
  { product: "solid-series", code: "CT-92", name: "Dholpur Beige", hex: "#d9c3a0" },
  { product: "solid-series", code: "CT-95", name: "Matt Black", hex: "#1c1c1c" },
  { product: "gloss-series", code: "CT-129", name: "Glossy Ivory White", hex: "#f2ead6" },
];

/** Shade names spelt differently on the website, as both catalogues spell them. */
export const SHADE_SPELLINGS: { product: string; code: string; from: string; to: string }[] = [
  { product: "exclusive-series", code: "CT-276", from: "Murkey Sky", to: "Murky Sky" },
  { product: "exclusive-series", code: "CT-281", from: "Mistey Grey", to: "Misty Grey" },
  { product: "wooden-series", code: "CT-251", from: "Funder Treak", to: "Funder Teak" },
  { product: "solid-series", code: "CT-68", from: "Coffice Brown", to: "Coffee Brown" },
];

/** Cross links between related ranges (shown as "Related ranges" on each page). */
const RELATED: Record<string, string[]> = {
  metacity: [ACP_LOUVERS],
  "urban-louvers-series": [TARASH],
};

type Rec = Record<string, unknown>;
const isRec = (v: unknown): v is Rec => !!v && typeof v === "object" && !Array.isArray(v);
const codeNumber = (code: string) => Number(code.replace(/\D/g, ""));
const normalCode = (code: string) => code.trim().toUpperCase().replace(/\s*-\s*/, "-").replace(/^([A-Z]+)\s+(\d)/, "$1-$2");

/** Codes of a series' finishes: from its finish list on the imported page ("CT-68 Coffice Brown" / "Coffice Brown"),
 *  or from the start of a finish name ("CT-127 Glossy Black"). */
function finishCodes(finishes: Rec[], page: Rec | undefined): (string | null)[] {
  const listed = new Map<string, string>();
  for (const b of Array.isArray(page?.blocks) ? page.blocks : [])
    if (isRec(b) && b.type === "list" && Array.isArray(b.items) && b.items.length === 2) {
      const [first, name] = b.items.map(String);
      const code = first.toLowerCase().endsWith(name.toLowerCase()) ? first.slice(0, first.length - name.length) : first;
      listed.set(name.trim().toLowerCase(), normalCode(code));
    }
  return finishes.map(f => {
    const name = String(f.name || "");
    const m = name.match(/^([A-Za-z]{2,4})\s*-?\s*(\d{1,4})\s+/);
    return listed.get(name.trim().toLowerCase()) || (m ? `${m[1].toUpperCase()}-${m[2]}` : null);
  });
}

/** Insert after the last item whose code is lower (same prefix), so a series keeps its shades in code order. */
function insertByCode<T>(list: T[], codes: (string | null)[], code: string, item: T): T[] {
  let at = -1;
  codes.forEach((c, i) => { if (c && c.split("-")[0] === code.split("-")[0] && codeNumber(c) < codeNumber(code)) at = i; });
  return at < 0 ? [...list, item] : [...list.slice(0, at + 1), item, ...list.slice(at + 1)];
}

/** The finish-list block for a new shade, in the same form as the series' existing list. */
function listBlock(page: Rec, shade: (typeof NEW_SHADES)[number]) {
  const sample = (Array.isArray(page.blocks) ? page.blocks : []).find(b => isRec(b) && b.type === "list" && Array.isArray(b.items) && b.items.length === 2) as Rec | undefined;
  const items = sample && String((sample.items as string[])[0]).trim().includes(" ") ? [`${shade.code} ${shade.name}`, shade.name] : [shade.code, shade.name];
  return { id: `catalogue-${shade.code.toLowerCase()}`, type: "list", level: sample?.level ?? 2, text: "", ordered: false, items, rows: [], headerRows: 0, href: "" };
}

/**
 * One-time catalogue update for content already stored in the portal (safe to run more than once):
 * the two new ranges, their menu links and search metadata are added when missing; new shades are added to their
 * series when no series has the code yet; spellings change only where the old spelling is still stored.
 */
export function applyCatalogueUpdate(raw: Rec): Rec {
  const next: Rec = { ...raw };
  const products = Array.isArray(raw.products) ? [...raw.products] : undefined;
  if (products) {
    for (const item of NEW_PRODUCTS) {
      const product = seed.products.find(p => p.slug === item.slug);
      if (!product || products.some(p => isRec(p) && p.slug === item.slug)) continue;
      const after = products.findIndex(p => isRec(p) && p.slug === item.after);
      products.splice(after < 0 ? products.length : after + 1, 0, structuredClone(product));
    }
    next.products = products.map(p => isRec(p) && typeof p.slug === "string" && RELATED[p.slug] && p.related === undefined ? { ...p, related: RELATED[p.slug] } : p);
  }

  // Products menu: the new ranges sit beside their related range unless the owner already linked them.
  if (isRec(raw.site) && Array.isArray(raw.site.nav))
    next.site = { ...raw.site, nav: raw.site.nav.map(menu => {
      if (!isRec(menu) || menu.href !== "/products" || !Array.isArray(menu.children)) return menu;
      let children = [...menu.children];
      for (const item of NEW_PRODUCTS) {
        if (children.some(c => isRec(c) && (c.href === item.href || c.href === `/products/${item.slug}`))) continue;
        const link = seed.site.nav.find(n => n.href === "/products")?.children.find(c => c.href === item.href);
        if (!link) continue;
        const after = children.findIndex(c => isRec(c) && c.href === item.afterHref);
        const group = children.reduce<number>((last, c, i) => isRec(c) && c.group === link.group ? i : last, -1);
        const at = after >= 0 ? after + 1 : group >= 0 ? group + 1 : children.length;
        children = [...children.slice(0, at), { ...link }, ...children.slice(at)];
      }
      return { ...menu, children };
    }) };

  if (Array.isArray(raw.seoPages)) {
    const missing = seed.seoPages.filter(s => NEW_PRODUCTS.some(n => n.href === s.path) && !(raw.seoPages as unknown[]).some(p => isRec(p) && p.path === s.path));
    if (missing.length) next.seoPages = [...raw.seoPages, ...missing.map(s => ({ ...s }))];
  }

  return applyCatalogueShades(next);
}

/** The new shades and catalogue spellings only (also re-applied after the captured page text is re-imported). */
export function applyCatalogueShades(raw: Rec): Rec {
  return fixSpellings(addShades(raw));
}

function addShades(raw: Rec): Rec {
  if (!Array.isArray(raw.products)) return raw;
  const pages = Array.isArray(raw.originalPages) ? [...raw.originalPages] : [];
  const pageFor = (slug: string) => pages.findIndex(p => isRec(p) && p.route === `products/${slug}`);
  // Every code already on the site, in any series, so a shade is never added twice.
  const known = new Set<string>();
  for (const p of raw.products) if (isRec(p) && Array.isArray(p.finishes)) {
    const page = pages[pageFor(String(p.slug))];
    finishCodes(p.finishes.filter(isRec), isRec(page) ? page : undefined).forEach(c => c && known.add(c));
  }
  let products = raw.products as unknown[];
  for (const shade of NEW_SHADES) {
    const index = products.findIndex(p => isRec(p) && p.slug === shade.product);
    const product = products[index];
    if (!isRec(product) || !Array.isArray(product.finishes)) continue;
    const pageIndex = pageFor(shade.product);
    const page = isRec(pages[pageIndex]) ? pages[pageIndex] as Rec : undefined;
    const finishes = product.finishes.filter(isRec);
    // Already in the series by name (for example after the page text was re-imported): only its list entry returns.
    const inSeries = finishes.some(f => String(f.name).replace(/^[A-Za-z]{2,4}\s*-?\s*\d+\s+/, "").trim().toLowerCase() === shade.name.toLowerCase());
    if (known.has(shade.code) && !inSeries) continue;
    if (!inSeries) {
      // The series names its finishes with or without the code (Gloss: "CT-127 Glossy Black"; Solid: "Jade Black").
      const withCode = finishes.length > 0 && finishes.every(f => /^[A-Za-z]{2,4}\s*-?\s*\d/.test(String(f.name)));
      const finish = { name: withCode ? `${shade.code} ${shade.name}` : shade.name, image: "", hex: shade.hex };
      products = products.map((p, i) => i === index ? { ...product, finishes: insertByCode(product.finishes as unknown[], finishCodes(finishes, page), shade.code, finish) } : p);
    }
    if (page && Array.isArray(page.blocks)) {
      const blocks = page.blocks as unknown[];
      const listCodes = blocks.map(b => isRec(b) && b.type === "list" && Array.isArray(b.items) && b.items.length === 2 ? normalCode(String(b.items[0]).split(/\s+/)[0]) : null);
      if (listCodes.some(Boolean) && !listCodes.includes(shade.code))
        pages[pageIndex] = { ...page, blocks: insertByCode(blocks, listCodes, shade.code, listBlock(page, shade)) };
    }
    known.add(shade.code);
  }
  return { ...raw, products, ...(Array.isArray(raw.originalPages) ? { originalPages: pages } : {}) };
}

function fixSpellings(raw: Rec): Rec {
  const next = { ...raw };
  if (Array.isArray(raw.products))
    next.products = raw.products.map(p => {
      if (!isRec(p) || !Array.isArray(p.finishes)) return p;
      const fixes = SHADE_SPELLINGS.filter(s => s.product === p.slug);
      if (!fixes.length) return p;
      return { ...p, finishes: p.finishes.map(f => {
        if (!isRec(f)) return f;
        const fix = fixes.find(s => f.name === s.from || f.name === `${s.code} ${s.from}`);
        return fix ? { ...f, name: String(f.name).replace(fix.from, fix.to) } : f;
      }) };
    });
  if (Array.isArray(raw.originalPages))
    next.originalPages = raw.originalPages.map(page => {
      if (!isRec(page) || !Array.isArray(page.blocks)) return page;
      const fixes = SHADE_SPELLINGS.filter(s => page.route === `products/${s.product}`);
      if (!fixes.length) return page;
      return { ...page, blocks: page.blocks.map(b => !isRec(b) || b.type !== "list" || !Array.isArray(b.items) ? b : {
        ...b, items: b.items.map(item => { const fix = fixes.find(s => item === s.from || item === `${s.code} ${s.from}`); return fix ? String(item).replace(fix.from, fix.to) : item; }),
      }) };
    });
  return next;
}
