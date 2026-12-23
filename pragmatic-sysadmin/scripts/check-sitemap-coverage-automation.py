#!/usr/bin/env python3
"""Audit sitemap coverage against the built site.

Checks that every indexable page in public/ is in sitemap.xml.
Optionally regenerates catalog/sitemap-extra.yaml with missing pages.
"""

from __future__ import annotations

import argparse
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
SITEMAP = PUBLIC / "sitemap.xml"
EXTRA_YAML = ROOT / "catalog" / "sitemap-extra.yaml"
BASE = "https://pragmaticsysadmin.help/"

EXCLUDED = {
    "/404.html": "404 handler",
    "/newsletter/thank-you/": "post-signup confirmation",
    "/isanpaiva.html": "Father's Day card (iframe only)",
    "/google258c5541cd373164.html": "Search Console verification file",
    "/posts/5-conversations-aging-parent-online-safety/google258c5541cd373164.html": (
        "Search Console verification file"
    ),
}

STATIC_PATHS = {"/cheat-sheet.html", "/melody-mixer.html"}


def url_for(path: Path) -> str:
    rel = path.relative_to(PUBLIC).as_posix()
    if rel == "index.html":
        return BASE
    if rel.endswith("/index.html"):
        return BASE + rel[: -len("index.html")]
    return BASE + rel


def site_root_path(url: str) -> str:
    if not url.startswith(BASE):
        return ""
    rest = url[len(BASE):]
    if rest == "":
        return "/"
    # Don't add trailing slash to .html files
    if rest.endswith(".html"):
        return "/" + rest
    return "/" + rest.rstrip("/") + "/"


def read_sitemap_urls() -> set[str]:
    if not SITEMAP.exists():
        return set()

    urls: set[str] = set()
    pending = [SITEMAP]
    visited: set[Path] = set()

    while pending:
        sitemap = pending.pop()
        if sitemap in visited:
            continue
        visited.add(sitemap)

        root = ET.parse(sitemap).getroot()
        kind = root.tag.rsplit("}", 1)[-1]
        locs = [
            node.text.strip()
            for node in root.iter()
            if node.tag.rsplit("}", 1)[-1] == "loc" and node.text
        ]

        if kind == "sitemapindex":
            for loc in locs:
                if loc.startswith(BASE):
                    child = PUBLIC / loc[len(BASE):]
                    try:
                        child.resolve().relative_to(PUBLIC.resolve())
                    except ValueError:
                        child = None
                else:
                    child = None

                if child and child.is_file():
                    pending.append(child)
                else:
                    urls.add(loc)
        elif kind == "urlset":
            urls.update(locs)
        else:
            raise ValueError(f"Unexpected sitemap root element: {root.tag}")

    return urls


def find_indexable_pages() -> list[tuple[str, Path]]:
    pages: list[tuple[str, Path]] = []
    if not PUBLIC.is_dir():
        return pages

    title_re = re.compile(r"<title[^>]*>(.*?)</title>", re.I | re.S)
    robots_re = re.compile(
        r'<meta[^>]*name=[\'"]?robots[\'"]?[^>]*content=[\'"]?([^\'">]*)', re.I
    )
    canonical_re = re.compile(
        r'<link[^>]*rel=[\'"]?canonical[\'"]?[^>]*href=[\'"]?([^\'">\s]+)', re.I
    )

    for path in sorted(PUBLIC.rglob("*.html")):
        url = url_for(path)
        rel = "/" + url[len(BASE):]

        if rel in EXCLUDED:
            continue

        head = path.read_text(encoding="utf-8", errors="replace")[:12000]

        if not title_re.search(head):
            continue

        if any("noindex" in r.lower() for r in robots_re.findall(head)):
            continue

        match = canonical_re.search(head)
        canon = match.group(1) if match else None
        if canon and canon.rstrip("/") != url.rstrip("/"):
            continue

        pages.append((url, path))

    return pages


def load_existing_extra() -> set[str]:
    if not EXTRA_YAML.exists():
        return set()
    text = EXTRA_YAML.read_text(encoding="utf-8")
    return set(re.findall(r'path:\s*"([^"]+)"', text))


def write_extra_yaml(new_paths: set[str]) -> None:
    existing = load_existing_extra()
    truly_new = sorted(new_paths - existing)
    if not truly_new:
        print("  No new paths to add to sitemap-extra.yaml")
        return

    with open(EXTRA_YAML, "a", encoding="utf-8") as f:
        f.write("\n  # Added by scripts/check-sitemap-coverage-automation.py\n")
        for path in truly_new:
            f.write(f"  - path: \"{path}\"\n")
            f.write("    changefreq: \"monthly\"\n")
            f.write("    priority: \"0.5\"\n")

    print(f"  Added {len(truly_new)} new path(s) to sitemap-extra.yaml:")
    for path in truly_new:
        print(f"    {path}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Audit sitemap coverage")
    parser.add_argument(
        "--regen",
        action="store_true",
        help="Regenerate catalog/sitemap-extra.yaml with missing pages",
    )
    args = parser.parse_args()

    sitemap_urls = read_sitemap_urls()
    pages = find_indexable_pages()

    print("sitemap coverage")
    print("-" * 62)
    print(f"  sitemap URLs      : {len(sitemap_urls)}")
    print(f"  indexable pages   : {len(pages)}")

    listed = set(sitemap_urls)
    missing = [(url, path) for url, path in pages if url not in listed]

    dangling = []
    for url in listed:
        rel = "/" + url[len(BASE):] if url.startswith(BASE) else ""
        if rel == "/":
            target = "index.html"
        elif rel.endswith("/"):
            target = rel + "index.html"
        else:
            target = rel
        full = PUBLIC / target.lstrip("/")
        if not full.exists():
            dangling.append(url)

    print(f"  missing from sitemap: {len(missing)}")
    print(f"  dangling URLs       : {len(dangling)}")
    print()

    ok = True

    if missing:
        ok = False
        print("FAIL: pages missing from sitemap.xml:")
        for url, path in missing:
            rel = path.relative_to(PUBLIC).as_posix()
            print(f"    {url}")
            print(f"      built at {rel}")
        print()
        print("  Fix: add these to catalog/sitemap-extra.yaml, or fix the")
        print("  sitemap template if Hugo's page collection should see them.")
        print()

        if args.regen:
            missing_paths = set()
            for url, _ in missing:
                p = site_root_path(url)
                if p:
                    missing_paths.add(p)
            for path in STATIC_PATHS:
                full = PUBLIC / path.lstrip("/")
                if full.exists():
                    url2 = BASE + path.lstrip("/")
                    if url2 not in listed:
                        missing_paths.add(path)
            write_extra_yaml(missing_paths)
        else:
            print("  Run with --regen to add them to catalog/sitemap-extra.yaml automatically.")

    if dangling:
        ok = False
        print(f"FAIL: {len(dangling)} sitemap URL(s) point at nothing:")
        for url in dangling:
            print(f"    {url}")

    if ok:
        print("PASS: every indexable page is in sitemap.xml.")
        return 0

    return 1


if __name__ == "__main__":
    sys.exit(main())
