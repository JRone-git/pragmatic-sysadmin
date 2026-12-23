"""Auto-publish scheduled blog posts across all content sections.

Scans content/sysadmin, content/senior-tech, content/meta, content/posts, etc.
If date <= today and draft: true (and not blocked), flips draft: false.
Also runs OG image generation so social cards exist immediately.

Blocking: set `no_publish: true` in a post's frontmatter to hold it down
regardless of its date. The daily cron used to flip every dated draft to
live, which meant "take this post down" silently reversed itself the next
morning. `no_publish` is the explicit opt-out for that.

An AI-assisted post also needs `reviewed: true`. blogforge publish --due
enforces the same rule and the repo's own scheduler calls that function, so
there were two publish paths and only one of them honoured the trust rail.
This one runs on a cron. The linter already treats an unreviewed AI post
that is live as invalid.
"""

import os
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
CONTENT_DIR = REPO_ROOT / "content"
SECTIONS = ["sysadmin", "senior-tech", "meta", "posts"]

DATE_PATTERN = re.compile(r'^date:\s*["\']?([0-9]{4}-[0-9]{2}-[0-9]{2})', re.MULTILINE)
DRAFT_PATTERN = re.compile(r'^draft:\s*true\b', re.MULTILINE)
NO_PUBLISH_PATTERN = re.compile(r'^no_publish:\s*true\b', re.MULTILINE)
REVIEWED_PATTERN = re.compile(r'^reviewed:\s*true\b', re.MULTILINE)
AI_ASSISTED_PATTERN = re.compile(r'^aiAssisted:\s*true\b', re.MULTILINE)

now = datetime.now(timezone.utc).date()
published_count = 0

for section in SECTIONS:
    dir_path = CONTENT_DIR / section
    if not dir_path.is_dir():
        continue
    for path in dir_path.glob("*.md"):
        if path.name.startswith("_"):
            continue
        try:
            content = path.read_text(encoding="utf-8")
        except Exception:
            continue

        date_match = DATE_PATTERN.search(content)
        draft_match = DRAFT_PATTERN.search(content)

        # Explicit hold — `no_publish: true` keeps a post down even after its
        # date has passed. Checked before the date comparison so a held post
        # is never flipped to live.
        if NO_PUBLISH_PATTERN.search(content):
            print(f"Held (no_publish): {section}/{path.name}")
            continue

        # An AI-assisted post needs a human to have read it before it goes
        # live. A draft dated for the day it was written used to go out
        # that same morning, with nobody having opened it.
        if AI_ASSISTED_PATTERN.search(content) and not REVIEWED_PATTERN.search(content):
            print(f"Held (not reviewed): {section}/{path.name}")
            continue

        if date_match and draft_match:
            try:
                post_date = datetime.strptime(date_match.group(1), "%Y-%m-%d").date()
            except ValueError:
                continue

            if post_date <= now:
                new_content = DRAFT_PATTERN.sub("draft: false", content, count=1)
                path.write_text(new_content, encoding="utf-8")
                print(f"Published: {section}/{path.name} (date: {post_date})")
                published_count += 1

print(f"Total posts flipped to live: {published_count}")

# Generate any missing OG images if posts were published
if published_count > 0:
    og_script = REPO_ROOT / "scripts" / "generate-og-images.py"
    if og_script.exists():
        print("Regenerating OpenGraph social images...")
        subprocess.run([sys.executable, str(og_script)], check=False)

    llms_script = REPO_ROOT / "scripts" / "build_llms_txt.py"
    if llms_script.exists():
        print("Regenerating llms.txt & llms-full.txt...")
        subprocess.run([sys.executable, str(llms_script)], check=False)


