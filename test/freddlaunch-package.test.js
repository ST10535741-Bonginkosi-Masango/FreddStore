import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const pricing = readFileSync(
  new URL("../products/freddlaunch/v1.0/Pricing-Calculator.csv", import.meta.url),
  "utf8"
).trim().split(/\r?\n/);
function parseCsvRow(row) {
  return [...row.matchAll(/(?:^|,)(?:"([^"]*)"|([^,]*))/g)]
    .map(([, quoted, plain]) => quoted ?? plain);
}

test("FreddLaunch calculator has source fields and editable formula columns", () => {
  const headers = parseCsvRow(pricing[0]);
  const values = parseCsvRow(pricing[1]);
  assert.equal(values.length, headers.length);
  assert.ok(headers.includes("Fee/tax source and date"));
  assert.equal(values[5], "=B2*C2-D2");
  assert.equal(values[9], "=F2-E2-G2-H2-I2");
  assert.equal(values[12], "=K2-L2");

  const netSales = Number(values[1]) * Number(values[2]) - Number(values[3]);
  const contribution = netSales - Number(values[4]) - Number(values[6]) - Number(values[7]) - Number(values[8]);
  const taxBalance = Number(values[10]) - Number(values[11]);
  assert.equal(netSales, 190);
  assert.equal(contribution, 133);
  assert.equal(taxBalance, 4);
});

test("case study labels examples as fictional and avoids earnings claims", () => {
  const content = readFileSync(
    new URL("../products/freddlaunch/v1.0/Sample-Case-Study.md", import.meta.url),
    "utf8"
  );
  assert.match(content, /fictional/i);
  assert.match(content, /not customer research/i);
  assert.match(content, /Do not publish a sales forecast or income claim/i);
});
