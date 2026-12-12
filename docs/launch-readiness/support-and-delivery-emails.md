# Support and digital-delivery email templates

**Status:** Copy drafts only; not wired to the storefront and not ready to send.  
**Required before use:** Set and verify the sender name/address, support route, privacy notice, download-link behavior, and payment/delivery event conditions. Current contact page states the contact email is not configured.

## Shared sending rules

- Send payment confirmation only after a verified provider notification marks the order paid.
- Never infer payment from a return-page visit, browser message or unverified webhook.
- Send a download link only after payment is verified and the exact release archive is available.
- Use an order-scoped, time-limited link if the delivery system supports it; never put credentials or customer addresses in the email.
- Escape customer-provided text, avoid exposing other orders, and do not request payment-card data, passwords or identity documents by email.
- Keep operational logs minimal and follow the approved retention policy.
- Replace every `{{placeholder}}` with a verified value; fail delivery rather than sending literal placeholders.

## 1. Payment received — send only after verified settlement

**Subject:** Your FreddStore order {{order.reference}} is confirmed

Hi {{customer.first_name}},

We’ve confirmed payment for **{{product.name}}**.

**Order:** {{order.reference}}  
**Paid:** {{order.total}} {{order.currency}}

{{#if digital_delivery_ready}}
Your files are ready: {{download.secure_url}}

The link {{download.expiry_text}}. Keep it private and contact {{support.address}} if it does not work.
{{else}}
We’re preparing your digital delivery. We’ll send a separate message when the files are available. If this status looks wrong, contact {{support.address}} with your order reference.
{{/if}}

Thank you,  
{{store.name}} Support

## 2. Payment is still pending — do not imply success

**Subject:** Payment status for order {{order.reference}}

Hi {{customer.first_name}},

We have not yet confirmed payment for order **{{order.reference}}**. Please check the order page for the latest status. Do not submit another payment if you already completed one; contact {{support.address}} so we can investigate.

This message does not confirm a charge or reserve a product.

{{store.name}} Support

## 3. Delivery could not be completed

**Subject:** We need to help with your FreddStore download

Hi {{customer.first_name}},

Payment for order **{{order.reference}}** is confirmed, but we could not complete the download delivery. We are checking the delivery record. Contact {{support.address}} with the order reference if you need help.

Do not reply with payment-card details, passwords or identity documents.

{{store.name}} Support

## 4. Support request received

**Subject:** We received your FreddStore support request

Hi {{customer.first_name}},

We received your request ({{support.case_reference}}). Please keep that reference for follow-up. If you have not already done so, share only the order reference and a short description of the issue. We will not ask for your password or full payment-card details.

Expected response window: {{support.response_window}}. This placeholder must be replaced only after support coverage is approved.

{{store.name}} Support

## 5. Refund request outcome

**Subject:** Update on refund request {{support.case_reference}}

Hi {{customer.first_name}},

We reviewed your request for order **{{order.reference}}**. **{{refund.decision_summary}}**

If a refund was approved, it was submitted to the original payment method on {{refund.submitted_date}}. The time it appears depends on the payment provider and bank. This message does not limit any rights you have under applicable law.

Questions? Contact {{support.address}} and include the case reference.

{{store.name}} Support

## Delivery QA gates

- [ ] Sender identity, reply-to, support address and response window are approved.
- [ ] Pending and failed payment cases never receive “paid” or download-ready copy.
- [ ] Verified paid order receives the correct product/version and only its own secure link.
- [ ] Missing/expired link recovery works without exposing another order.
- [ ] Refund messages align with provider status and the approved policy.
- [ ] Plain text and HTML versions are readable on mobile and do not leak personal data.
- [ ] All placeholders are validated before send; delivery fails explicitly when required values are absent.
- [ ] Consent, privacy, retention and jurisdictional email requirements are reviewed.
