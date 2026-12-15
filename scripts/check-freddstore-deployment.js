import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LEGACY_STUDIO = Object.freeze({
  workerName: "studio",
  siteUrl: "https://studio.freddtheai.workers.dev",
  d1Name: "studio-orders",
  d1Id: "60ed20e6-1b6c-4e8a-929e-f9fd583d962e",
  kvId: "b6bc2e3921dd47f3966da53db14ecdc2",
});

export function validateDeploymentConfig(config) {
  const errors = [];

  if (!config || typeof config !== "object" || Array.isArray(config)) {
    return ["Wrangler configuration must be a JSON object."];
  }

  if (config.name !== "freddstore") {
    errors.push('Worker name must be "freddstore"; do not deploy the STUDIO Worker.');
  }

  const siteUrl = config.vars?.PAYFAST_SITE_URL;
  try {
    const site = new URL(siteUrl);
    if (site.protocol !== "https:" || site.origin !== siteUrl || site.origin === LEGACY_STUDIO.siteUrl || /studio/i.test(site.hostname)) {
      errors.push("PAYFAST_SITE_URL must be the dedicated HTTPS FreddStore origin, not the STUDIO origin.");
    }
  } catch {
    errors.push("PAYFAST_SITE_URL must be configured as a valid HTTPS origin for FreddStore.");
  }

  const databases = Array.isArray(config.d1_databases) ? config.d1_databases : [];
  if (databases.length === 0) {
    errors.push("A dedicated FreddStore D1 database must be configured before deployment.");
  }
  for (const database of databases) {
    if (
      database.database_name === LEGACY_STUDIO.d1Name ||
      database.database_id === LEGACY_STUDIO.d1Id ||
      database.binding === "studio_orders"
    ) {
      errors.push("The D1 binding still points to STUDIO resources; provision and bind a separate FreddStore database.");
      break;
    }
  }

  const namespaces = Array.isArray(config.kv_namespaces) ? config.kv_namespaces : [];
  if (namespaces.length === 0) {
    errors.push("A dedicated FreddStore KV namespace must be configured before deployment.");
  }
  if (namespaces.some(({ id }) => id === LEGACY_STUDIO.kvId)) {
    errors.push("The KV binding still points to STUDIO's namespace; provision a separate FreddStore namespace.");
  }

  return errors;
}

function main() {
  const configPath = resolve(process.argv[2] || "wrangler.production.jsonc");
  let config;
  try {
    config = JSON.parse(readFileSync(configPath, "utf8"));
  } catch (error) {
    console.error(`Cannot read Wrangler deployment config at ${configPath}: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  const errors = validateDeploymentConfig(config);
  if (errors.length) {
    console.error("FreddStore production deployment blocked:");
    for (const error of errors) console.error(`- ${error}`);
    console.error("Provision dedicated FreddStore resources and update wrangler.production.jsonc before deploying.");
    process.exitCode = 1;
    return;
  }

  console.log("FreddStore deployment configuration passed isolation checks.");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
