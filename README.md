# FreddStore

FreddStore is an international digital-products brand. It is being built around practical tools and AI-powered resources that help people work, study, create and run businesses more effectively.

## First product collection

- **FreddFlow** — a productivity and workflow system.
- **FreddAI** — an AI workflow toolkit.
- **FreddLaunch** — a business launch toolkit.

The storefront currently presents product information only. Purchases are intentionally disabled while product contents, final pricing, customer support, digital delivery and payment configuration are completed.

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
## Deployment and payments

Do not deploy until dedicated FreddStore Cloudflare resources, environment configuration, migrations and payment settings have been reviewed and provisioned. Never commit payment credentials or Worker secrets.
