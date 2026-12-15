# Implement reliable order booking

## Scope
Replace the disabled payment checkout with a customer order-booking flow.

## Implementation checklist
- [ ] Restore a dedicated checkout page from the current FreddStore product catalogue and cart.
- [ ] Validate customer name, email, phone, requested products and quantities on the server.
- [ ] Calculate prices from the server-side catalogue; never trust client-submitted prices.
- [ ] Preserve idempotency and safe retry behaviour for repeated submissions.
- [ ] Persist the order and line items atomically in D1.
- [ ] Introduce explicit booking statuses without rewriting historical migrations.
- [ ] Return a non-sensitive order reference and an order-access credential.
- [ ] Make clear that booking is not payment and no payment has been collected.

## Acceptance criteria
- Invalid, stale, duplicated and oversized submissions are rejected.
- A repeated request with the same idempotency key does not create a duplicate order.
- An accepted order is persisted exactly once with server-calculated totals.
- No payment endpoint or PayFast handoff is called.

## Dependencies
Built on PR #37 (PayFast removal). Draft scaffold; implementation and tests remain to be added.
