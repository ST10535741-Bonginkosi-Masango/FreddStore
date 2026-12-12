# Manual product QA matrix — FreddStore v1.0

**Status:** Not run. Complete this matrix against the exact ZIP files produced by a successful release-CI run. Automated tests and ZIP integrity checks do not replace application-level or customer-session testing.

Record evidence with the release version, archive SHA-256, tester, date, operating system, application and version, expected result, actual result, pass/fail/not-tested status, and defect reference.

## FreddFlow v1.0 — Personal & Project OS

### Workbook

- [ ] Open `FreddFlow-Google-Sheets.xlsx` in Microsoft Excel.
- [ ] Confirm the six tabs: Start Here, Dashboard, Tasks, Projects, Weekly Plan and Goals.
- [ ] Confirm sample data is clearly fictional and all expected headers are present.
- [ ] Change task status, priority, project status and goal status; confirm dropdowns work.
- [ ] Change due dates; confirm date values and overdue calculations behave correctly.
- [ ] Add a task after row 500 and confirm dashboard counts and validation still work.
- [ ] Add a completed task and a blank-date task; confirm they are excluded from overdue count.
- [ ] Import/open the workbook in a Google Sheets test account; check formulas, dates, dropdowns, formatting and filters.
- [ ] Record any differences between Excel and Google Sheets. Do not claim compatibility beyond what was tested.

### Notion import kit

- [ ] Import Projects.csv, Tasks.csv and Goals.csv as separate databases.
- [ ] Keep Project ID properties as Text during import.
- [ ] Create new Relation properties from Tasks and Goals to Projects.
- [ ] Match each relation using the imported Project ID text and verify every record before hiding the text property.
- [ ] Create Priority options in the order High, Medium, Low.
- [ ] Create Tasks — Open with the filter Status is not Done; sort by Due Date ascending and Priority ascending.
- [ ] Confirm completed sample task T-003 is excluded and higher-priority tasks appear first when due dates match.
- [ ] Record the Notion workspace/app version and test date. The package is an import guide, not a published Notion template link.

## FreddAI v1.0 — Workflow Library

- [ ] Confirm the JSON parses and contains 20 unique workflow IDs across the four documented categories.
- [ ] For each workflow, run its sample input through at least two AI assistants/providers where access permits.
- [ ] Record provider, exact model/version where exposed, test date, workflow ID, prompt version, output summary and verification outcome.
- [ ] If a provider/model cannot be accessed, mark that cell **not tested** and state why. Never infer a test result.
- [ ] Check that outputs follow instructions, preserve unknowns, avoid invented owners/dates, and respect the workflow's verification checklist.
- [ ] Review privacy warnings and confirm examples contain no real customer or personal data.
- [ ] Record any provider-specific changes needed; keep platform compatibility claims limited to tested evidence.

## FreddLaunch v1.0 — Product Launch System

- [ ] Import every CSV into a clean spreadsheet as a separate sheet.
- [ ] Confirm all headers, rows, dates and currency fields are readable.
- [ ] Inspect formulas in Pricing-Calculator columns F, J and M after import.
- [ ] Recalculate the fictional case-study row independently by hand and compare results.
- [ ] Change one input at a time and confirm dependent values update as expected.
- [ ] Check that collected-tax placeholders are not represented as revenue and that no current provider fee or tax claim is implied.
- [ ] Confirm the scorecard distinguishes assumptions, observations, interviews, prototype tests and actual purchase evidence.
- [ ] Record the spreadsheet application/version and test date.

## Package integrity and customer experience

- [ ] Download the artifact from a successful CI run.
- [ ] Verify the SHA-256 values against `release-report.json`.
- [ ] Extract each ZIP into a new empty folder.
- [ ] Confirm every expected file is present and no unexpected files are included.
- [ ] Open every document and data file; check encoding, links, formatting and placeholders.
- [ ] Confirm the proposed licence drafts are clearly marked as drafts and are not published as approved terms.
- [ ] Confirm no credentials, private customer data, unlicensed media or internal-only files are present.
- [ ] Do not test live customer delivery until a secure digital-download route exists; use a sandbox and a dedicated test account first.

## Evidence record

| Product / check | Version and ZIP SHA-256 | Tester | Date | App / model and version | Result | Evidence / defect |
|---|---|---|---|---|---|---|
| FreddFlow workbook | Not supplied | Not assigned | Not run | Not tested | Not tested | Pending |
| FreddFlow Notion import | Not supplied | Not assigned | Not run | Not tested | Not tested | Pending |
| FreddAI provider/model tests | Not supplied | Not assigned | Not run | Not tested | Not tested | Pending |
| FreddLaunch spreadsheet | Not supplied | Not assigned | Not run | Not tested | Not tested | Pending |
| ZIP extraction/content review | Not supplied | Not assigned | Not run | Not tested | Not tested | Pending |
