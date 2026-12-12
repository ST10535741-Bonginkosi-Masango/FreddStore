"""Verify built product ZIPs against the release manifest and write SHA-256 evidence."""
import hashlib
import json
import zipfile
from datetime import datetime, timezone
from pathlib import Path

from package_products import _safe_archive_name


ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "products" / "release-manifest.json"
OUTPUT_DIR = ROOT / "release-packages"


def sha256(path):
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def main():
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    report = {
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "products": {},
    }
    for product_id, product in sorted(manifest.items()):
        archive_path = OUTPUT_DIR / f"{product_id}-v{product['version']}.zip"
        if not archive_path.is_file():
            raise FileNotFoundError(f"Expected package is missing: {archive_path.name}")
        expected = [_safe_archive_name(item["archive"]) for item in product["files"]]
        with zipfile.ZipFile(archive_path) as archive:
            bad_member = archive.testzip()
            if bad_member:
                raise ValueError(f"{archive_path.name} contains a corrupt member: {bad_member}")
            actual = archive.namelist()
            if actual != expected:
                raise ValueError(
                    f"{archive_path.name} contents differ from manifest. "
                    f"Expected {expected}; got {actual}"
                )
        report["products"][product_id] = {
            "version": product["version"],
            "filename": archive_path.name,
            "size_bytes": archive_path.stat().st_size,
            "sha256": sha256(archive_path),
            "files": actual,
        }
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    report_path = OUTPUT_DIR / "release-report.json"
    report_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(report_path.read_text(encoding="utf-8"))


if __name__ == "__main__":
    main()
