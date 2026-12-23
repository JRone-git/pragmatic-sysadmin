#!/usr/bin/env python3
"""Tests for multilingual sitemap index coverage."""

from __future__ import annotations

import importlib.util
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def load_script(name: str, path: Path):
    spec = importlib.util.spec_from_file_location(name, path)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Cannot load {path}")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class SitemapIndexCoverage(unittest.TestCase):
    def test_both_checkers_expand_language_sitemaps_and_keep_missing_children(self):
        checker = load_script("sitemap_checker", ROOT / "scripts/check-sitemap-coverage.py")
        audit = load_script(
            "sitemap_audit", ROOT / "scripts/check-sitemap-coverage-automation.py"
        )

        with tempfile.TemporaryDirectory() as tmp:
            public = Path(tmp)
            checker.PUBLIC = public
            audit.PUBLIC = public
            audit.SITEMAP = public / "sitemap.xml"

            (public / "en").mkdir()
            (public / "fi").mkdir()
            (public / "en/sitemap.xml").write_text(
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                "<url><loc>https://pragmaticsysadmin.help/en/page/</loc></url>"
                "</urlset>",
                encoding="utf-8",
            )
            (public / "fi/sitemap.xml").write_text(
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                "<url><loc>https://pragmaticsysadmin.help/fi/page/</loc></url>"
                "</urlset>",
                encoding="utf-8",
            )
            missing_child = "https://pragmaticsysadmin.help/de/sitemap.xml"
            (public / "sitemap.xml").write_text(
                '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                "<sitemap><loc>https://pragmaticsysadmin.help/en/sitemap.xml</loc></sitemap>"
                "<sitemap><loc>https://pragmaticsysadmin.help/fi/sitemap.xml</loc></sitemap>"
                f"<sitemap><loc>{missing_child}</loc></sitemap>"
                "</sitemapindex>",
                encoding="utf-8",
            )

            expected = {
                "https://pragmaticsysadmin.help/en/page/",
                "https://pragmaticsysadmin.help/fi/page/",
                missing_child,
            }
            self.assertEqual(checker.read_sitemap_urls(public / "sitemap.xml"), expected)
            self.assertEqual(audit.read_sitemap_urls(), expected)


if __name__ == "__main__":
    unittest.main()
