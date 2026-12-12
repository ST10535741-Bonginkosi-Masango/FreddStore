import tempfile
import unittest
import zipfile
from pathlib import Path

from scripts.package_products import build_package


class PackageProductsTests(unittest.TestCase):
    def test_builds_archive_with_only_declared_files_and_versioned_name(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary) / "repo"
            source = root / "products" / "demo" / "README.md"
            source.parent.mkdir(parents=True)
            source.write_text("fictional sample", encoding="utf-8")
            output = root / "release-packages"

            result = build_package(root, "demo", {
                "version": "1.2.3",
                "files": [{"path": "products/demo/README.md", "archive": "README.md"}],
            }, output)

            self.assertEqual(result.name, "demo-v1.2.3.zip")
            with zipfile.ZipFile(result) as archive:
                self.assertEqual(archive.namelist(), ["README.md"])
                self.assertEqual(archive.read("README.md"), b"fictional sample")

    def test_missing_release_input_fails_without_emitting_archive(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            output = root / "release-packages"

            with self.assertRaisesRegex(FileNotFoundError, "missing"):
                build_package(root, "demo", {
                    "version": "1.0.0",
                    "files": [{"path": "not-built-yet.txt", "archive": "README.txt"}],
                }, output)

            self.assertFalse(output.exists())

    def test_manifest_paths_cannot_escape_repository_or_archive(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            for source_path, archive_path in [("../outside.txt", "file.txt"), ("inside.txt", "../file.txt")]:
                with self.subTest(source=source_path, archive=archive_path):
                    with self.assertRaises(ValueError):
                        build_package(root, "demo", {
                            "version": "1.0.0",
                            "files": [{"path": source_path, "archive": archive_path}],
                        }, root / "out")


if __name__ == "__main__":
    unittest.main()
