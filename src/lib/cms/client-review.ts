// Client review of December 2026 ("New Website changes"): one set of company figures everywhere, CityBond's own
// photos in place of stock or low-resolution images, sharper logos, the BIS mark and real shade swatches.
// Each change applies only while the stored value is still the earlier default, so an owner's own edits are kept.
// Images are CityBond's own files from the client's Google Drive (listed in content/drive-assets.json).

const C = "/assets/images/client";

/** The official figures (client STATS list): 73+ cities, 52,000+ projects done, 30 Million+ sq ft a year,
 *  38+ tests and 4,200+ retail outlets. Old wording → new wording, matched exactly inside longer text. */
export const FIGURE_FIXES: [string, string][] = [
  ["Recognized Brand in More than 37 Cities Across India.", "Recognized Brand in More than 73 Cities Across India."],
  ["Producing more than 3,01,83,000 Sqft. of Panels p.a.", "Producing more than 30 Million Sqft. of Panels p.a."],
  ["Delivered more than 38,729 Projects in last 8+ years", "Delivered more than 52,000 Projects"],
  ["undergoes more than 31+ test at our in-house laboratory", "undergoes 38+ tests at our in-house laboratory"],
  ["with an installed capacity to manufacture 36 million square feet of ACP", "with the capacity to manufacture over 30 million square feet of ACP"],
  ["Best In-House Laboratories in India with 31+Tests", "Best In-House Laboratories in India with 38+ Tests"],
  ["All products undergo over 180 tests such as", "All products undergo 38+ tests such as"],
  ["a strong network covering more than 72+ cities and 4500+ outlets", "a strong network covering 73+ cities and 4,200+ retail outlets"],
  ["spanning over 4500+ retail counters of 72+ cities in 20+ states", "spanning 4,200+ retail outlets in 73+ cities across 20+ states"],
  ["runs 31+ quality and consistency tests", "runs 38+ quality and consistency tests"],
  ["runs 31+ in-house quality tests", "runs 38+ in-house quality tests"],
  ["sells through 4,500+ retail counters across 74+ cities", "sells through 4,200+ retail outlets across 73+ cities"],
  ["<strong>Tested quality:</strong> 31+ in-house tests", "<strong>Tested quality:</strong> 38+ in-house tests"],
  ["52,200+ projects across 74+ cities", "52,000+ projects across 73+ cities"],
  ["install capacity to manufacture more than 36 million square feet of ACP", "capacity to manufacture more than 30 million square feet of ACP"],
  ["Published annual installed capacity: 36 million square feet.", "Published annual output: 30 million+ square feet."],
  // An import left an HTML fragment in the Wooden series grade table.
  ["0.25 mm/td>", "0.25 mm"],
  // Second review: the shorter soffit panel is 3960 mm long, not 960 mm.
  ["Panel Length 960 MM", "Panel Length 3960 MM"],
  ["panel lengths are 2900 mm and 960 mm", "panel lengths are 2900 mm and 3960 mm"],
  ["panel lengths: 2,900 mm and 960 mm", "panel lengths: 2,900 mm and 3,960 mm"],
];
export const fixFigures = (text: string) => FIGURE_FIXES.reduce((value, [from, to]) => value.replaceAll(from, to), text);
const SKIP_KEYS = new Set(["slug", "href", "image", "src", "sourceUrl", "source", "path", "canonical", "route", "id", "at"]);
function fixDeep<T>(value: T, key = ""): T {
  if (typeof value === "string") return (SKIP_KEYS.has(key) ? value : fixFigures(value)) as T;
  if (Array.isArray(value)) return value.map(item => fixDeep(item, key)) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fixDeep(v, k)])) as T;
  return value;
}

/** Interface text: key → [earlier default, new value]. */
export const UI_UPDATES: Record<string, [string, string]> = {
  aboutStat1Value: ["38,729+", "52,000+"],
  aboutStat1Label: ["projects delivered", "projects done"],
  aboutStat2Value: ["37+", "73+"],
  aboutStat3Value: ["3 crore+", "30 Million+"],
  aboutStat3Label: ["sq ft of panels a year", "sq ft per year"],
  aboutStat4Value: ["31+", "38+"],
  infraStat1Value: ["36M sq ft", "30 Million+"],
  infraStat1Label: ["panels a year", "sq ft per year"],
  infraStat3Value: ["31+", "38+"],
  catalogueStatTestsValue: ["31+", "38+"],
  dealerFacts: ["24+::Years in ACP | 300+::Cities served | 4,000+::Outlets in the network", "24+::Years in ACP | 73+::Cities | 52,000+::Projects done | 4,200+::Retail outlets"],
  quizImage_warm: ["/assets/images/products/wooden/wooden-1.jpg", `${C}/products/wooden-golden-campino.webp`],
  homeRangeImage1: ["/stock/range-wood-facade.webp", `${C}/home/range-wooden.webp`],
  homeRangeImage2: ["/stock/stone-corner.webp", `${C}/home/range-lamio.webp`],
  homeIndustryImage1: ["/stock/modern-residence.webp", `${C}/home/industry-residential.webp`],
  homeIndustryImage2: ["/stock/city-chennai.webp", `${C}/home/industry-commercial.webp`],
  homeIndustryImage3: ["/stock/industry-corporate.webp", "/citybond/projects/commercial-bangalore-25000-sqft-project-fortune-sakura-in-electronic-bangalore-2.webp"],
  homeIndustryImage4: ["/stock/industry-mnc.webp", "/citybond/projects/brand-projects-corporate-samsung.webp"],
  homeIndustryImage5: ["/stock/industry-mall.webp", `${C}/home/industry-retail.webp`],
  homeIndustryImage6: ["/stock/dealer-warehouse.webp", `${C}/home/industry-industrial.webp`],
  homeIndustryProjects: ["luxury-house-greater-noida-37 | community-center-nangloi-new-delhi | sbi | samsung | v-mart | fortune-sakura", "gallery-residencial-project-faridabad | hotel-gautham-vijayawada | fortune-sakura | samsung | gallery-hyderabad | romsons-gujarat"],
  infraLabPhoto1: ["/assets/images/about/infra/lab-test-1.webp", `${C}/infrastructure/lab-melt-flow-index-test.webp`],
  infraLabPhoto2: ["/assets/images/about/infra/lab-test-2.webp", `${C}/infrastructure/lab-tensile-strength-test.webp`],
  infraLabPhoto3: ["/assets/images/about/infra/lab-test-3.webp", `${C}/infrastructure/lab-deep-freezing-test.webp`],
  infraLabPhoto4: ["/assets/images/about/infra/lab-test-4.webp", `${C}/infrastructure/lab-boiling-water-test.webp`],
  infraLabPhoto5: ["/assets/images/about/infra/lab-test-5.webp", `${C}/infrastructure/lab-cross-hatch-test.webp`],
  infraLabPhoto6: ["/assets/images/about/infra/lab-test-6.webp", `${C}/infrastructure/lab-gloss-test.webp`],
  "applicationPhoto_exterior-facade": ["/stock/exterior-beige.webp", `${C}/applications/exterior-facade-story.webp`],
  "applicationPhotoAlt_exterior-facade": ["Beige modern building with long horizontal bands", "Bloom Hospital in Chennai with a wood-finish and white CityBond ACP facade"],
  "applicationPhoto_interior-design": ["/stock/wood-panel-lobby.webp", `${C}/applications/interior-design-story.webp`],
  "applicationPhotoAlt_interior-design": ["Modern lobby with wooden wall panels, a marble reception desk and plants", "Bathroom in Delhi with a jacuzzi surround in wood-finish CityBond panels"],
  "applicationPhoto_brand-identity": ["/stock/brand-identity-night-signage.webp", `${C}/applications/brand-identity-story.webp`],
  "applicationPhotoAlt_brand-identity": ["Modern storefronts with illuminated signage and glass entrances at night", "Tata Motors bus depot canopy finished in CityBond ACP"],
};

/** Page photos: slug → [earlier default, new image, new alt]. */
const PAGE_IMAGES: Record<string, [string, string, string]> = {
  "exterior-facade": ["/stock/exterior-panels.webp", `${C}/applications/exterior-facade-hero.webp`, "Community centre in Delhi with a grey and copper-toned CityBond ACP facade"],
  "interior-design": ["/stock/interior-lounge.webp", `${C}/applications/interior-design-hero.webp`, "Banquet hall in Kolkata with wood-finish CityBond panels on the walls"],
  "brand-identity": ["/stock/brand-identity-storefront.webp", `${C}/applications/brand-identity-hero.webp`, "Indian Oil fuel station with its canopy finished in CityBond ACP"],
  "become-a-dealer": ["/stock/dealer-warehouse.webp", `${C}/dealership/experience-centre.webp`, "CityBond experience centre with ACP shade displays and a reception desk"],
};
const RESOURCE_IMAGES: Record<string, [string, string, string]> = {
  "product-catalogue": ["/citybond/catalogue-cover.webp", `${C}/catalogue/new-acp-catalogue.webp`, "The new CityBond ACP catalogue, Building Reimagined"],
};
const PRODUCT_IMAGES: Record<string, [string, string, string]> = {
  "wooden-series": ["/assets/images/products/wooden/wooden-1.jpg", `${C}/products/wooden-golden-campino.webp`, "House clad in CT-227 Golden Campino wooden-finish ACP"],
  metacity: ["/stock/folded-facade.webp", `${C}/products/metacity-louvers.webp`, "Timber-tone Metacity louvres beside a glass facade"],
};
/** Finish swatches: product → finish name → [earlier image, new image, new hex or ""]. The new Solid and Gloss
 *  shades had only a colour guessed from the name; the client's swatches replace it (hex taken from the swatch). */
export const FINISH_IMAGES: Record<string, Record<string, [string, string, string]>> = {
  "metallic-series": {
    "Gate Grey": ["/assets/images/products/metallic/CT-16%20Gate%20Grey.webp", `${C}/shades/metallic-series/ct-16-gate-grey.webp`, ""],
    "Electrum Gold": ["/assets/images/products/metallic/CT-17%20Electrum%20Gold.webp", `${C}/shades/metallic-series/ct-17-electrum-gold.webp`, ""],
  },
  "solid-series": {
    Purple: ["", `${C}/shades/solid-series/ct-82-purple.webp`, "#531853"],
    "King Red": ["", `${C}/shades/solid-series/ct-88-king-red.webp`, "#760000"],
    "Dark Grey": ["", `${C}/shades/solid-series/ct-89-dark-grey.webp`, "#303339"],
    "Dholpur Beige": ["", `${C}/shades/solid-series/ct-92-dholpur-beige.webp`, "#a49d7f"],
    "Matt Black": ["", `${C}/shades/solid-series/ct-95-matt-black.webp`, "#232028"],
  },
  "gloss-series": {
    "CT-129 Glossy Ivory White": ["", `${C}/shades/glossy-series/ct-129-glossy-ivory-white.webp`, "#f0f3f5"],
  },
};

/** Client logos: the old 232 × 110 JPEGs ("Partner brand N") get real names, and sharper files where the client sent one. */
const P = "/assets/images/homepage/partner/partner-logo-";
const BRANDS: [string, string, string][] = [
  [`${P}1.jpg`, "Aditya Birla Grasim", ""],
  [`${P}2.jpg`, "ITC", `${C}/corporate/logos/itc.webp`],
  [`${P}3.jpg`, "IGL", ""],
  [`${P}4.jpg`, "Tata Motors", `${C}/corporate/logos/tata-motors.webp`],
  [`${P}5.jpg`, "Amul", `${C}/corporate/logos/amul.webp`],
  [`${P}6.jpg`, "Samsung", `${C}/corporate/logos/samsung.webp`],
  [`${P}7.jpg`, "Delhi PWD", ""],
  [`${P}8.jpg`, "Shell", `${C}/corporate/logos/shell.webp`],
  [`${P}9.jpg`, "Senco Gold & Diamonds", ""],
  [`${P}10.jpg`, "Military Engineer Services", `${C}/corporate/logos/military-services.webp`],
  [`${P}11.jpg`, "V-Mart", `${C}/corporate/logos/v-mart.webp`],
  [`${P}12.jpg`, "Burger King", `${C}/corporate/logos/burger-king.webp`],
  [`${P}13.jpg`, "Valvoline", `${C}/corporate/logos/valvoline.webp`],
  [`${P}14.jpg`, "Canon", ""],
  [`${P}15.jpg`, "SBI", `${C}/corporate/logos/sbi.webp`],
  [`${P}16.jpg`, "TotalEnergies", `${C}/corporate/logos/total-energies.webp`],
  [`${P}17.jpg`, "Kerovit", ""],
];
const NEW_BRANDS = [
  { name: "HPCL", image: `${C}/corporate/logos/hpcl.webp`, imageAlt: "HPCL logo" },
  { name: "Luminous", image: `${C}/corporate/logos/luminous.webp`, imageAlt: "Luminous logo" },
  { name: "Punjab National Bank", image: `${C}/corporate/logos/punjab-national-bank.webp`, imageAlt: "Punjab National Bank logo" },
];

/** Certifying bodies on Infrastructure (and the home "Tested and trusted" strip): the BIS mark first, then sharper logos. */
const OLD_CERTIFICATES = [1, 2, 3, 4, 5].map(n => `/assets/images/certificate/certificate-${n}.png`);
export const CERTIFICATES = [
  { image: `${C}/certifications/bis.webp`, imageAlt: "Bureau of Indian Standards (BIS)" },
  { image: `${C}/certifications/shriram-institute.webp`, imageAlt: "Shriram Institute" },
  { image: `${C}/certifications/ukas-quality-management.webp`, imageAlt: "UKAS Quality Management" },
  { image: `${C}/certifications/iit-delhi.webp`, imageAlt: "IIT Delhi" },
  { image: `${C}/certifications/indian-green-building-council.webp`, imageAlt: "Indian Green Building Council" },
  { image: `${C}/certifications/iit-bombay.webp`, imageAlt: "IIT Bombay" },
];
/** About timeline: the 2015 photo (a collage whose gate photo lost its sign to the crop) becomes the foundation
 *  stone ceremony, and 2023 (Awards and Recognition) gets the Make in India Icons award photo. */
const ABOUT_2015: [string, string, string] = ["/assets/images/about/about/2015.png", `${C}/about/foundation-2015.webp`, "Foundation stone ceremony for the CityBond plant in Raipur, 2015"];
const ABOUT_2023 = { at: "original-0035", place: "after", layout: "photo", images: [{ image: `${C}/about/award-make-in-india-2023.webp`, imageAlt: "Team CityBond receiving the Make in India Icons Award 2023" }] };

type Rec = Record<string, unknown>;
const isRec = (v: unknown): v is Rec => !!v && typeof v === "object" && !Array.isArray(v);
const list = (v: unknown): Rec[] => Array.isArray(v) ? v.filter(isRec) : [];

function swapImages(items: unknown, table: Record<string, [string, string, string]>) {
  if (!Array.isArray(items)) return items;
  return items.map(item => {
    if (!isRec(item)) return item;
    const entry = typeof item.slug === "string" ? table[item.slug] : undefined;
    return entry && item.image === entry[0] ? { ...item, image: entry[1], imageAlt: entry[2] } : item;
  });
}

export function applyClientReview(input: Rec): Rec {
  const raw: Rec = { ...input };
  for (const key of ["originalPages", "pages", "blogs", "seoPages"] as const)
    if (Array.isArray(raw[key])) raw[key] = fixDeep(raw[key]);
  if (isRec(raw.ui)) {
    const ui = { ...raw.ui };
    for (const [key, [from, to]] of Object.entries(UI_UPDATES)) if (ui[key] === from) ui[key] = to;
    raw.ui = ui;
  }
  if (isRec(raw.home) && Array.isArray(raw.home.stats)) {
    const stats = list(raw.home.stats).map(s =>
      s.value === "72+" && s.label === "Cities in our network" ? { ...s, value: "73+" }
      : s.value === "36M" && s.label === "sq. ft. annual installed capacity" ? { value: "30 Million+", label: "sq. ft. of panels a year" } : s);
    raw.home = { ...raw.home, stats };
  }
  raw.pages = swapImages(raw.pages, PAGE_IMAGES);
  raw.resources = swapImages(raw.resources, RESOURCE_IMAGES);
  if (Array.isArray(raw.products)) raw.products = list(swapImages(raw.products, PRODUCT_IMAGES)).map(p => {
    const table = typeof p.slug === "string" ? FINISH_IMAGES[p.slug] : undefined;
    if (!table || !Array.isArray(p.finishes)) return p;
    return { ...p, finishes: list(p.finishes).map(f => {
      const entry = typeof f.name === "string" ? table[f.name] : undefined;
      if (!entry || (f.image || "") !== entry[0]) return f;
      return { ...f, image: entry[1], ...(entry[2] ? { hex: entry[2] } : {}) };
    }) };
  });
  if (Array.isArray(raw.brands)) {
    const brands = list(raw.brands).map(b => {
      const entry = BRANDS.find(([old]) => old === b.image);
      if (!entry) return b;
      const [, name, image] = entry;
      const named = typeof b.name === "string" && /^Partner brand \d+$/.test(b.name);
      return { ...b, ...(named ? { name, imageAlt: `${name} logo` } : {}), ...(image ? { image } : {}) };
    });
    const missing = NEW_BRANDS.filter(n => !brands.some(b => b.image === n.image || b.name === n.name));
    raw.brands = [...brands, ...missing];
  }
  if (Array.isArray(raw.originalPages)) raw.originalPages = list(raw.originalPages).map(page => {
    const media = list(page.media);
    if (page.route === "about/infrastructure")
      return { ...page, media: media.map(m => m.layout === "logos" && list(m.images).length && list(m.images).every(i => OLD_CERTIFICATES.includes(String(i.image))) ? { ...m, images: CERTIFICATES } : m) };
    if (page.route === "about") {
      const next: Rec[] = media.map(m => ({ ...m, images: list(m.images).map(i => i.image === ABOUT_2015[0] ? { ...i, image: ABOUT_2015[1], imageAlt: ABOUT_2015[2] } : i) }));
      const blocks = list(page.blocks);
      if (blocks.some(b => b.id === ABOUT_2023.at) && !next.some(m => m.at === ABOUT_2023.at)) next.push(ABOUT_2023);
      return { ...page, media: next };
    }
    return page;
  });
  return raw;
}

// Second client review (December 2026, "New Website changes (1)"): a real CityBond project in the home scroll
// story, the magazine mock-up on the Magazine card, the two newest Growth Magazine issues and the soffit length.
// Like the first review, each change applies only while the stored value is still the earlier default.

const SOFFIT_FIXES = FIGURE_FIXES.slice(-3);
const fixSoffit = (text: string) => SOFFIT_FIXES.reduce((value, [from, to]) => value.replaceAll(from, to), text);
function fixSoffitDeep<T>(value: T, key = ""): T {
  if (typeof value === "string") return (SKIP_KEYS.has(key) ? value : fixSoffit(value)) as T;
  if (Array.isArray(value)) return value.map(item => fixSoffitDeep(item, key)) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fixSoffitDeep(v, k)])) as T;
  return value;
}
export const SCROLL_IMAGE: [string, string, string] = ["/stock/scroll-panel-facade.webp", `${C}/home/sense-of-place.webp`, "Modern house in Noida with wood-finish and grey CityBond ACP balconies"];
const MAGAZINE_CARD: [string, string, string] = ["/stock/magazine-hero.webp", `${C}/magazine/growth-magazine-mockup.webp`, "The Growth Magazine, October–December 2025, standing on a desk"];
/** The newest issues, newest first, shown before the 2024 issues. Each links to the issue on CityBond's Google Drive. */
export const MAGAZINE_ISSUES = [
  { id: "review-magazine-2026-09", text: "The Growth Magazine September 2026", href: "https://drive.google.com/file/d/1rrDN2PKiC_e9gtBXos7VCi5zHwKwt2O9/view", image: `${C}/magazine/growth-magazine-sep-2026.webp`, imageAlt: "The Growth Magazine September 2026 cover" },
  { id: "review-magazine-2025-10", text: "The Growth Magazine Oct-Dec 2025", href: "https://drive.google.com/file/d/1Eq_RpiqG-DlE1WFkw912JMGl5CCgCo9r/view", image: `${C}/magazine/growth-magazine-oct-dec-2025.webp`, imageAlt: "The Growth Magazine October–December 2025 cover" },
];

export function applyClientReview2(input: Rec): Rec {
  const raw: Rec = { ...input };
  for (const key of ["originalPages", "pages", "blogs", "seoPages", "products"] as const)
    if (Array.isArray(raw[key])) raw[key] = fixSoffitDeep(raw[key]);
  if (isRec(raw.home) && raw.home.scrollImage === SCROLL_IMAGE[0])
    raw.home = { ...raw.home, scrollImage: SCROLL_IMAGE[1], scrollImageAlt: SCROLL_IMAGE[2] };
  raw.resources = swapImages(raw.resources, { "growth-magazine": MAGAZINE_CARD });
  if (Array.isArray(raw.originalPages)) raw.originalPages = list(raw.originalPages).map(page => {
    if (page.route !== "resources/growth-magazine") return page;
    const blocks = list(page.blocks), media = list(page.media);
    const first = blocks.findIndex(b => b.type === "heading" && media.some(m => m.at === b.id)); // the first issue cover
    const missing = MAGAZINE_ISSUES.filter(issue => !blocks.some(b => b.id === issue.id));
    if (first < 0 || !missing.length) return page;
    const level = blocks[first].level ?? 4;
    const added = missing.map(issue => ({ id: issue.id, type: "heading", level, text: issue.text, ordered: false, items: [], rows: [], headerRows: 0, href: issue.href }));
    return {
      ...page,
      blocks: [...blocks.slice(0, first), ...added, ...blocks.slice(first)],
      media: [...missing.map(issue => ({ at: issue.id, place: "before", layout: "captioned", images: [{ image: issue.image, imageAlt: issue.imageAlt }] })), ...media],
    };
  });
  return raw;
}

// Third pass: the client crossed out the stock photo of beige folded panels ("Wrong Image") on the Metacity card.
// It isn't a CityBond project, so CityBond's own projects replace it everywhere else it was the default.
export const REJECTED_PHOTO = "/stock/folded-facade.webp";
const PROJECTS = "/citybond/projects";
const own = (file: string, alt: string): [string, string, string] => [REJECTED_PHOTO, `${PROJECTS}/${file}`, alt];
const HOME_PHOTO = own("residential-greater-noida-2-dji-20260917125629-0100-d-hdr.webp", "House in Greater Noida with white and wood-finish CityBond facade panels");
const PAGE_PHOTOS = {
  products: own("residential-appt-dji-20260915145727-0084-d.webp", "Apartment building with cream, charcoal and wood-finish CityBond facade panels"),
  collections: own("residential-greater-noida-4-dji-20260917141009-0152-d.webp", "Balcony framed in wood-finish CityBond panels, Greater Noida"),
  resources: own("community-center-delhi-community-center-nangloi-delhi.webp", "Community Center in Nangloi, Delhi, clad in CityBond panels"),
  "product-finder": [REJECTED_PHOTO, "/assets/images/projects/exterior-facade/Delhi-Lamio-1.webp", "Delhi home with wood-finish and stone-look CityBond Lamio panels"] as [string, string, string],
};
const GUIDE_PHOTO = {
  "how-to-choose-the-best-acp-sheet-for-building-facades-a-complete-guide": own("residential-greater-noida-6-raj-9027-hdr.webp", "Multi-storey building with a cream and brown CityBond ACP facade"),
};

/** The footer's Products column. */
const FOOTER_PRODUCTS = [
  { label: "Urban Louvers", href: "/urban-louvers-series", group: "Products" },
  { label: "ACP Louvers", href: "/acp-louvers", group: "Products" },
  { label: "3D Panels – Tarash", href: "/tarash-3d-panels", group: "Products" },
  { label: "Metacity Louvers", href: "/metacity/", group: "Products" },
  { label: "Soffit Panels", href: "/soffit-panels/", group: "Products" },
];

export function applyClientReview3(input: Rec): Rec {
  const raw: Rec = { ...input };
  if (isRec(raw.home) && raw.home.image === REJECTED_PHOTO) raw.home = { ...raw.home, image: HOME_PHOTO[1], imageAlt: HOME_PHOTO[2] };
  raw.pages = swapImages(raw.pages, PAGE_PHOTOS);
  raw.resources = swapImages(raw.resources, GUIDE_PHOTO);
  const links = isRec(raw.site) && Array.isArray(raw.site.footerLinks) ? (raw.site.footerLinks as Rec[]) : null;
  if (links && links.length + FOOTER_PRODUCTS.length <= 20 && !links.some(link => link.group === "Products"))
    raw.site = { ...(raw.site as Rec), footerLinks: [...FOOTER_PRODUCTS, ...links] };
  return raw;
}
