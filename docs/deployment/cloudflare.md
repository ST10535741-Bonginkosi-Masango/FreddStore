# FreddStore Cloudflare provisioning and deployment

The checked-in Wrangler files deliberately contain placeholder resource IDs and
an invalid placeholder origin. The deployment preflight rejects these values.
This prevents a FreddStore deployment from accidentally attaching to STUDIO's
Worker, D1 database, KV namespace, or site URL.

## 1. Create dedicated resources

From the repository root, using the Cloudflare account that will own FreddStore:

```sh
npx wrangler d1 create freddstore-orders
npx wrangler kv namespace create freddstore-session
```

Copy the returned D1 database ID and KV namespace ID into **both**
`wrangler.jsonc` and `wrangler.production.jsonc`:

- D1 binding: `freddstore_orders`
- D1 database name: `freddstore-orders`
- KV binding: `SESSION`

Do not copy IDs from STUDIO. Keep the development and production configs
pointing to the same dedicated FreddStore resources only if that is the
intentional environment/data model; otherwise provision separate resources
and use environment-specific bindings.

## 2. Set the canonical site origin

Replace `https://freddstore.invalid` in both Wrangler files with the final
HTTPS origin that serves this Worker (for example, the assigned
`freddstore.<account-subdomain>.workers.dev` hostname or the verified custom
domain). It must exactly match the browser request origin used by checkout.

## 3. Configure PayFast secrets

Set the sandbox merchant credentials as Worker secrets. Never put credentials
in Wrangler `vars`, source files, GitHub commits, or documentation.

```sh
npx wrangler secret put PAYFAST_MERCHANT_ID --config wrangler.jsonc
npx wrangler secret put PAYFAST_MERCHANT_KEY --config wrangler.jsonc
npx wrangler secret put PAYFAST_PASSPHRASE --config wrangler.jsonc
```

Configure the production Worker's sandbox secrets separately with
`--config wrangler.production.jsonc`. Secret values are entered interactively.

## 4. Apply D1 migrations

After replacing the D1 ID in the production config:

```sh
npx wrangler d1 migrations apply freddstore-orders --remote --config wrangler.production.jsonc
```

Review the migration output and confirm the expected schema before enabling
checkout. Do not apply migrations to STUDIO's database.

## 5. Validate and deploy in sandbox mode

```sh
npm ci
npm test
npm run build
node scripts/check-cloudflare-config.mjs wrangler.production.jsonc
npm run deploy:production
```

The production deployment script runs the preflight before building or
deploying. It intentionally requires `PAYFAST_MODE=sandbox`.

## 6. Separate live-payment cutover

Live PayFast mode is intentionally not enabled by this change. Before a
separate live cutover, the store owner must verify the merchant account,
production credentials, callback reachability, HTTPS origin, sandbox ITN
behavior, D1 migration state, order reconciliation, and support/refund
process. Live credentials must be entered as Worker secrets, and switching
`PAYFAST_MODE` to `live` must be a separately reviewed and explicitly
approved change. Do not test with real-money transactions merely to prove
deployment.

## Rollback

Keep the FreddStore D1 data and applied migrations. Roll back only to a build
compatible with the current order/payment schema and guest-order cookie name.
Do not point FreddStore back at STUDIO resources as a rollback strategy.
