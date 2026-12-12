import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from package_products import _safe_archive_name


class ArchiveNameNormalizationTests(unittest.TestCase):
    def test_normalizes_current_directory_and_repeated_separators(self):
        self.assertEqual(_safe_archive_name("./README.md"), "README.md")
        self.assertEqual(_safe_archive_name("a//b.txt"), "a/b.txt")

    def test_rejects_parent_traversal(self):
        with self.assertRaises(ValueError):
            _safe_archive_name("../outside.txt")


if __name__ == "__main__":
    unittest.main()
