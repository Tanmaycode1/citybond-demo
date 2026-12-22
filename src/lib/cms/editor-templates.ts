import type { EditorValue as Value } from "./editor-value";

export function emptyTemplate(path: string, value: Value): Value {
  const key = path.split(".").pop()!;
  if (path.startsWith("originalPages.") && key === "rows") return [""];
  if (path.startsWith("originalPages.") && key === "media") return { at: "", place: "after", layout: "photo", images: [{ image: "", imageAlt: "" }] };
  if (path.startsWith("originalPages.") && key === "images") return { image: "", imageAlt: "" };
  if (path.startsWith("originalPages.") && key === "blocks")
    return {
      id: "block-" + Date.now().toString(36),
      type: "paragraph",
      level: 2,
      text: "",
      ordered: false,
      items: [],
      rows: [],
      headerRows: 0,
      href: "",
    };
  if (path.startsWith("blogs.")) {
    if (key === "storyPages") return { id: "slide-" + crypto.randomUUID(), contentHtml: "<p>Write your slide here.</p>", image: "", imageAlt: "", href: "" };
    if (key === "categories" || key === "tags") return { name: "New " + (key === "tags" ? "tag" : "category"), slug: "new-" + crypto.randomUUID() };
  }
  if (path.endsWith(".metacity.profiles")) return { name: "New profile", text: "", image: "", imageAlt: "", tags: [], drawing: "linear" };
  // Page sections of catalogue ranges (ACP Louvers, Tarash): a new row starts empty in the section's own shape.
  if (path.startsWith("products.")) {
    const parent = path.split(".").slice(-2)[0];
    const group = { title: "New group", text: "", href: "", items: [] };
    const productRows: Record<string, Value> = { facts: { value: "", label: "" }, story: { title: "New section", text: "", image: "", imageAlt: "" }, details: { label: "", value: "" }, steps: { title: "New step", text: "" }, related: "" };
    const sectionRows: Record<string, Value> = { features: { title: "New feature", text: "" }, designs: { code: "", name: "New design", text: "", image: "", imageAlt: "", facadeImage: "", facadeImageAlt: "", sheetImage: "", drawing: "", details: [] }, gallery: { image: "", imageAlt: "", label: "" }, uses: group, availability: group, systems: group };
    if (key in productRows) return productRows[key];
    if (key === "items") return sectionRows[parent] ?? "";
  }
  const templates: Record<string, Value> = {
    resources: { slug: "new-resource-" + crypto.randomUUID(), title: "Untitled resource", type: "catalogue", description: "", image: "", imageAlt: "", body: [], href: "", source: "", live: false },
    products: { slug: "new-product-" + Date.now().toString(36), name: "Untitled product", category: "ACP", menuCategory: "ACP", collection: "ACP Series", description: "", image: "", imageAlt: "", body: [""], applications: [], segments: ["residential", "commercial"], specs: [], finishes: [], source: "", live: true },
    blogs: {
      kind: "article", sourceId: 0, categories: [], tags: [], storyPages: [], metaTitle: "", metaDescription: "", modifiedAt: "", source: "", contentHtml: "<p>Write your article here.</p>",
      slug: "new-article-" + Date.now().toString(36),
      title: "Untitled article",
      description: "",
      image: "",
      imageAlt: "",
      author: "CityBond Editorial",
      authorSlug: "citybond-editorial",
      category: "Design notes",
      categorySlug: "design-notes",
      publishedAt: new Date().toISOString().slice(0, 10),
      status: "draft",
      example: false,
      body: [],
    },
    testimonials: {
      quote: "",
      name: "",
      company: "",
      image: "",
      imageAlt: "",
      source: "",
    },
    brands: { name: "", image: "", imageAlt: "" },
    jobs: { slug: "new-role-" + Date.now().toString(36), title: "New role", status: "open", department: "Sales", location: "", employment: "Full-time", experience: "", openings: 1, summary: "", responsibilities: [""], requirements: [""], postedAt: new Date().toISOString().slice(0, 10) },
    finishes: { name: "New finish", image: "", hex: "#b3aa91" },
    blocks: { title: "New section", text: "", image: "", imageAlt: "" },
    specs: { label: "Specification", value: "" },
    nav: { label: "New link", href: "/", children: [] },
    children: { label: "New page", href: "/", group: "" },
    footerLinks: { label: "New link", href: "/" },
    social: { label: "New link", href: "https://" },
    stats: { value: "", label: "" },
  };
  if (templates[key]) return templates[key];
  if (Array.isArray(value) && value.length) {
    const first = structuredClone(value[0]);
    if (typeof first === "string") return "";
    if (first && typeof first === "object" && !Array.isArray(first)) {
      if ("source" in first) first.source = "";
      if ("slug" in first) first.slug = "new-" + Date.now().toString(36);
      if ("id" in first) first.id = "new-" + Date.now().toString(36);
      if ("name" in first) first.name = "New item";
      if ("title" in first) first.title = "New item";
      return first;
    }
    return first;
  }
  return "";
}
