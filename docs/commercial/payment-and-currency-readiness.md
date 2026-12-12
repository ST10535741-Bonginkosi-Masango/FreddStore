# Payment gateway and currency readiness

**Review date:** 12 December 2026  
**Status:** Not approved for international launch. The default configuration uses PayFast sandbox mode; the production configuration selects live mode but still targets STUDIO resources. Provider-account and seller-country evidence were not supplied.

## What the repository currently demonstrates

- The payment route constructs a PayFast hosted checkout and selects sandbox/live endpoints from `PAYFAST_MODE`.
- Order records default to `ZAR`; the payment route rejects any order whose currency is not `ZAR`.
- The current payment payload does not send an explicit `currency` field.
- The order-confirmation UI formats totals as ZAR.
- The default `wrangler.jsonc` uses the `studio` Worker, `studio_orders` binding and a STUDIO URL, with `PAYFAST_MODE` set to `sandbox`.
- `wrangler.production.jsonc` sets `PAYFAST_MODE` to `live`, and the `deploy:production` package script builds and deploys with that production config.
- Both checked-in Wrangler configs still identify STUDIO resources and URLs; the live-mode deployment path is not evidence of dedicated FreddStore production readiness.
- No production merchant credentials, account-region settings, settlement statement, or end-to-end live transaction evidence were reviewed.

These are repository observations, not proof of what a specific PayFast merchant account or buyer country can use.

## Official source review

- [PayFast developer documentation](https://developers.payfast.co.za/docs) — opened 12 December 2026; the public landing page is a JavaScript application and its detailed currency/account documentation was not extractable in this review.
- [PayFast support: supported currencies](https://support.payfast.help/portal/en/kb/articles/what-currencies-does-payfast-support) — linked as a primary source; article content could not be reliably extracted by the research tool.
- [PayFast support: international payments](https://support.payfast.help/portal/en/kb/articles/how-to-accept-international-payments) — linked as a primary source; article content could not be reliably extracted by the research tool.

Because the detailed official terms could not be verified and no merchant account evidence was supplied, this review makes **no claim** about supported customer countries, foreign-card acceptance, presentment currencies, conversion, settlement currencies, or account eligibility. Obtain written current confirmation from PayFast for the actual merchant account before enabling sales.

## Country/currency verification matrix

Complete this with provider evidence and a sandbox test for every intended market. “Unknown” is a release blocker, not implicit support.

| Seller legal country/account | Buyer country | Checkout presentment currency | Settlement currency | Payment method | Provider source/date | Sandbox result | Owner decision |
|---|---|---|---|---|---|---|---|
| Not supplied | Not selected | Unknown | Unknown | Unknown | Not verified | Not run | Blocked |

Confirm account eligibility, card/local payment methods, supported currencies, exchange-rate/foreign-currency fees, settlement currency and timing, refunds/chargebacks, payout country, restricted/sanctioned regions, required disclosures and whether the provider is merely a processor or assumes any merchant-of-record tax duties.

## Product/store mismatch to resolve

The product strategy uses USD as a reference-price hypothesis, while the current order/payment implementation is ZAR-only and the storefront/catalogue in the verified base still contains STUDIO photographic prints. Do not copy USD hypotheses into a live checkout or claim international availability until product prices, checkout currency, tax display, merchant account and operational fulfillment have been reconciled.

## Safe verification plan

1. Owner confirms legal seller, account country, target buyer countries, product currency and settlement needs.
2. Obtain current written PayFast documentation/account support for the exact country/currency/payment-method combinations.
3. Configure dedicated FreddStore sandbox resources and test each supported scenario, including cancellation, decline, duplicate retry, refund and settlement reporting.
4. Reconcile checkout amount/currency against the order record and provider notification; verify confirmation and delivery.
5. Have finance/tax counsel review conversion, fees, tax presentation and reporting.
6. Require owner approval before any production credentials, live transaction or public “available worldwide” claim.

No live transaction was performed, no account credentials were requested, and no payment code or production configuration was changed in this readiness review.
