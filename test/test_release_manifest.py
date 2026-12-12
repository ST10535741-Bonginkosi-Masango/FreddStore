import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "products" / "release-manifest.json"


class ReleaseManifestTests(unittest.TestCase):
    def test_manifest_has_exactly_the_three_original_products(self):
        manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
        self.assertEqual(set(manifest), {"freddflow", "freddai", "freddlaunch"})

    def test_every_manifest_input_exists_and_archive_names_are_unique(self):
        manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
        for product_id, product in manifest.items():
            with self.subTest(product=product_id):
                self.assertRegex(product["version"], r"^\d+\.\d+\.\d+$")
                self.assertTrue(product["files"])
                archive_names = []
                for item in product["files"]:
                    source = (ROOT / item["path"]).resolve()
                    self.assertTrue(source.is_relative_to(ROOT), item["path"])
                    self.assertTrue(source.is_file(), item["path"])
                    archive_names.append(item["archive"])
                self.assertEqual(len(archive_names), len(set(archive_names)))


if __name__ == "__main__":
    unittest.main()
