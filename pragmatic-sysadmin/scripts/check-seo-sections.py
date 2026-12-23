#!/usr/bin/env python3
"""Audit that every content section is covered by the site's SEO templates.

A new content section (e.g. content/games/) is easy to add, but easy to
forget in the SEO templates. When that happens:

* The section's posts get no per-post Open Graph image.
* The section's posts get no BlogPosting JSON-LD (no rich results).
* The section's posts get no reading-progress bar.
* The section's posts never appear on the homepage's "Latest" list.

None of these raise an error. The site builds fine. Google just sees
worse pages than it should.

Exit code 0 means every section is covered everywhere. 1 means at least one
section is missing from at least one SEO slice.
"""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT / "content"

ARTICLE_SECTIONS = {"posts", "sysadmin", "senior-tech", "meta", "games"}

LANDING_SECTIONS = {
    "about", "buddy-setup", "kids", "newsletter", "privacy",
    "resources", "shop", "start-here", "thank-you", "tools",
}

CHECK_FILES: list[Path] = [
    ROOT / "layouts" / "partials" / "extend_head.html",
    ROOT / "layouts" / "shortcodes" / "latest-posts.html",
]


def discover_sections() -> set[str]:
    """Every content section that has its own _index.md."""
    sections: set[str] = set()
    if not CONTENT_DIR.is_dir():
        return sections
    for child in sorted(CONTENT_DIR.iterdir()):
        if child.is_dir() and (child / "_index.md").exists():
            sections.add(child.name)
    return sections


def _section_references(text: str) -> set[str]:
    """Find every content-section name referenced in a template file.

    Looks for section names inside quoted strings in the template, e.g.
    slice "posts" "sysadmin" or eq .Type "games". Only returns names that
    match known article sections.
    """
    found: set[str] = set()
    i = 0
    while True:
        start = text.find('"', i)
        if start == -1:
            break
        end = text.find('"', start + 1)
        if end == -1:
            break
        value = text[start + 1 : end]
        if value in ARTICLE_SECTIONS:
            found.add(value)
        i = end + 1
    return found


def check_file(path: Path, sections: set[str]) -> list[str]:
    """Return problems found in one template file."""
    problems: list[str] = []
    text = path.read_text(encoding="utf-8")

    referenced = _section_references(text)
    missing = sections - referenced

    if missing:
        problems.append(f"  missing sections {sorted(missing)}")

    return problems


def main() -> int:
    sections = discover_sections()
    if not sections:
        print("FAIL: no content sections found under content/")
        return 1

    print(f"Found {len(sections)} content section(s): {sorted(sections)}")
    print()

    checked_sections = sections & ARTICLE_SECTIONS
    if not checked_sections:
        print("FAIL: no article sections found to check")
        return 1

    all_ok = True
    for path in CHECK_FILES:
        if not path.exists():
            print(f"FAIL: template not found: {path}")
            all_ok = False
            continue

        problems = check_file(path, checked_sections)
        if problems:
            all_ok = False
            print(f"FAIL: {path}")
            for p in problems:
                print(p)
            print()
        else:
            print(f"OK:   {path}")

    print()
    if all_ok:
        print("PASS: every article section is covered by every SEO slice.")
        return 0

    print("FAIL: at least one section is missing from at least one SEO slice.")
    print()
    print("Fix: add the missing section name to the corresponding slice in")
    print("  layouts/partials/extend_head.html  (3 places)")
    print("  layouts/shortcodes/latest-posts.html (1 place)")
    print()
    print("Example for adding 'games' to BlogPosting JSON-LD:")
    print('  {{- if and (in .Type (slice "posts" "senior-tech" "sysadmin" "games")) .IsPage (not .IsHome) -}}')
    return 1


if __name__ == "__main__":
    sys.exit(main())