#!/usr/bin/env python3
"""Fetch Search Console performance data into analytics/inbox/.

Search Console's "Performance on Search" data used to arrive as a manual
CSV export that the site owner uploaded by hand. The newest one covered
2026-06-26 to 2026-08-15, which meant every decision after that -- the
whole cloud-cost cluster, Buddy, the sitemap fix -- was made without a
measurement.

This pulls the same numbers from the API instead, using the service
account the deploy job already has, and writes them in the folder layout
scripts/analyse-gsc-exports.py expects. The deploy job then runs that
script over the result, so the last 90 days of search performance is in
the build log after every deploy.

Only the three files the analyser reads are written: Queries.csv, Pages.csv
and Chart.csv.

Usage:
    GSC_SA_JSON=... python3 scripts/fetch-gsc-performance.py [--days 90]

Authentication is shared with scripts/submit-searchconsole.py, which has
the service-account OAuth already working in CI.
"""

from __future__ import annotations

import argparse
import csv
import importlib.util
import io
import json
import os
import sys
import urllib.parse
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INBOX = ROOT / "analytics" / "inbox"
SITE_URL = "https://pragmaticsysadmin.help/"


def _load_sc():
    """Load submit-searchconsole.py so the OAuth code is not written twice."""
    path = ROOT / "scripts" / "submit-searchconsole.py"
    spec = importlib.util.spec_from_file_location("submit_searchconsole", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def query_performance(token: str, sc, start: str, end: str, dimension: str) -> list[dict]:
    """One dimension of the Search Analytics API."""
    site = urllib.parse.quote(SITE_URL, safe="")
    url = (
        f"https://searchconsole.googleapis.com/webmasters/v3/sites/{site}"
        "/searchAnalytics/query"
    )
    status, body = sc.api("POST", url, token, {
        "startDate": start,
        "endDate": end,
        "dimensions": [dimension],
        "rowLimit": 25000,
        "dataState": "final",
    })
    if status != 200:
        raise RuntimeError(f"searchAnalytics/{dimension} failed: {status} {body}")
    return body.get("rows") or []


def _fmt_ctr(ctr) -> str:
    """CTR the way the Search Console UI writes it: "3.6%", "0%". """
    try:
        value = float(ctr)
    except (TypeError, ValueError):
        return ""
    if not value:
        return "0%"
    return f"{value * 100:.2f}".rstrip("0").rstrip(".") + "%"


def _fmt_pos(position) -> str:
    """Average position, with the trailing zeros trimmed like the UI."""
    try:
        value = float(position)
    except (TypeError, ValueError):
        return ""
    return f"{value:.2f}".rstrip("0").rstrip(".")


def _csv(header: list[str], rows: list[tuple]) -> str:
    """Render one CSV. csv.writer handles the quoting a query needs.

    A query like "cloud cost, aws vs azure" contains a comma. Written by
    hand it would split into two columns and the analyser would read
    garbage -- silently, because the row would still parse.
    """
    buf = io.StringIO()
    writer = csv.writer(buf, lineterminator="\n")
    writer.writerow(header)
    for key, clicks, impressions, ctr, position in rows:
        writer.writerow([
            key,
            int(clicks or 0),
            int(impressions or 0),
            _fmt_ctr(ctr),
            _fmt_pos(position),
        ])
    return buf.getvalue()


def _to_rows(api_rows: list[dict]) -> list[tuple]:
    out = []
    for row in api_rows:
        keys = row.get("keys") or []
        if not keys:
            continue
        out.append(
            (
                str(keys[0]),
                row.get("clicks", 0),
                row.get("impressions", 0),
                row.get("ctr", 0),
                row.get("position", 0),
            )
        )
    return out

def write_export(folder: Path, queries: list[dict], pages: list[dict], chart: list[dict]) -> None:
    """Write the three CSVs the analysis script reads."""
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "Queries.csv").write_text(
        _csv(["Top queries", "Clicks", "Impressions", "CTR", "Position"], _to_rows(queries)),
        encoding="utf-8",
    )
    (folder / "Pages.csv").write_text(
        _csv(["Top pages", "Clicks", "Impressions", "CTR", "Position"], _to_rows(pages)),
        encoding="utf-8",
    )
    (folder / "Chart.csv").write_text(
        _csv(["Date", "Clicks", "Impressions", "CTR", "Position"], _to_rows(chart)),
        encoding="utf-8",
    )


def main() -> int:
    parser = argparse.ArgumentParser(description="Fetch Search Console performance data.")
    parser.add_argument("--days", type=int, default=90,
                        help="how many days of performance data to pull")
    parser.add_argument("--out", default=None,
                        help="folder to write into (default: analytics/inbox/gsc-export-<today>)")
    args = parser.parse_args()

    raw = os.environ.get("GSC_SA_JSON", "")
    if not raw:
        print("GSC_SA_JSON not set -- Search Console export skipped.")
        return 0

    try:
        sa = json.loads(raw)
        sc = _load_sc()
        token = sc.access_token(sa)
    except SystemExit as e:
        return int(e.code or 2)
    except Exception as e:
        print(f"Search Console auth failed: {e}", file=sys.stderr)
        return 1

    today = date.today()
    start = (today - timedelta(days=args.days)).isoformat()
    end = today.isoformat()

    try:
        queries = query_performance(token, sc, start, end, "query")
        pages = query_performance(token, sc, start, end, "page")
        chart = query_performance(token, sc, start, end, "date")
    except Exception as e:
        print(f"Search Console query failed: {e}", file=sys.stderr)
        return 1

    folder = Path(args.out) if args.out else INBOX / f"gsc-export-{today.isoformat()}"
    write_export(folder, queries, pages, chart)
    total_impr = sum(int(r.get("impressions", 0)) for r in queries)
    total_clicks = sum(int(r.get("clicks", 0)) for r in queries)
    try:
        shown = folder.relative_to(ROOT)
    except ValueError:
        shown = folder
    print(f"Search Console export written to {shown}")
    print(f"  {start} -> {end}")
    print(f"  {len(queries)} queries, {len(pages)} pages, {len(chart)} days")
    print(f"  {total_impr} impressions, {total_clicks} clicks")
    return 0


if __name__ == "__main__":
    sys.exit(main())
