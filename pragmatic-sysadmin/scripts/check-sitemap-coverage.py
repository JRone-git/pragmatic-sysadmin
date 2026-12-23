#!/usr/bin/env python3
"""Check that every indexable page on the site is reachable via sitemap.xml.

Run against a built site:

    hugo --minify --buildFuture --environment production --cleanDestinationDir
    python3 scripts/check-sitemap-coverage.py

Why this exists
---------------
Google finds pages through the sitemap. A page that renders, says
"index, follow", and points its canonical at itself is a page Google is
explicitly allowed to index -- so it belongs in the sitemap.

For a long time that was not true here. /buddy/ (the flagship app), the
homepage, /start-here/, /newsletter/ and /newsletter/archive/ were all
rendered and indexable, and not one of them was in sitemap.xml. Two
different things hid them at the same time:

  * "build: list: false" in the front matter keeps a page out of Hugo's
    .Data.Pages collection.
  * A static file (static/buddy/) is not a Hugo page at all, so it never
    enters any page collection.

Nothing errored, nothing looked broken, and a browser showed every page
perfectly. Google just never heard of them. The sitemap is multilingual,
so sitemap.xml is an index; coverage checks must also read its child sitemaps.

Exit code 0 means the sitemap covers the site. 1 means it does not.
"""

from __future__ import annotations

import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

BASE = "https://pragmaticsysadmin.help/"
PUBLIC = Path("public")

# A build that produced fewer pages than this is not the site.
MIN_PAGES = 200

# Rendered, indexable, and deliberately kept out of search results.
# Every entry needs a reason, or it is a mistake waiting to happen.
# Keys are site-root relative paths.
EXCLUDED = {
    "/404.html": "404 handler -- Google wants these out of the sitemap",
    "/newsletter/thank-you/": "post-signup confirmation, nothing to search for",
    "/isanpaiva.html": "Father's Day card, only ever shown inside an iframe",
    "/google258c5541cd373164.html": "Search Console verification file",
    "/posts/5-conversations-aging-parent-online-safety/google258c5541cd373164.html":
        "Search Console verification file",
}

# Quote characters are matched as \x22 and \x27 so the patterns below
# stay readable and do not fight with the quotes around them.
Q = r'[\x22\x27]'

ROBOTS = re.compile(
    r"<meta[^>]*name=" + Q + r"?robots" + Q + r"?[^>]*content=" + Q + r"?([^\x22\x27>]*)", re.I)
ROBOTS_REV = re.compile(
    r"<meta[^>]*content=" + Q + r"?([^\x22\x27>]*)" + Q + r"?[^>]*name=" + Q + r"?robots", re.I)
CANONICAL = re.compile(
    r"<link[^>]*rel=" + Q + r"?canonical" + Q + r"?[^>]*href=" + Q + r"?([^\x22\x27>\s]+)", re.I)
TITLE = re.compile(r"<title[^>]*>(.*?)</title>", re.I | re.S)


def robots_of(head: str) -> list[str]:
    """Every robots meta tag on the page, in document order.

    Google honours the most restrictive tag when a page carries several,
    so one "noindex" anywhere in the head is enough to keep the page out
    of the index. That is exactly how the tag and category pages are
    kept out of the sitemap.
    """
    return [f.strip().lower() for f in ROBOTS.findall(head) + ROBOTS_REV.findall(head)]


def url_for(path: Path) -> str:
    rel = path.relative_to(PUBLIC).as_posix()
    if rel == "index.html":
        return BASE
    if rel.endswith("/index.html"):
        return BASE + rel[: -len("index.html")]
    return BASE + rel


def file_for(url: str) -> str | None:
    """The built file a sitemap URL should point at, or None if it cannot."""
    if not url.startswith(BASE):
        return None
    rest = url[len(BASE):]
    if rest == "":
        rest = "index.html"
    elif rest.endswith("/"):
        rest += "index.html"
    return rest


def read_sitemap_urls(sitemap_path: Path) -> set[str]:
    """Read page URLs from a sitemap or recursively from its sitemap index."""
    listed: set[str] = set()
    pending = [sitemap_path]
    visited: set[Path] = set()

    while pending:
        path = pending.pop()
        if path in visited:
            continue
        visited.add(path)

        root = ET.parse(path).getroot()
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
                    # Keep unresolved child sitemap URLs visible to the
                    # dangling-URL check below.
                    listed.add(loc)
        elif kind == "urlset":
            listed.update(locs)
        else:
            raise ValueError(f"Unexpected sitemap root element: {root.tag}")

    return listed


def main() -> int:
    sitemap_path = PUBLIC / "sitemap.xml"
    if not sitemap_path.exists():
        print("FAIL: public/sitemap.xml not found -- build the site first.")
        return 1

    listed = read_sitemap_urls(sitemap_path)
    locs = sorted(listed)

    pages = sorted(PUBLIC.rglob("*.html"))
    if not pages:
        print("FAIL: no built pages found in public/ -- build the site first.")
        return 1

    # The site builds to roughly 600 pages. A build that comes out with a
    # handful is not the site -- it is a site without its theme, and every
    # check that follows would pass over the wreckage.
    if len(pages) < MIN_PAGES:
        print(f"FAIL: only {len(pages)} page(s) were built. This site has hundreds.")
        print("      themes/PaperMod is a git submodule: without it most pages")
        print("      do not build, and a check that runs over the leftovers")
        print("      proves nothing. Check out the submodules and build again.")
        return 1

    indexable: list[tuple[str, Path, str | None]] = []
    counts = {"noindex": 0, "alias": 0, "notitle": 0, "excluded": 0}
    excluded_seen: set[str] = set()

    for path in pages:
        url = url_for(path)
        # Site-root relative URL path, so the EXCLUDED keys read the same
        # way a visitor would type them.
        rel = "/" + url[len(BASE):]

        if rel in EXCLUDED:
            counts["excluded"] += 1
            excluded_seen.add(rel)
            continue

        head = path.read_text(encoding="utf-8", errors="replace")[:12000]

        if not TITLE.search(head):
            # Verification files and stubs -- not real pages.
            counts["notitle"] += 1
            continue

        if any("noindex" in r for r in robots_of(head)):
            counts["noindex"] += 1
            continue

        match = CANONICAL.search(head)
        canon = match.group(1) if match else None
        if canon and canon.rstrip("/") != url.rstrip("/"):
            # An alias: the canonical points somewhere else, so this URL is
            # a duplicate that Google has been told to ignore.
            counts["alias"] += 1
            continue

        indexable.append((url, path, canon))

    print("sitemap coverage")
    print("-" * 62)
    print(f"  sitemap URLs          : {len(locs)}")
    print(f"  indexable pages       : {len(indexable)}")
    print(f"  noindex (skipped)     : {counts['noindex']}")
    print(f"  alias/duplicate       : {counts['alias']}")
    print(f"  no <title> (skipped)  : {counts['notitle']}")
    print(f"  excluded on purpose   : {counts['excluded']}")
    print()

    for rel, reason in sorted(EXCLUDED.items()):
        if rel in excluded_seen:
            print(f"  excluded  {rel}")
            print(f"            {reason}")
    if excluded_seen:
        print()

    if not indexable:
        print("FAIL: not a single page is indexable.")
        print("      Build with --environment production. Without it every page")
        print("      carries 'noindex, nofollow' and this check means nothing.")
        return 1

    missing = [(u, p, c) for u, p, c in indexable if u not in listed]

    dangling = []
    for loc in locs:
        target = file_for(loc)
        if target is None or not (PUBLIC / target).exists():
            dangling.append(loc)

    ok = True
    if missing:
        ok = False
        print(f"FAIL: {len(missing)} indexable page(s) missing from sitemap.xml:")
        for url, path, canon in missing:
            rel = path.relative_to(PUBLIC).as_posix()
            note = "" if canon else "   <- no canonical tag, add one too"
            print(f"     {url}")
            print(f"       built at {rel}{note}")
        print()
        print("  Fix: if Hugo's page collection cannot see the page, add it to")
        print("  catalog/sitemap-extra.yaml. Otherwise the sitemap template")
        print("  already covers it and the page is missing for another reason.")

    if dangling:
        ok = False
        print(f"FAIL: {len(dangling)} sitemap URL(s) point at nothing:")
        for loc in dangling:
            print(f"     {loc}")

    if ok:
        print("PASS: every indexable page is in sitemap.xml,")
        print("      and every sitemap URL resolves to a real page.")
        return 0

    return 1


if __name__ == "__main__":
    sys.exit(main())
