#!/usr/bin/env python3
"""Tests for blogforge's publish path.

Run:  python3 scripts/test_blogforge_publish.py

`no_publish: true` is documented as "hold a post down regardless of its
date". The auto-publish cron honoured it. The promotion queue honoured
it. `blogforge publish --due` did not -- and that is the one command the
style guide tells a human to run.

It nearly did. Publishing a post with `publish --due` would also have
flipped a draft that was explicitly held down, because that draft was
hand-written and so never needed `reviewed: true` to be let through.

Kept deliberately small and dependency-free (stdlib unittest only).
"""

from __future__ import annotations

import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from blogforge import corpus, generator  # noqa: E402


def make_post(tmp: Path, name: str, front: dict) -> corpus.Post:
    """Write a post file and return the parsed Post for it."""
    lines = ["---"]
    for key, value in front.items():
        lines.append(f"{key}: {value}")
    lines += ["---", "", "Body.", ""]
    path = tmp / name
    path.write_text("\n".join(lines), encoding="utf-8")
    parsed, body, raw = corpus.split_front_matter(path.read_text(encoding="utf-8"))
    return corpus.Post(path=path, front=parsed, body=body, raw_front=raw, section="sysadmin")


class PublishDue(unittest.TestCase):
    """publish_due decides what goes live. These are the rules it must keep."""

    def _publish(self, post: corpus.Post) -> bool:
        """Run publish_due for one post. True means it went live."""
        generator.publish_due(posts=[post], when=date(2026, 12, 9))
        return not post.front.get("draft", False) or "draft: false" in post.path.read_text(
encoding="utf-8")

    def test_a_held_post_is_not_published(self):
        # The bug: `no_publish: true` was ignored here, so the one command
        # a human is told to run would flip a held post live.
        with tempfile.TemporaryDirectory() as d:
            post = make_post(
                Path(d),
                "held.md",
                {
                    "title": "Held",
                    "date": "2026-10-01",
                    "draft": "true",
                    "reviewed": "true",
                    "no_publish": "true",
                },
            )
            self.assertFalse(self._publish(post))
            self.assertIn("draft: true", post.path.read_text(encoding="utf-8"))

    def test_a_held_post_without_reviewed_is_not_published(self):
        # The case that nearly bit: hand-written, so the reviewed rule
        # would never have caught it either.
        with tempfile.TemporaryDirectory() as d:
            post = make_post(
                Path(d),
                "held2.md",
                {
                    "title": "Held and hand written",
                    "date": "2026-10-01",
                    "draft": "true",
                    "no_publish": "true",
                },
            )
            self.assertFalse(self._publish(post))

    def test_a_reviewed_ai_post_is_published(self):
        with tempfile.TemporaryDirectory() as d:
            post = make_post(
                Path(d),
                "reviewed.md",
                {
                    "title": "Reviewed",
                    "date": "2026-10-01",
                    "draft": "true",
                    "reviewed": "true",
                    "aiAssisted": "true",
                },
            )
            self.assertTrue(self._publish(post))

    def test_an_unreviewed_ai_post_is_not_published(self):
        with tempfile.TemporaryDirectory() as d:
            post = make_post(
                Path(d),
                "unreviewed.md",
                {
                    "title": "Unreviewed",
                    "date": "2026-10-01",
                    "draft": "true",
                    "aiAssisted": "true",
                },
            )
            self.assertFalse(self._publish(post))

    def test_a_hand_written_post_publishes_on_its_date(self):
        # The behaviour publish_due was built for. A hold must not
        # become a blanket refusal to publish anything.
        with tempfile.TemporaryDirectory() as d:
            post = make_post(
                Path(d),
                "handwritten.md",
                {
                    "title": "Hand written",
                    "date": "2026-10-01",
                    "draft": "true",
                },
            )
            self.assertTrue(self._publish(post))


if __name__ == "__main__":
    unittest.main(verbosity=2)
