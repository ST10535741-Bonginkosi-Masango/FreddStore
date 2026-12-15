# Add customer order confirmation

## Scope
Give customers a clear confirmation after a successful order booking.

## Implementation checklist
- [ ] Create an order-confirmation page that accepts only a valid order reference.
- [ ] Retrieve order details through the guest order-access credential, not a public reference alone.
- [ ] Display the order reference, items, quantities, server-calculated total and booking status.
- [ ] State explicitly that the order is booked but not paid.
- [ ] Handle missing, invalid, expired and inaccessible references without leaking customer data.
- [ ] Provide safe recovery guidance if confirmation retrieval fails.
- [ ] Add tests for successful, invalid and unauthorized lookups.

## Acceptance criteria
- A successful booking leads to a confirmation page with the correct order reference.
- No payment status is inferred from booking status.
- A guessed order reference cannot expose customer details.

## Dependencies
Depends on PR #38 order-booking response and access model. Draft scaffold; implementation and tests remain to be added.
