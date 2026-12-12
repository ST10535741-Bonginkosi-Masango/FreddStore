import argparse
import json
import os
import re
import tempfile
import zipfile
from pathlib import Path, PurePosixPath


ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "products" / "release-manifest.json"


def _safe_source(root, relative_path):
    unresolved = root / relative_path
    if unresolved.is_symlink():
        raise ValueError(f"Symbolic links are not allowed in release inputs: {relative_path}")
    source = unresolved.resolve()
    if source != root and root not in source.parents:
        raise ValueError(f"Source path escapes the repository: {relative_path}")
    if source.is_symlink() or not source.is_file():
        raise FileNotFoundError(f"Required release file is missing: {relative_path}")
    return source


def _safe_archive_name(name):
    if "\\" in name or ":" in name or "\x00" in name:
        raise ValueError(f"Invalid archive path: {name}")
    archive_path = PurePosixPath(name)
    if archive_path.is_absolute() or not archive_path.parts or ".." in archive_path.parts:
        raise ValueError(f"Invalid archive path: {name}")
    return archive_path.as_posix()


def build_package(root, product_id, product, output_dir):
    if not re.fullmatch(r"[a-z0-9-]+", product_id):
        raise ValueError("Invalid product identifier.")
    version = product.get("version")
    if not isinstance(version, str) or not re.fullmatch(r"\d+\.\d+\.\d+", version):
        raise ValueError("Product version must use semantic version numbers.")
    files = product.get("files")
    if not isinstance(files, list) or not files:
        raise ValueError("A release manifest must list at least one file.")

    entries = []
    seen_names = set()
    missing = []
    for item in files:
        if not isinstance(item, dict) or set(item) != {"path", "archive"}:
            raise ValueError("Each manifest file needs exactly path and archive fields.")
        archive_name = _safe_archive_name(item["archive"])
        if archive_name in seen_names:
            raise ValueError(f"Duplicate archive entry: {archive_name}")
        seen_names.add(archive_name)
        try:
            source = _safe_source(root, item["path"])
        except FileNotFoundError:
            missing.append(item["path"])
        else:
            entries.append((source, archive_name))
    if missing:
        raise FileNotFoundError("Incomplete release package; missing: " + ", ".join(missing))

    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    destination = output_dir / f"{product_id}-v{version}.zip"
    temporary_path = None
    try:
        with tempfile.NamedTemporaryFile(dir=output_dir, suffix=".tmp", delete=False) as temporary:
            temporary_path = Path(temporary.name)
        with zipfile.ZipFile(temporary_path, "w", compression=zipfile.ZIP_DEFLATED) as archive:
            for source, archive_name in entries:
                archive.write(source, archive_name)
        os.replace(temporary_path, destination)
    finally:
        if temporary_path and temporary_path.exists():
            temporary_path.unlink()
    return destination


def main():
    parser = argparse.ArgumentParser(description="Build a versioned digital-product ZIP from a release manifest.")
    parser.add_argument("--product", required=True, help="Product ID from products/release-manifest.json")
    parser.add_argument("--output", default="release-packages", help="Output directory (default: release-packages)")
    args = parser.parse_args()

    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    if args.product not in manifest:
        parser.error(f"Unknown product {args.product!r}; choose from {', '.join(sorted(manifest))}.")
    try:
        result = build_package(ROOT, args.product, manifest[args.product], ROOT / args.output)
    except (OSError, ValueError) as error:
        parser.error(str(error))
    print(result)


if __name__ == "__main__":
    main()
