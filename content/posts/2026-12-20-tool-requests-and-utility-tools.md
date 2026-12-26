---
title: "Tool Requests & Utility Posts"
date: 2026-12-20
draft: false
description: "Single-file utility tools & reader requests — shifting from pure diaries to high-utility, searchable posts that solve one concrete annoyance with one local file, no SaaS, no Docker stacks, no heavy dependencies."
---
# Tool Requests & Utility Posts

Welcome to **Pragmatic Sysadmin** — your local-first blog built on Hugo + PaperMod, hosted on GitHub Pages. This site moved from pure diaries into high-utility, searchable posts that solve one concrete everyday annoyance with a single readable, local file. No SaaS, no bloated Docker stacks, no heavy dependencies.

## How It Works

Every post lives in `content/posts/` as a plain Markdown file with frontmatter describing its problem, behavior, key features, and tags. New tool requests come in via **GitHub Issues → New Tool Request**, which opens a lightweight form (no email collected). Requests land in `promotion/queue/`, where the nightly promotion engine processes them.

## Four Core Tool Concepts

### 1. `tidyphotos.py` — Photo Folder Cleanup & Duplicate Separation
- **Problem:** IMG_ / PXL_ camera and phone exports mixed with duplicate copies.
- **Behavior:** Reads capture dates (EXIF, falling back to filename/timestamp), sorts into `YYYY/YYYY-MM/`, moves SHA-256 duplicates into a separate folder rather than deleting them.
- **Key feature:** `--dry-run` mode previews all changes before moving files.

### 2. `pdfdiet.py` — Local PDF Shrinker & Merger
- **Problem:** Privacy risk of uploading sensitive PDFs (bank statements, contracts, applications) to random online compression sites.
- **Behavior:** Local wrapper around Ghostscript or qpdf to merge and compress PDFs with presets (email, print, archive).
- **Key feature:** Files never leave the local machine.

### 3. `diskclean.sh` — Safe "Show First" Disk Cleaner
- **Problem:** Risk of blindly running `rm -rf` or aggressive cache wipes when Linux storage fills up.
- **Behavior:** Scans common space hogs (logs, caches, large old files, Docker leftovers), displays estimated reclaimable space, and prompts `[y/N]` per category before deleting.
- **Key feature:** Transparency before removal.

### 4. `netcheck.sh` — One-Page Network Diagnostics
- **Problem:** Vague "my internet drops" reports that are hard to debug or send to an ISP.
- **Behavior:** Checks gateway reachability, DNS resolution, external connectivity, packet loss, and latency in one pass, outputting a compact `.txt` or `.csv` report.
- **Key feature:** Ready to attach to personal notes or support tickets.

## Blogging & Feedback Loop

- All posts are searchable via Hugo's built-in index.
- New tool requests go through **GitHub Issues** with a dedicated form template (`.github/ISSUE_TEMPLATE/tool-request.yml`).
- Styling uses PaperMod theme with custom CSS in `assets/css/extended/tool-request.css` so light and dark modes match automatically.

{{ partial "tool-request.html" . }}

[Request a new tool →](https://github.com/JRone-git/pragmatic-sysadmin/issues/new?template=tool-request.yml&title=Tool+request%3A)
