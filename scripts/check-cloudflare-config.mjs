import { lstat, readFile, realpath } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const allowedConfigs = new Set(["wrangler.jsonc", "wrangler.production.jsonc"]);
const [configArgument, ...extraArguments] = process.argv.slice(2);

function fail(message, exitCode = 2) {
  console.error(message);
  process.exit(exitCode);
}

if (!configArgument || extraArguments.length > 0) {
  fail("Usage: node scripts/check-cloudflare-config.mjs <wrangler.jsonc|wrangler.production.jsonc>");
}

if (!allowedConfigs.has(configArgument)) {
  fail("Invalid configuration argument. Only wrangler.jsonc and wrangler.production.jsonc are allowed.");
}

const configPath = path.join(repositoryRoot, configArgument);

try {
  const metadata = await lstat(configPath);
  if (!metadata.isFile() || metadata.isSymbolicLink()) {
    fail("Configuration must be a regular file, not a symbolic link.");
  }

  const resolvedPath = await realpath(configPath);
  if (resolvedPath !== configPath) {
    fail("Configuration path must resolve to the expected repository configuration file.");
  }
} catch (error) {
  if (error?.code === "ERR_PROCESS_EXIT") throw error;
  fail("Unable to access the expected configuration file.");
}

let config;
try {
  config = JSON.parse(await readFile(configPath, "utf8"));
} catch {
  fail("Configuration file is not valid JSON.");
}

const errors = [];
const isZero = (value) => /^0+$/.test(String(value ?? ""));
const isHexId = (value, length) => new RegExp(`^[a-f0-9]{${length}}$`, "i").test(String(value ?? ""));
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
  errors.push("Production deployment is sandbox-only until a separate, approved live-payment cutover.");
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
  console.error(`Cloudflare deployment preflight failed for ${configArgument}:`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Cloudflare deployment preflight passed for ${configArgument} (PayFast sandbox mode).`);
