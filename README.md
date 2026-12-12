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

The Wrangler configurations have not yet been provisioned for FreddStore.
They still reference STUDIO's Worker, D1 database, KV namespace, and site URL;
the production configuration selects live PayFast mode. Do not deploy either
configuration until those bindings and URLs have been replaced with dedicated
FreddStore resources and the production payment credentials have been
confirmed.

Configure PayFast credentials as Worker secrets, never in this repository.
Apply the D1 migrations to the intended FreddStore database before enabling
order or payment routes.
