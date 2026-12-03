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
