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

## Deployment and payments

Do not deploy until dedicated FreddStore Cloudflare resources, environment configuration, migrations and payment settings have been reviewed and provisioned. Never commit payment credentials or Worker secrets.
