# FreddStore

FreddStore is an Astro storefront running on Cloudflare Workers. The current
checkout supports guest orders, Cloudflare D1 order storage, a browser cart,
and PayFast hosted payments with server-side ITN verification.

The current catalogue and storefront still contain STUDIO photography-print
content. Product types, branding, and the next storefront design are pending
owner decisions.

## Development

Requirements: Node.js `>=22.23.4`.

```sh
npm ci
npm run dev
npm test
npm run build
```

Astro serves the local development site at `http://localhost:4321`.

## Cloudflare and payments

FreddStore must use its own Worker, D1 database, and KV namespace. The
checked-in Wrangler files intentionally contain placeholder resource IDs and
an invalid site origin until the owner provisions dedicated FreddStore
resources. The production deployment command runs a preflight and refuses to
deploy while placeholders remain.

Follow [the Cloudflare provisioning and deployment guide](docs/deployment/cloudflare.md)
to create resources, replace IDs and the canonical HTTPS origin, configure
PayFast sandbox secrets, and apply D1 migrations.

PayFast production mode is deliberately disabled in the production config.
A live-payment cutover requires a separate reviewed change and explicit owner
approval. Configure all PayFast credentials as Worker secrets, never in this
repository.
