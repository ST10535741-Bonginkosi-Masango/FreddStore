import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

for (const config of ["wrangler.jsonc", "wrangler.production.jsonc"]) {
  test(`deployment preflight rejects unprovisioned ${config}`, () => {
    const result = spawnSync(process.execPath, [
      "scripts/check-cloudflare-config.mjs",
      config,
    ], { encoding: "utf8" });

    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stderr, /placeholder D1 database_id/);
    assert.match(result.stderr, /placeholder SESSION KV namespace ID/);
    assert.match(result.stderr, /final HTTPS FreddStore origin/);
  });
}
