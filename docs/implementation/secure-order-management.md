# Add secure order management

## Scope
Provide the store owner with a protected way to review and manage customer bookings.

## Implementation checklist
- [ ] Select and document an authenticated admin access model before exposing order data.
- [ ] Protect both the admin page and every admin API endpoint server-side.
- [ ] List orders with pagination and bounded date/status filters.
- [ ] Show customer contact details and order line items only to authorized administrators.
- [ ] Support controlled status transitions: pending, confirmed, fulfilled and cancelled.
- [ ] Validate transitions server-side and record who changed the status and when.
- [ ] Prevent customer-facing order credentials from granting admin access.
- [ ] Add authorization, validation, pagination and status-transition tests.

## Acceptance criteria
- Anonymous and unauthorized requests cannot list, inspect or mutate orders.
- Status changes are auditable and cannot skip prohibited transitions.
- Customer order references are not administrative credentials.

## Dependencies
Depends on PR #38 booking schema and PR #39 customer confirmation. Draft scaffold; implementation and tests remain to be added.
