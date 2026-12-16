# Owami Investments — Restructuring Plan

## Objective

Repurpose the inherited FreddStore Astro project into a corporate civil engineering and infrastructure contractor website proposal for Owami Investments.

## Keep and evaluate

- Astro application and build tooling.
- Reusable layout, responsive styling and accessible UI patterns.
- Useful test and quality-check infrastructure.
- Git history and the source repository's existing branch history.

## Remove after dependency audit

- Product catalogue and product data.
- Shopping cart, checkout and order-confirmation pages.
- Order and payment API routes.
- PayFast integration, payment secrets references and ITN handling.
- D1 order schema/migrations and bindings used only by e-commerce.
- Store-specific tests, scripts, documentation and assets.
- STUDIO/FreddStore brand copy and imagery.

Do not delete shared infrastructure until its dependencies have been checked.

## Proposed information architecture

1. Home
2. About
3. Services
4. Projects
5. Clients & Experience
6. Health & Safety
7. Contact

## Proposed service categories

- Civil engineering and infrastructure works.
- Road construction, repairs and maintenance.
- Bridge construction, repairs and maintenance.
- Residential, commercial and industrial building works.
- General property and facilities maintenance.
- Concrete, drainage, earthworks and related specialist services, subject to confirmation.

## Content verification requirements

All company-specific claims remain provisional until confirmed by Owami. In particular, verify the registered legal name, establishment date, ownership, company registration, CIC registration/grade, qualifications, insurance, safety credentials, service scope, project history, client references and contact details.

The stated RES Corporation relationship, Mhlume/Simunye work locations and maintenance-agreement status must be confirmed. Obtain written permission before using RES branding, confidential contract information, site photographs or wording that could imply endorsement.

## Delivery sequence

1. Audit current routes, components, assets, scripts, tests, migrations and Cloudflare configuration.
2. Remove e-commerce-only functionality and dependencies.
3. Establish Owami design system, global layout and navigation.
4. Build the corporate pages and enquiry flow.
5. Add verified project content and approved imagery.
6. Run tests and production build; document deployment requirements.
