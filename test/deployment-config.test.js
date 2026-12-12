import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const script = "scripts/check-cloudflare-config.mjs";

for (const config of ["wrangler.jsonc", "wrangler.production.jsonc"]) {
  test(`deployment preflight rejects unprovisioned ${config}`, () => {
    const result = spawnSync(process.execPath, [script, config], {
      encoding: "utf8",
    });

    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stderr, /placeholder D1 database_id/);
    assert.match(result.stderr, /placeholder SESSION KV namespace ID/);
    assert.match(result.stderr, /final HTTPS FreddStore origin/);
  });
}

test("deployment preflight rejects path traversal arguments", () => {
  const result = spawnSync(process.execPath, [script, "../../etc/passwd"], {
    encoding: "utf8",
  });

  assert.equal(result.status, 2);
  assert.match(result.stderr, /Invalid configuration argument/);
});

test("deployment preflight rejects absolute paths", () => {
  const result = spawnSync(process.execPath, [script, "/etc/passwd"], {
    encoding: "utf8",
  });

  assert.equal(result.status, 2);
  assert.match(result.stderr, /Invalid configuration argument/);
});

test("deployment preflight rejects unknown configuration filenames", () => {
  const result = spawnSync(process.execPath, [script, "package.json"], {
    encoding: "utf8",
  });

  assert.equal(result.status, 2);
  assert.match(result.stderr, /Invalid configuration argument/);
});

test("deployment preflight rejects extra CLI arguments", () => {
  const result = spawnSync(process.execPath, [script, "wrangler.jsonc", "../../etc/passwd"], {
    encoding: "utf8",
  });

  assert.equal(result.status, 2);
  assert.match(result.stderr, /Usage:/);
});

test("deployment preflight requires an explicit configuration", () => {
  const result = spawnSync(process.execPath, [script], {
    encoding: "utf8",
  });

  assert.equal(result.status, 2);
  assert.match(result.stderr, /Usage:/);
});
