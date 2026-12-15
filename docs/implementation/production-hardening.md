# Harden order-booking production release

## Scope
Prepare the payment-free order-booking storefront for a safe production release.

## Implementation checklist
- [ ] Update deployment preflight for the actual FreddStore Worker, D1 and KV bindings.
- [ ] Remove obsolete PayFast variables and secrets from deployment documentation and configuration.
- [ ] Verify D1 migrations are ordered, repeatable in CI and applied safely to the production database.
- [ ] Add production build, unit, integration and security checks to CI.
- [ ] Verify origin/CSRF controls, input limits, rate limiting and guest order-access protections.
- [ ] Verify admin authorization and audit logging.
- [ ] Add structured error logging and operational guidance without logging customer secrets.
- [ ] Document rollback, backup/restore and incident-response procedures.
- [ ] Run an end-to-end booking-to-fulfilment smoke test without collecting payment.

## Acceptance criteria
- Production deployment fails closed when required resources or security settings are missing.
- No payment provider integration is required to book or fulfil an order.
- CI and documented smoke tests pass before release.

## Dependencies
Depends on PRs #37–#40. Draft scaffold; implementation and tests remain to be added.
