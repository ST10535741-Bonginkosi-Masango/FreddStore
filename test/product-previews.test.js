import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const previews = [
  "freddflow-v1-preview.svg",
  "freddai-v1-preview.svg",
  "freddlaunch-v1-preview.svg",
];

test("product preview SVGs are accessible, self-contained illustrative mockups", () => {
  for (const filename of previews) {
    const svg = readFileSync(
      new URL(`../products/previews/${filename}`, import.meta.url),
      "utf8"
    );
    assert.match(svg, /<title\b/);
    assert.match(svg, /<desc\b/);
    assert.match(svg, /ILLUSTRATIVE PREVIEW/);
    assert.doesNotMatch(svg, /<script\b|<image\b|\bhref=["']https?:/i);
  }
});

test("product listings and detail pages do not render product mockup images", () => {
  const pages = [
    "../src/pages/index.astro",
    "../src/pages/shop.astro",
    "../src/pages/product/[slug].astro",
  ];
  for (const page of pages) {
    const source = readFileSync(new URL(page, import.meta.url), "utf8");
    assert.doesNotMatch(source, /<img\b|product-preview-link|product-detail-preview/);
  }
});
