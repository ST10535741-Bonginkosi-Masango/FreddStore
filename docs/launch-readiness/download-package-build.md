# Customer download packaging procedure

The release manifest defines the exact files and version for each product. Build archives only after the product branches and all required licence, quick-start and version files have been merged and reviewed.

## Build

From the repository root, after required product assets are available:

```powershell
python scripts/package_products.py --product freddflow
python scripts/package_products.py --product freddai
python scripts/package_products.py --product freddlaunch
```

The builder creates versioned ZIPs under `release-packages/`. It fails with the missing manifest paths and does not create a partial archive. It includes only explicitly listed files, rejects paths outside the repository and disallows unsafe archive names.

## Current release blockers

The verified base branch does not yet contain product assets from PR #2 or the FreddAI/FreddLaunch work branches. The manifest intentionally requires customer licence, version history and quick-start files that are not yet all present in the base. The builder therefore cannot yet produce the three launch-ready archives. Do not copy or duplicate files from another feature branch into this package branch; merge reviewed product work first, then rebuild.

## Clean-download QA

- [ ] Build each versioned ZIP from the merged release candidate.
- [ ] List and compare archive contents with the manifest.
- [ ] Extract to a clean temporary directory and open every file.
- [ ] Verify worksheet imports, formulas, links, sample data and stated compatibility.
- [ ] Confirm no secrets, real customer data or unlicensed assets are included.
- [ ] Check the archive from a fresh customer account/session and verify the delivered version.
- [ ] Record release version, build date, archive size and SHA-256 digest.
