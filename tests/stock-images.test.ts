import { test } from "node:test";
import assert from "node:assert/strict";
import seed from "../src/data/site.json";
import { validateContent } from "../src/lib/cms/schema";

const old = "/assets/images/homepage/about-citybond_old.jpg";

test("stored content still on the old placeholder picks up the stock photo", () => {
  const stored = structuredClone(seed);
  const delhi = stored.pages.find(p => p.slug === "delhi")!;
  delhi.image = old;
  const c = validateContent(stored);
  assert.equal(c.pages.find(p => p.slug === "delhi")!.image, "/stock/city-delhi.webp");
});

test("an owner's own image is never replaced", () => {
  const stored = structuredClone(seed);
  stored.pages.find(p => p.slug === "delhi")!.image = "/api/media/owner-upload.webp";
  const c = validateContent(stored);
  assert.equal(c.pages.find(p => p.slug === "delhi")!.image, "/api/media/owner-upload.webp");
});

test("product and project images are untouched", () => {
  const c = validateContent(structuredClone(seed));
  assert.ok(c.products.every(p => !p.image.startsWith("/stock/city-")));
  assert.ok(c.projects.every(p => p.image === seed.projects.find(s => s.slug === p.slug)!.image));
});

test("audience photos and the home scroll story still on the old project photo move to stock; owner picks stay", () => {
  const stored = structuredClone(seed);
  stored.roles.find(r => r.id === "dealer")!.image = "/citybond/projects/community-center-delhi-community-center-nangloi-delhi.webp";
  stored.roles.find(r => r.id === "homeowner")!.image = "/api/media/owner-upload.webp";
  stored.home.scrollImage = "/citybond/projects/community-center-delhi-community-center-nangloi-delhi.webp";
  const c = validateContent(stored);
  assert.equal(c.roles.find(r => r.id === "dealer")!.image, "/stock/role-dealer-materials-store.webp");
  assert.equal(c.roles.find(r => r.id === "homeowner")!.image, "/api/media/owner-upload.webp");
  assert.equal(c.home.scrollImage, "/stock/scroll-panel-facade.webp");
  assert.ok(c.roles.every(r => !r.image.startsWith("/citybond/projects/")) || c.roles.some(r => r.image.startsWith("/api/media/")));
});
