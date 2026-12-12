# FreddStore repository release audit

**Audit snapshot:** 12 December 2026  
**Audited branch:** `milestone-1/rename-and-clean`  
**Latest audited commit:** `45bc660901cdd579830228b4db9323a7a2e63776`  
**Status:** Initial repository audit; automated verification is pending the release-CI pull request.

## Repository identity and branch consistency

- GitHub reports `milestone-1/rename-and-clean` as the repository default branch.
- A `main` ref does not exist. The prior CI workflow targeted `main` for pull requests and default-branch pushes, so it did not cover the actual default branch.
- PRs #1–#15 are merged into the default branch. The latest audited commit is the merge commit for PR #12, the manifest-driven product packager.
- Do not create or assume a separate `main` branch as part of release hardening. Continue using the configured default branch unless the repository owner explicitly changes it.

A separate `milestone-2-page-effects` branch exists. At audit time it is **diverged** from the default branch: it is 1 commit ahead and 47 commits behind, with the one ahead commit touching nine Astro page files. It appears to be a separate storefront/UI workstream. These release-hardening PRs deliberately target the default branch and do not merge, reset or modify that UI branch. Reconcile it separately before treating the two branches as one release line.

## Build and test entry points

The root `package.json` defines:
- `npm test` — Node's built-in test runner.
- `npm run build` — Astro production build.
- `npm run deploy:production` — production deployment command; intentionally not run as part of this audit.

The existing CI workflow was configured for `main` and did not run for the audited default-branch merge. GitHub reported no workflow runs and no combined status checks for the audited commit. This is missing execution evidence, not proof that the code passes or fails.

## Product package findings

- The release manifest lists three product archives: FreddFlow, FreddAI and FreddLaunch.
- FreddFlow's workbook is generated from source CSV files and must be built before packaging.
- The initial manifest referenced supplemental FreddAI and FreddLaunch customer files that were absent from the merged branch.
- The release-hardening CI PR adds those package files, manifest completeness tests, workbook generation, archive verification and downloadable CI artifacts.
- No claim is made that the archives have been generated or manually inspected until a successful workflow artifact and QA record exist.

## Known release boundary

The checkout readiness report records that the verified storefront is still oriented around photographic-print orders and does not yet provide a secure digital-download entitlement and delivery route. Existing tests with stubbed payment-provider validation do not prove a real payment or digital delivery flow.

Do not enable public digital-product checkout, publish a worldwide availability claim, or deploy a payment/delivery change until the owner-approved product, currency, legal, tax and delivery decisions have been implemented and sandbox-tested.

## Audit exit criteria

- [ ] Release-CI workflow runs successfully on a pull request to the actual default branch.
- [ ] Node tests, Astro build and dependency audit complete successfully.
- [ ] Python manifest/package tests pass.
- [ ] FreddFlow workbook generates and validates.
- [ ] All three product ZIPs build, pass integrity checks and match the manifest.
- [ ] CI artifact is downloaded and each archive is manually opened and checked.
- [ ] Manual product QA records are completed or explicitly marked not tested.
- [ ] Commercial, support and real-checkout gates are approved with evidence.
