#!/usr/bin/env python3
"""Tests for the Search Console export fetcher.

Run:  python3 scripts/test_fetch_gsc_performance.py

The point of these is the contract. scripts/analyse-gsc-exports.py is the
thing that turns the export into a decision, and it has been reading
manually uploaded CSVs for months. A fetcher that writes a CSV the
analyser cannot read is not a fetcher, it is a file that looks right.

So the important test here is not that the writer produces the right
bytes. It is that the analyser's own reader, unmodified, understands
what the writer produces.

Kept deliberately small and dependency-free (stdlib unittest only).
"""

from __future__ import annotations

import importlib.util
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def load(name: str, relative: str):
    path = ROOT / relative
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


fetch = load("fetch_gsc_performance", "scripts/fetch-gsc-performance.py")
analyse = load("analyse_gsc_exports", "scripts/analyse-gsc-exports.py")


QUERY_ROWS = {
    "rows": [
        {"keys": ["cloud cost optimization trends 2025"], "clicks": 0,
         "impressions": 34, "ctr": 0.0, "position": 92.29},
        {"keys": ["best budget nas for home, 2026"], "clicks": 3,
         "impressions": 40, "ctr": 0.075, "position": 11.5},
        {"keys": ["how to reduce cloud spend"], "clicks": 1,
         "impressions": 12, "ctr": 0.0833, "position": 40},
    ]
}

PAGE_ROWS = {
    "rows": [
        {"keys": ["https://pragmaticsysadmin.help/sysadmin/cloud/"],
         "clicks": 4, "impressions": 111, "ctr": 0.036, "position": 25.97},
    ]
}

CHART_ROWS = {
    "rows": [
        {"keys": ["2026-12-01"], "clicks": 2, "impressions": 30,
         "ctr": 0.0667, "position": 22.5},
    ]
}


class ExportContract(unittest.TestCase):
    """What the fetcher writes has to be what the analyser reads."""

    def _export(self, folder: Path):
        fetch.write_export(folder, QUERY_ROWS["rows"], PAGE_ROWS["rows"], CHART_ROWS["rows"])

    def test_the_analyser_reads_the_queries(self):
        with tempfile.TemporaryDirectory() as d:
            folder = Path(d)
            self._export(folder)
            queries = analyse.read_queries(folder)
            self.assertEqual(len(queries), 3)
            by_text = {q[0]: q for q in queries}
            cloud = by_text["how to reduce cloud spend"]
            self.assertEqual(cloud[1], 1)       # clicks
            self.assertEqual(cloud[2], 12)      # impressions
            self.assertEqual(cloud[3], 40.0)    # position

    def test_the_analyser_reads_the_pages(self):
        with tempfile.TemporaryDirectory() as d:
            folder = Path(d)
            self._export(folder)
            pages = analyse.read_pages(folder)
            self.assertEqual(len(pages), 1)
            self.assertEqual(pages[0][0], "https://pragmaticsysadmin.help/sysadmin/cloud/")
            self.assertEqual(pages[0][1], 4)    # clicks
            self.assertEqual(pages[0][2], 111)  # impressions

    def test_the_analyser_reads_the_chart(self):
        with tempfile.TemporaryDirectory() as d:
            folder = Path(d)
            self._export(folder)
            chart = analyse.read_chart(folder)
            self.assertIn("2026-12-01", chart)
            self.assertEqual(chart["2026-12-01"], (2.0, 30.0))

    def test_a_query_containing_a_comma_survives(self):
        # A comma in the query would split the row into two columns if
        # the CSV were written by hand, and the analyser would read
        # garbage without complaining.
        with tempfile.TemporaryDirectory() as d:
            folder = Path(d)
            self._export(folder)
            texts = [q[0] for q in analyse.read_queries(folder)]
            self.assertIn("best budget nas for home, 2026", texts)

    def test_the_theme_buckets_still_match(self):
        # The theme table is the output the decisions are made from, so
        # the exported queries have to land in the same buckets the
        # manual exports did.
        self.assertEqual(analyse.theme_for("how to reduce cloud spend"),
                         "cloud cost / spend")
        self.assertEqual(analyse.theme_for("cloud computing basics"), "other")


class Formatting(unittest.TestCase):
    """The numbers are written the way the Search Console UI writes them."""

    def test_ctr_is_a_percentage(self):
        self.assertEqual(fetch._fmt_ctr(0.036), "3.6%")
        self.assertEqual(fetch._fmt_ctr(0.075), "7.5%")
        self.assertEqual(fetch._fmt_ctr(0.0), "0%")

    def test_position_keeps_two_decimals_but_drops_trailing_zeros(self):
        self.assertEqual(fetch._fmt_pos(92.29), "92.29")
        self.assertEqual(fetch._fmt_pos(11.5), "11.5")
        self.assertEqual(fetch._fmt_pos(18.0), "18")

    def test_an_empty_response_writes_headers_and_nothing_else(self):
        with tempfile.TemporaryDirectory() as d:
            folder = Path(d)
            fetch.write_export(folder, [], [], [])
            self.assertEqual(analyse.read_queries(folder), [])
            text = (folder / "Queries.csv").read_text(encoding="utf-8")
            self.assertEqual(text.strip(),
                             "Top queries,Clicks,Impressions,CTR,Position")


if __name__ == "__main__":
    unittest.main(verbosity=2)
