import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const script = "scripts/check-cloudflare-config.mjs";
const runPreflight = (...args) => spawnSync(process.execPath, [script, ...args], {
  encoding: "utf8",
});

const cases = [
  ...["wrangler.jsonc", "wrangler.production.jsonc"].map((config) => ({
    name: `deployment preflight rejects unprovisioned ${config}`,
    args: [config],
    expectedStatus: 1,
    expectedErrors: [
      /placeholder D1 database_id/,
      /placeholder SESSION KV namespace ID/,
      /final HTTPS FreddStore origin/,
    ],
  })),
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
