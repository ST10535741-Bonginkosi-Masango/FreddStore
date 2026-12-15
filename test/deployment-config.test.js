import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateDeploymentConfig } from "../scripts/check-freddstore-deployment.js";

const currentProductionConfig = JSON.parse(readFileSync(
  new URL("../wrangler.production.jsonc", import.meta.url),
  "utf8"
));

const dedicatedConfig = {
  name: "freddstore",
  vars: { PAYFAST_MODE: "live", PAYFAST_SITE_URL: "https://freddstore.example" },
  d1_databases: [{
    binding: "freddstore_orders",
    database_name: "freddstore-orders",
    database_id: "11111111-2222-4333-8444-555555555555",
  }],
  kv_namespaces: [{ binding: "SESSION", id: "0123456789abcdef0123456789abcdef" }],
};

test("blocks the checked-in production config while it still targets STUDIO", () => {
  const errors = validateDeploymentConfig(currentProductionConfig);
  assert.ok(errors.length >= 4);
  assert.ok(errors.some((error) => /Worker name/.test(error)));
  assert.ok(errors.some((error) => /PAYFAST_SITE_URL/.test(error)));
  assert.ok(errors.some((error) => /D1 binding/.test(error)));
  assert.ok(errors.some((error) => /KV binding/.test(error)));
});

test("accepts a config isolated to dedicated FreddStore resources", () => {
  assert.deepEqual(validateDeploymentConfig(dedicatedConfig), []);
});

test("rejects missing or malformed deployment resources", () => {
  const errors = validateDeploymentConfig({
    name: "freddstore",
    vars: { PAYFAST_SITE_URL: "http://freddstore.example/path" },
    d1_databases: [],
    kv_namespaces: [],
  });
  assert.ok(errors.some((error) => /HTTPS origin/.test(error)));
  assert.ok(errors.some((error) => /D1 database/.test(error)));
  assert.ok(errors.some((error) => /KV namespace/.test(error)));
});
