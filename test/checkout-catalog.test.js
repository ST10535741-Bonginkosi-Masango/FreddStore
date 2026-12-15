import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const checkout = readFileSync(
  new URL("../src/pages/checkout.astro", import.meta.url),
  "utf8"
);

test("checkout imports the shared server-side product catalogue", () => {
  assert.match(checkout, /import \{ PRODUCTS, SIZE_SURCHARGES \} from "\.\.\/lib\/catalog\.js"/);
  assert.match(checkout, /const products = PRODUCTS;/);
  assert.match(checkout, /const surcharges = SIZE_SURCHARGES;/);
  assert.match(checkout, /product\.basePrice \+ surcharges\[item\.size\]/);
});

test("checkout does not maintain a second hard-coded product price list", () => {
  assert.doesNotMatch(checkout, /"print-collection-0[1-4]"\s*:\s*\{\s*name:/);
  assert.doesNotMatch(checkout, /product\.price\s*\+/);
});
