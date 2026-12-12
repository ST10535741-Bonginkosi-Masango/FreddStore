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
