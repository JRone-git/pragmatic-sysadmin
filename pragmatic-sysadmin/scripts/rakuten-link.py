#!/usr/bin/env python3
"""Build and verify Rakuten/Taobao affiliate links.

Rakuten affiliate links follow this format:

    https://click.linksynergy.com/fs-bin/click?id=<publisher-id>&offerid=<offer-id>.<link-id>&type=3&subid=0

The link-id is a Rakuten-side record, not the product ID. A registered ID
points at the product; an unregistered ID falls back to the Taobao Global
storefront (still attributed, still paid). Taobao does not support deep
linking through Rakuten.

Workflow:

    python3 scripts/rakuten-link.py build <link-id>
    python3 scripts/rakuten-link.py resolve "<url>"
"""

from __future__ import annotations

import argparse
import re
import sys
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG = ROOT / "catalog" / "affiliates.json"

PUBLISHER_ID = "9bfb/6Q9Df4"
OFFER_ID = "2095036"


def load_taobao() -> dict:
    import json

    data = json.loads(CONFIG.read_text(encoding="utf-8"))
    taobao = data.get("taobao")
    if not taobao:
        sys.exit("No 'taobao' entry in catalog/affiliates.json")
    return taobao


def build(link_id: str) -> str:
    publisher = urllib.parse.quote(PUBLISHER_ID, safe="")
    offerid = f"{OFFER_ID}.{link_id}"
    qs = (
        f"id={publisher}&offerid={urllib.parse.quote(offerid)}"
        f"&type=3&subid=0"
    )
    return f"https://click.linksynergy.com/fs-bin/click?{qs}"


def resolve(url: str) -> None:
    import http.client
    import ssl

    parsed = urllib.parse.urlparse(url)
    qs = urllib.parse.parse_qs(parsed.query)

    offerid = qs.get("offerid", [""])[0]
    m = re.search(r"\.(\d+)$", offerid)
    link_id = m.group(1) if m else "unknown"

    print(f"Rakuten link ID: {link_id}")
    print(f"Destination: {parsed.scheme}://{parsed.netloc}{parsed.path}")
    print("Note: follow the redirect chain in a browser to see the final itemId/pid.")


def cmd_build(args: argparse.Namespace) -> int:
    print(build(args.link_id))
    return 0


def cmd_resolve(args: argparse.Namespace) -> int:
    resolve(args.url)
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="Rakuten affiliate link builder")
    sub = ap.add_subparsers(dest="cmd", required=True)

    b = sub.add_parser("build", help="build a tracked Rakuten link from a link ID")
    b.add_argument("link_id")
    b.set_defaults(func=cmd_build)

    r = sub.add_parser("resolve", help="show link ID inside a Rakuten URL")
    r.add_argument("url")
    r.set_defaults(func=cmd_resolve)

    args = ap.parse_args()
    return args.func(args)


if __name__ == "__main__":
    sys.exit(main())