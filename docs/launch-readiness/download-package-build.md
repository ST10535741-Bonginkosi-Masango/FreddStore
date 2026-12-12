# Customer download packaging procedure

The release manifest defines the exact files and version for each product. The release CI workflow generates the FreddFlow workbook, checks that every manifest input exists, builds the three versioned ZIP archives, verifies their contents and integrity, and writes a SHA-256 release report.

## Local build

From the repository root:

```powershell
python -m pip install -r products/freddflow/v1.0/requirements.txt
python scripts/build-freddflow.py
python -m unittest discover -s test -p "test_*.py"
python scripts/package_products.py --product freddflow
python scripts/package_products.py --product freddai
python scripts/package_products.py --product freddlaunch
python scripts/verify_release_packages.py
```

The builder creates versioned ZIPs under `release-packages/`. It fails with missing manifest paths and does not create a partial archive. It includes only explicitly listed files, rejects source paths outside the repository and disallows unsafe or duplicate archive names. The FreddFlow XLSX is generated from the committed CSV datasets before packaging; it is not maintained as an independently edited binary.

## CI artifacts

The CI workflow runs Node tests, the Astro build, Python package tests, workbook generation, all three package builds and archive verification. On a successful run it uploads the archives and `release-report.json` as the `freddstore-product-release-candidate` artifact for 14 days. The artifact is a release candidate, not proof of live spreadsheet imports or customer delivery.

## Clean-download QA

- [ ] Download the CI artifact from a successful run.
- [ ] Compare each archive's file list with `products/release-manifest.json`.
- [ ] Extract each archive to a clean temporary directory and open every file.
- [ ] Verify FreddFlow workbook formulas, dropdowns, dates and Google Sheets import.
- [ ] Verify the FreddFlow Notion CSV import, text IDs, relations and sorted views.
- [ ] Verify FreddAI JSON parsing, workflow examples, privacy notes and at least two assistant/provider runs where access permits; record provider/model/date or mark not tested.
- [ ] Verify FreddLaunch CSV imports, formulas in columns F, J and M, and hand-calculated examples.
- [ ] Confirm no secrets, real customer data or unlicensed assets are included.
- [ ] Record archive version, build date, size and SHA-256 digest.
- [ ] Test delivery through a fresh customer session only after the digital-download entitlement and secure delivery route are implemented and sandbox-tested.
