import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import seed from "../src/data/site.json";
import { validateContent, blogSchema, type SiteContent } from "../src/lib/cms/schema";
import { emptyTemplate } from "../src/lib/cms/editor-templates";
import { paginateEnquiries } from "../src/lib/cms/enquiry-inbox";
import { resolveBlog } from "../src/lib/blog";
import { renderWebStory } from "../src/lib/blog-story";
import { Website } from "../src/components/site/Website";
import { contentRoutes } from "../src/lib/routes";

test("first story slide, category and tag rows are editable valid objects", () => {
  const post = blogSchema.parse(emptyTemplate("blogs", []));
  post.kind = "story";
  post.storyPages.push(emptyTemplate("blogs.0.storyPages", []) as typeof post.storyPages[number]);
  post.categories.push(emptyTemplate("blogs.0.categories", []) as typeof post.categories[number]);
  post.tags.push(emptyTemplate("blogs.0.tags", []) as typeof post.tags[number]);
  post.storyPages[0].contentHtml = "<h2>Owner-created slide</h2>";
  post.storyPages[0].image = "/citybond/logo.webp";
  post.categories[0].name = "Architecture";
  post.tags[0].name = "Materials";
  assert.deepEqual(blogSchema.parse(post), post);
  assert.notEqual(emptyTemplate("blogs.0.storyPages", []), post.storyPages[0]);
});

test("new resources do not inherit imported source locks or old links", () => {
  const c = validateContent(seed);
  const resource = emptyTemplate("resources", c.resources) as SiteContent["resources"][number];
  assert.equal(resource.source, "");
  assert.equal(resource.href, "");
  assert.equal(resource.live, false);
  resource.slug = "owner-catalogue";
  c.resources.push(resource);
  assert.equal(validateContent(c).resources.at(-1)?.slug, "owner-catalogue");
});

test("enquiry filtering covers older records before pagination and counts matches", () => {
  const leads = Array.from({length: 101}, (_, i) => ({id:String(i),type:i < 2 ? "career" : "contact",createdAt:new Date(2026,0,1,0,i).toISOString()}));
  const career = paginateEnquiries(leads, 1, "career");
  assert.equal(career.total, 2);
  assert.equal(career.totalPages, 1);
  assert.deepEqual(career.enquiries.map(e => e.id), ["1", "0"]);
  assert.equal(paginateEnquiries(leads, 9, "career").page, 1);
  assert.equal(paginateEnquiries(leads, 2).enquiries.length, 50);
  assert.equal(paginateEnquiries(leads, 3).enquiries.length, 1);
  assert.deepEqual(paginateEnquiries(leads, 4, "sample"), {enquiries:[],page:1,total:0,totalPages:1});
});

test("owner pagination choices survive saving and never duplicate posts to fill grid rows", () => {
  for (const per of [1,2,8,9,24]) {
    const c = validateContent(seed);
    c.blog.postsPerPage = per;
    const saved = validateContent(c);
    assert.equal(saved.blog.postsPerPage, per);
    const first = resolveBlog("blog", saved);
    assert.ok(first?.kind === "index");
    const slugs: string[] = [];
    for (let page = 1; page <= first.totalPages; page++) {
      const view = resolveBlog(`blog/page/${page}`, saved);
      assert.ok(view?.kind === "index");
      assert.ok(view.posts.length <= per);
      slugs.push(...view.posts.map(post => post.slug));
    }
    assert.equal(slugs.length, first.total);
    assert.equal(new Set(slugs).size, first.total);
  }
});

test("Metacity controls migrate once without overwriting owner images or profile wording", () => {
  const older = structuredClone(seed) as Omit<typeof seed,"portalRevision"> & {portalRevision?:number};
  delete older.portalRevision;
  const product = older.products.find(p => p.slug === "metacity")!;
  delete product.metacity;
  product.image = "/stock/modern-residence.webp";
  const page = older.originalPages.find(p => p.route === "products/metacity")!;
  page.blocks.find(b => b.id === "original-0046")!.text = "Owner profile title";
  const migrated = validateContent(older);
  const next = migrated.products.find(p => p.slug === "metacity")!;
  assert.equal(next.image, "/stock/modern-residence.webp");
  assert.equal(next.metacity?.profiles[0].name, "Owner profile title");
  next.metacity!.sample.text = "Owner sample copy";
  next.metacity!.profiles = [];
  assert.deepEqual(validateContent(migrated), migrated);
});

function render(c: SiteContent, route: string) {
  return renderToStaticMarkup(createElement(Website, {route, exploreHome:true, content:{...c,
    originalPages:c.originalPages.filter(p => p.route===route || p.route === "network" || route === "" && p.route === "about/infrastructure"),
  }}));
}

test("all initial page image sources follow editable content, including all six previously fixed images", () => {
  const marker = "/citybond/wooden-swatch.webp";
  const c = validateContent(seed);
  function replace(v: unknown): unknown {
    if (typeof v === "string") return /^(?:\/|https:\/\/)[^\s<>]+\.(png|jpe?g|webp|avif|svg|gif)$/i.test(v) ? marker : v;
    if (Array.isArray(v)) return v.map(replace);
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k,x]) => [k,replace(x)]));
    return v;
  }
  const changed = validateContent(replace(c));
  for (const route of contentRoutes(changed)) {
    const html = render(changed, route);
    for (const match of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) assert.equal(match[1], marker, route);
  }
});

test("Metacity copy and shared product, journal and resource labels render owner edits", () => {
  const c = validateContent(seed);
  const meta = c.products.find(p => p.slug === "metacity")!.metacity!;
  meta.profilesTitle = "Owner profiles heading";
  meta.facts[0].label = "Owner specification";
  meta.sample.contact = {label:"Owner email label",href:"mailto:owner@example.test"};
  const metacity = render(c,"products/metacity");
  for (const value of [meta.profilesTitle,meta.facts[0].label,meta.sample.contact.label,meta.sample.contact.href]) assert.ok(metacity.includes(value));
  c.ui.allThicknesses = "Owner thickness label";
  assert.ok(render(c,"products").includes("Owner thickness label"));
  c.ui.resourceRequestTitle = "Owner resource request";
  assert.ok(render(c,"resources/product-catalogue").includes("Owner resource request"));
  c.ui.blogStories = "Owner stories title";
  assert.equal(resolveBlog("blog/web-stories",c)?.kind,"index");
  const view=resolveBlog("blog/web-stories",c)!;
  assert.ok(view.kind === "index");assert.equal(view.title,"Owner stories title");
  const blog = renderToStaticMarkup(createElement(Website,{content:c,route:"blog",blogView:view}));
  assert.ok(blog.includes("Owner stories title"));
  c.ui.sitemapProducts = "Owner product group";
  assert.ok(render(c,"site-map").includes("Owner product group"));
  c.ui.resultPlural = "Owner results";
  assert.ok(render(c,"products").includes("Owner results"));
  const story = c.blogs.find(post => post.kind === "story" && post.storyPages.some(slide => slide.href))!;
  assert.ok(renderWebStory(story,c.site,"https://example.test",false,"https://example.test","Owner story link").includes("Owner story link</a>"));
});
