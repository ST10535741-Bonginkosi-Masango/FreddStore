# FreddFlow v1.0 — Build and release checklist

## Included in this PR
- [x] Product README and scope boundaries.
- [x] Tasks, Projects and Goals CSV starter datasets with fictional examples.
- [x] Customer quick-start guide.
- [x] Notion CSV import and relation setup guide.
- [x] Proposed customer licence and version history.
- [x] Workbook generator instructions and validation criteria in the product README.
- [x] Automated repository tests for dataset headers, sample record counts and product disclosures.

## Workbook acceptance checks
- [x] Six tabs: Start Here, Dashboard, Tasks, Projects, Weekly Plan and Goals.
- [x] Dashboard formulas for total tasks, open tasks, overdue tasks, active projects and goals at risk.
- [x] Task status and priority dropdown validation.
- [x] Project and goal status dropdown validation.
- [x] Sample data included and fictional.
- [x] Filters and frozen headers on data sheets.
- [x] Overdue formula excludes blank due dates.
- [x] Workbook structure and formulas inspected after generation.

## Remaining release gates
- [ ] Open workbook in a real Google Sheets account and verify formulas, filters, dropdowns and formatting after import.
- [ ] Publish and test a native Notion template link; current deliverable is a CSV import kit and setup guide.
- [ ] Complete customer usability test with at least five target users.
- [ ] Review final licence, refund terms and support contact before sale.
- [ ] Prepare customer-ready product mockups and verify accessibility of screenshots.
- [ ] Validate $19 price hypothesis with customer evidence.

## Explicit non-goals
No storefront UI, CSS, routes, checkout, payment code, order schema, deployment or Cloudflare configuration is changed by this PR. Calendar sync, reminders, AI assistant and team permissions remain out of scope for v1.
