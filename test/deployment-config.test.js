import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";

const script = "scripts/check-cloudflare-config.mjs";
const runPreflight = (...args) => spawnSync(process.execPath, [script, ...args], {
  encoding: "utf8",
});

const productionConfig = JSON.parse(
  await readFile(new URL("../wrangler.production.jsonc", import.meta.url), "utf8"),
);
const productionD1 = productionConfig.d1_databases?.find(
  (item) => item.binding === "freddstore_orders",
);
const productionKv = productionConfig.kv_namespaces?.find(
  (item) => item.binding === "SESSION",
);
const productionUrl = productionConfig.vars?.PAYFAST_SITE_URL;
const productionOriginIsProvisioned =
  /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(productionD1?.database_id ?? "") &&
  !/^0+$/.test((productionD1?.database_id ?? "").replaceAll("-", "")) &&
  /^[a-f0-9]{32}$/i.test(productionKv?.id ?? "") &&
  !/^0+$/.test(productionKv?.id ?? "") &&
  productionConfig.vars?.PAYFAST_MODE === "sandbox" &&
  typeof productionUrl === "string" &&
  productionUrl.startsWith("https://") &&
  !new URL(productionUrl).hostname.endsWith(".invalid");

const cases = [
  {
    name: "deployment preflight rejects unprovisioned wrangler.jsonc",
    args: ["wrangler.jsonc"],
    expectedStatus: 1,
    expectedErrors: [
      /placeholder D1 database_id/,
      /placeholder SESSION KV namespace ID/,
      /final HTTPS FreddStore origin/,
    ],
  },
  {
    name: productionOriginIsProvisioned
      ? "deployment preflight accepts provisioned wrangler.production.jsonc"
      : "deployment preflight rejects unprovisioned wrangler.production.jsonc",
    args: ["wrangler.production.jsonc"],
    expectedStatus: productionOriginIsProvisioned ? 0 : 1,
    expectedErrors: productionOriginIsProvisioned ? [] : [
      /placeholder D1 database_id/,
      /placeholder SESSION KV namespace ID/,
      /final HTTPS FreddStore origin/,
    ],
  },
  {
    name: "deployment preflight rejects path traversal arguments",
    args: ["../../etc/passwd"],
    expectedStatus: 2,
    expectedErrors: [/Invalid configuration argument/],
  },
  {
    name: "deployment preflight rejects absolute paths",
    args: ["/etc/passwd"],
    expectedStatus: 2,
    expectedErrors: [/Invalid configuration argument/],
  },
  {
    name: "deployment preflight rejects unknown configuration filenames",
    args: ["package.json"],
    expectedStatus: 2,
    expectedErrors: [/Invalid configuration argument/],
  },
  {
    name: "deployment preflight rejects extra CLI arguments",
    args: ["wrangler.jsonc", "../../etc/passwd"],
    expectedStatus: 2,
    expectedErrors: [/Usage:/],
  },
  {
    name: "deployment preflight requires an explicit configuration",
    args: [],
    expectedStatus: 2,
    expectedErrors: [/Usage:/],
  },
];

for (const { name, args, expectedStatus, expectedErrors } of cases) {
  test(name, () => {
    const result = runPreflight(...args);
    assert.equal(result.status, expectedStatus, result.stdout + result.stderr);
    for (const expectedError of expectedErrors) {
      assert.match(result.stderr, expectedError);
    }
  });
}
