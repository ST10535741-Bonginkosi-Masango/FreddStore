# FreddStore commercial release gates

**Status:** Blocked pending owner decisions, qualified review and test evidence.  
**Last reviewed:** 12 December 2026.

This register is a release-control checklist, not legal, tax, accounting or payment-provider advice. A checked box requires dated evidence and an accountable owner; a draft document or successful unit test is not approval.

## 1. Seller identity and markets

- [ ] Confirm the legal seller name, entity type, registration details, business address and tax residence.
- [ ] Confirm the initial buyer countries and any excluded territories.
- [ ] Confirm who is merchant of record and who is responsible for tax calculation, collection, remittance, invoices, refunds and chargebacks.
- [ ] Record the owner-approved product catalogue, product versions and final customer prices.
- [ ] Reconcile USD price hypotheses with the actual checkout currency and supported settlement currencies.

**Current state:** Seller identity, target-market list and final prices are not established in the repository evidence. USD prices remain hypotheses, not validated live prices.

## 2. Payment and currency

- [ ] Confirm the seller's payment-provider account is eligible for the intended digital goods and seller country.
- [ ] Obtain current provider confirmation for each payment method, buyer country, presentment currency and settlement currency.
- [ ] Record fees, foreign-exchange conversion, payout timing, refunds, disputes, chargebacks and any reserve/hold terms.
- [ ] Configure a dedicated sandbox account and test success, decline, cancellation, timeout, duplicate notification, retry and refund scenarios.
- [ ] Verify provider signatures and notification handling; never treat a browser return URL as proof of payment.
- [ ] Reconcile the amount and currency across checkout, order record, provider notification, receipt and refund.
- [ ] Obtain owner approval before production credentials or a live transaction are used.

**Current state:** Payment and currency readiness is not verified. The repository review records a mismatch between USD reference-price hypotheses and the existing ZAR-oriented print-store checkout. Do not advertise worldwide payment availability.

## 3. Legal terms, consumer rights and product rights

- [ ] Confirm legal seller identity and obtain qualified legal review for every intended market.
- [ ] Approve customer terms, digital-content cancellation/refund wording, privacy notice, complaint route and governing terms.
- [ ] Remove all placeholders only after each value is confirmed and operational.
- [ ] Review each product-specific licence and ensure it matches actual rights and included files.
- [ ] Record creator/contributor assignments and third-party licences for every distributed asset.
- [ ] Complete creator distribution agreements before listing any third-party product.
- [ ] Review use of third-party platform names, marks, fonts, images and embedded assets.

**Current state:** Terms and product licences in the repository are drafts. The rights register records ownership/assignment evidence gaps. No draft is approved for publication.

## 4. Tax and accounting

- [ ] Confirm the seller's tax residence, entity, registration status, turnover and accounting method with a qualified South African tax practitioner.
- [ ] Obtain country-by-country advice for each target market and product type.
- [ ] Confirm place-of-supply, VAT/GST/sales-tax registration, collection, invoice and filing obligations.
- [ ] Confirm whether the payment platform is only a processor or contractually assumes any merchant-of-record tax duties.
- [ ] Approve tax-inclusive/exclusive price display, customer-location evidence, refund treatment and foreign-exchange records.
- [ ] Test invoice and accounting reconciliation using sandbox transactions.

**Current state:** The tax review is preliminary. It does not decide the seller's registration or cross-border obligations. No tax rates or filing decisions should be inferred from the current documentation.

## 5. Customer support and digital delivery

- [ ] Configure and verify a monitored support email address, sender identity and reply-to.
- [ ] Approve realistic response hours and escalation ownership.
- [ ] Publish an accurate privacy notice and retention process for support/order data.
- [ ] Verify the payment-confirmation and delivery email templates against actual payment states.
- [ ] Ensure placeholders fail closed and never send literal template variables.
- [ ] Implement secure, order-scoped download entitlements with expiry/recovery controls and access isolation.
- [ ] Verify the correct product/version is delivered only to the matching paid order.
- [ ] Test expired links, missing files, duplicate events, refunds, revoked access and support recovery.

**Current state:** Support templates are drafts and the repository contact page notes that contact email is not configured. The checkout readiness report says a secure digital-download entitlement/route is not present in the audited storefront.

## 6. Real checkout release test

- [ ] Use a provider sandbox and a dedicated test customer account.
- [ ] Complete a test order for each product and confirm order amount, currency, tax display and provider status.
- [ ] Verify signed payment notification, idempotency and duplicate-event handling.
- [ ] Confirm the receipt and secure download contain the exact release candidate files.
- [ ] Confirm a customer cannot access another customer's order or download.
- [ ] Test failed/pending payments, cancelled orders, refunds and chargebacks.
- [ ] Capture redacted logs, screenshots, order references, timestamps and expected/actual outcomes.
- [ ] Obtain owner sign-off before any production transaction or public launch.

**Current state:** No real digital-product checkout/delivery test is evidenced. Existing print-store tests and stubbed provider checks are not proof of digital fulfilment.

## Release decision

The release owner should mark each gate **Pass**, **Fail**, or **Not tested**, attach evidence and date the decision. Any unresolved legal, tax, rights, payment, support or secure-delivery gate blocks commercial launch. Do not deploy or enable live digital checkout as part of documentation-only PRs.
