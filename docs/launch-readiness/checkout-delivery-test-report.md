# Checkout and purchase-delivery test report

**Review date:** 12 December 2026  
**Environment:** Local automated test suite; in-memory SQLite fixture and mocked PayFast validation.  
**Release decision:** Digital-product checkout and download delivery are **not verified** and must not be announced as ready.

## Test evidence

`npm test` completed on the verified `milestone-1/rename-and-clean` base: **20 passed, 0 failed**.

The existing suite covers the current photographic-print storefront and local payment/order handlers, including:

- Server-side catalogue pricing and cart validation.
- Order creation, idempotent retry, delivery-detail correction and guest-order access.
- PayFast signed hosted-form construction and handoff guards.
- ITN signature/source/merchant checks and stubbed provider validation.
- Rejection and replay behavior.

The checkout tests use an in-memory SQLite database and stub external PayFast calls. They do not execute a hosted sandbox payment or prove live PayFast behavior.

## Findings and blockers

- The verified base catalogue still contains four photographic-print products, not the FreddFlow/FreddAI/FreddLaunch digital products.
- The order schema and UI describe physical delivery/address capture; the base has no product-scoped digital download entitlement or secure file-delivery route.
- The current order-confirmation page reports payment/print pre-order status, not delivery of a digital archive.
- The FreddFlow asset work is in separate open PR #2; the FreddAI and FreddLaunch files are also on separate feature branches. None is part of this test base.
- No customer-account download, link-expiry/recovery, email delivery, or fresh-session purchase test was run.
- No real card payment or production credentials were used.

Therefore the existing automated suite passing is not evidence that a customer can buy and download a FreddStore digital product. Do not mark the release gate complete.

## Required end-to-end verification after product delivery is integrated

1. Use dedicated FreddStore test resources and sandbox credentials.
2. Select a current digital SKU; verify server-side price, currency and exact versioned archive.
3. Exercise successful payment, cancellation, decline, duplicate submission and delayed/duplicate ITN.
4. Confirm only a verified paid order gets a scoped download entitlement.
5. Test correct file/version, unauthorized order access, expired link, retry/recovery and duplicate download behavior.
6. Verify delivery email content, recipient/order scoping, placeholder handling and support recovery.
7. Test a clean customer account/session and record screenshots, order reference, file hash, environment and date.
8. Repeat production-readiness checks only after separate owner approval; never substitute a real charge for a sandbox test without explicit authorization.
