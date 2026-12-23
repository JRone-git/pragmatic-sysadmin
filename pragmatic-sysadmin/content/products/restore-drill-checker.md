---
title: "Restore-Drill Checker Toolkit — Coming Soon"
date: 2026-11-20T18:00:00.000Z
description: "Automate weekly backup restore drills. Catch failed backups before they matter."
author: "Pragmatic Sysadmin"
---

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Restore-Drill Checker Toolkit",
  "description": "Automate weekly backup restore drills. Catch failed backups before they matter.",
  "brand": {
    "@type": "Brand",
    "name": "Pragmatic Sysadmin"
  },
  "offers": {
    "@type": "Offer",
    "price": "19.00",
    "priceCurrency": "USD",
    "availability": "https://schema.org/PreOrder"
  }
}
</script>

# Restore-Drill Checker Toolkit

**Coming soon — $19. One-time. You own it forever.**

![Restore-Drill Checker Toolkit](/images/restore-drill-checker-card.png)

> "We had backups. We just never tested them." — every sysadmin who got paged at 3 AM

You have backups. You have monitoring. You have a disaster recovery plan (somewhere). But when did you last **actually restore a backup and verify it works**?

The Restore-Drill Checker automates the one thing everyone skips: **weekly automated restore tests with pass/fail reporting.**

Every week it will:
- Spin up a temporary restore target (container/VM/disk image)
- Restore the latest backup from your actual storage (restic, borg, rsync, cloud)
- Run your custom verification queries (check tables, files, services, checksums)
- Report PASS/FAIL via webhook (Slack, Discord, Teams, email) and exit codes
- Clean up automatically — zero manual cleanup, zero ongoing cost

No SaaS. No dashboard you have to log into. Just scripts you own, running on your infrastructure, telling you *every week* whether your backups are actually restorable.

## What's in the box (planned)

- ✅ **restore-drill.sh** — main orchestrator: detects backup tool, provisions temp target, runs restore, verifies, reports
- ✅ **verify-scripts/** — pluggable verification templates (PostgreSQL, MySQL, file integrity, service health, custom SQL)
- ✅ **notifier.sh** — webhook sender for Slack/Discord/Teams/email with rich formatting
- ✅ **weekly-checklist.md** — printable one-page checklist for your Monday review
- ✅ **decision-tree.md** — what to do when a drill fails (investigate, re-backup, alert, escalate)

## Requirements (planned)

- Linux (Ubuntu 20.04+, Debian 11+, RHEL 8+)
- Bash 4.0+
- One of: restic, borg, rsync, or cloud CLI (aws, gcloud, az)
- Container runtime (podman/docker) or VM tooling (qemu) for temp targets

## How to get it when it's ready

<div style="text-align:center;margin:2rem 0;padding:2rem;background:#FDFAF4;border:2px solid #B7D4BE;border-radius:18px;">

**Expected price: $19 USD, one-time.**

You'll get:
- Instant download of the toolkit (MIT licensed)
- Free updates for life (same link)
- A 60-day no-questions refund if it doesn't help

<a href="https://formsubmit.co/pragmatic@pragmaticsysadmin.help" style="display:inline-block;background:#5a7a5e;color:white;padding:1.125rem 2.5rem;border-radius:999px;font-weight:700;font-size:1.1875rem;text-decoration:none;box-shadow:0 4px 14px rgba(95,122,94,0.25);" target="_blank" rel="noopener">🔔 Notify me when it's ready →</a>

</div>

## Why a waitlist?

I build tools I need myself, then package them. This toolkit is in my personal rotation now — once it's battle-tested across my servers and a few friend's setups, I'll publish it. The waitlist lets me gauge real demand before finalizing the scope.

If 50+ people sign up, I prioritize it. If not, I'll release a lighter free version instead.

## License & support

MIT licensed — use, modify, redistribute.

Bug reports or questions: pragmatic@pragmaticsysadmin.help

---

*Part of the [Pragmatic Sysadmin](https://pragmaticsysadmin.help) tool library — built to make sysadmins sleep better at night.*