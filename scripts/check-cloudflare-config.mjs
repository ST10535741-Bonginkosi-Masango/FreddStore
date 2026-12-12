import { readFile } from "node:fs/promises";

const configPath = process.argv[2];
if (!configPath) {
  console.error("Usage: node scripts/check-cloudflare-config.mjs <wrangler-config>");
  process.exit(2);
}

const config = JSON.parse(await readFile(configPath, "utf8"));
const errors = [];
const isZero = (value) => /^0+$/.test(String(value ?? ""));
const isHexId = (value, length) => new RegExp(`^[a-f0-9]{${length}}import { readFile } from "node:fs/promises";

const configPath = process.argv[2];
if (!configPath) {
  console.error("Usage: node scripts/check-cloudflare-config.mjs <wrangler-config>");
  process.exit(2);
}

const config = JSON.parse(await readFile(configPath, "utf8"));
const errors = [];
const isZero = (value) => /^0+$/.test(String(value ?? ""));
, "i").test(String(value ?? ""));
const isUuid = (value) => /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(String(value ?? ""));

if (config.name !== "freddstore") errors.push('Worker name must be "freddstore".');

const d1 = config.d1_databases?.find((item) => item.binding === "freddstore_orders");
if (!d1) {
  errors.push('Missing D1 binding "freddstore_orders".');
} else {
  if (d1.database_name !== "freddstore-orders") errors.push('D1 database_name must be "freddstore-orders".');
  if (!isUuid(d1.database_id) || isZero(d1.database_id.replaceAll("-", ""))) {
    errors.push("Replace the placeholder D1 database_id with the ID of the dedicated FreddStore database.");
  }
}

const kv = config.kv_namespaces?.find((item) => item.binding === "SESSION");
if (!kv || !isHexId(kv.id, 32) || isZero(kv.id)) {
  errors.push("Replace the placeholder SESSION KV namespace ID with a dedicated FreddStore namespace ID.");
}

if (config.vars?.PAYFAST_MODE !== "sandbox") {
  errors.push('Production deployment is sandbox-only until a separate, approved live-payment cutover.');
}

const siteUrl = config.vars?.PAYFAST_SITE_URL;
try {
  const parsed = new URL(siteUrl);
  if (parsed.protocol !== "https:" || parsed.hostname.endsWith(".invalid") || parsed.hostname.includes("studio")) {
    errors.push("Set PAYFAST_SITE_URL to the final HTTPS FreddStore origin (not a placeholder or STUDIO URL).");
  }
} catch {
  errors.push("Set PAYFAST_SITE_URL to the final HTTPS FreddStore origin.");
}

if (errors.length) {
  console.error(`Cloudflare deployment preflight failed for ${configPath}:`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Cloudflare deployment preflight passed for ${configPath} (PayFast sandbox mode).`);
