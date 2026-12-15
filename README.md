# FreddStore

FreddStore is an international digital-products brand built around practical tools and AI-powered resources that help people work, study, create and run businesses more effectively.

## First product collection

- **FreddFlow** — a productivity and workflow system.
- **FreddAI** — an AI workflow toolkit.
- **FreddLaunch** — a business launch toolkit.

## Order requests

The storefront accepts order requests for the three products. Customers submit their name, email, phone number, product and quantity. FreddStore stores each request in Cloudflare D1 and displays a private reference page in the same browser.

An order request is **not** a completed purchase, accepted order, price quote or payment. No payment is collected by the website. FreddStore must contact the customer to confirm availability, final product contents and pricing before accepting an order. The confirmation page is protected by a random guest credential in a Secure, HttpOnly cookie; the reference alone does not expose customer details.

This version does not send automatic email notifications. The operator reviews requests at `/admin/bookings/`; configure a strong secret of at least 32 characters before launch. Set it with `npx wrangler secret put BOOKING_ADMIN_TOKEN --config wrangler.production.jsonc`. The dashboard is unavailable until that Worker secret is configured.

## Development

Requirements: Node.js `>=22.23.4`.

```sh
npm ci
npm run dev
npm test
npm run build
```

Astro serves the local development site at `http://localhost:4321`.

## Cloudflare

Keep Cloudflare resource IDs and secrets out of source control. Apply the booking migration to the dedicated FreddStore D1 database before deploying:

```sh
npx wrangler d1 migrations apply freddstore-orders --remote --config wrangler.production.jsonc
npm run deploy:production
```

The production Wrangler config must contain the actual FreddStore D1 and KV resource IDs. Never replace them with placeholder IDs. The deployment preflight must pass before deployment.
