---
title: "One Cross-Platform Bash + rsync Script for Home Network Backups"
date: 2026-12-17
draft: false
description: "Automate home network backups across Linux, macOS, and Windows/WSL with a single OS-aware Bash and rsync script—complete with lock protection, free-space checks, and alerts."
tags: ["rsync", "bash", "backups", "linux", "macos", "wsl", "homelab"]
categories: ["Guides", "Sysadmin"]
showToc: true
topics: ["rsync", "bash", "backups", "homelab"]
---

> **TL;DR:** `rsync` is battle-tested, fast, and already in your toolkit, but naive `cron` + `rsync` one-liners break silently when a NAS share isn't mounted, a disk fills up, or you move between Linux, macOS, and Windows/WSL. This single OS-aware Bash script handles lockfiles, free-space checks, logging, and native alerts across platforms.

## Why Most Home Backup Scripts Fail Quietly

If you run enough home machines—a Linux desktop, a macOS laptop, a secondary workstation, or a WSL2 setup—back-ups tend to fail in two annoying ways:

1. **The silent failure:** Your NAS or external drive isn't mounted when `cron` fires. If you don't check, `rsync` either errors out into `/dev/null` or—worse—writes files onto the mountpoint directory on your local root drive.
2. **The cross-platform snag:** A script written on Linux often assumes GNU `df -BG`, `flock`, or `notify-send`. Move it to macOS or Windows (via WSL2 or Git Bash) and small differences trip you up.

A pragmatic backup script should be boring, predictable, and easy to inspect when something goes wrong.

## The Cross-Platform Backup Script

Save the script below as `~/bin/backup-nas.sh` (or `~/.local/bin/backup-nas.sh`). It detects **Linux**, **macOS (`Darwin`)**, and **Windows/WSL**, uses an atomic `mkdir` lock with stale-PID cleanup, checks free space before copying, and supports `--dry-run` testing.

```bash
#!/usr/bin/env bash
set -euo pipefail

# === DETECT OS ===
OS_TYPE="$(uname -s)"
IS_WSL=0
if [[ "$OS_TYPE" == "Linux" ]] && grep -qiE "(microsoft|wsl)" /proc/version 2>/dev/null; then
  IS_WSL=1
fi

# === CONFIGURATION (OS-AWARE DEFAULTS) ===
case "$OS_TYPE" in
  Darwin)
    SOURCE_DIR="${SOURCE_DIR:-$HOME/Documents/}"
    DEST_DIR="${DEST_DIR:-/Volumes/NAS/backups/$(scutil --get LocalHostName 2>/dev/null || hostname -s)/}"
    LOG_FILE="${LOG_FILE:-$HOME/Library/Logs/rsync-backup.log}"
    LOCK_DIR="${LOCK_DIR:-/tmp/rsync-backup.lock.d}"
    ;;
  Linux)
    SOURCE_DIR="${SOURCE_DIR:-$HOME/Documents/}"
    if [[ "$IS_WSL" -eq 1 ]]; then
      DEST_DIR="${DEST_DIR:-/mnt/nas/backups/$(hostname)/}"
    else
      DEST_DIR="${DEST_DIR:-/mnt/nas/backups/$(hostname)/}"
    fi
    LOG_FILE="${LOG_FILE:-$HOME/.local/log/rsync-backup.log}"
    LOCK_DIR="${LOCK_DIR:-/tmp/rsync-backup.lock.d}"
    ;;
  MINGW*|MSYS*|CYGWIN*)
    SOURCE_DIR="${SOURCE_DIR:-$USERPROFILE/Documents/}"
    DEST_DIR="${DEST_DIR:-/c/Backups/NAS/${COMPUTERNAME:-$(hostname)}/}"
    LOG_FILE="${LOG_FILE:-$HOME/rsync-backup.log}"
    LOCK_DIR="${LOCK_DIR:-/tmp/rsync-backup.lock.d}"
    ;;
  *)
    echo "[ERROR] Unsupported OS: $OS_TYPE" >&2
    exit 1
    ;;
esac

MIN_FREE_GB="${MIN_FREE_GB:-10}"

# Optional: pass --dry-run as first argument
DRY_RUN=""
if [[ "${1:-}" == "--dry-run" ]]; then
  DRY_RUN="--dry-run"
  echo "[INFO] Running in DRY-RUN mode (no files will be modified)."
fi

# === PREP & ATOMIC LOCK (PORTABLE ACROSS LINUX & MACOS) ===
mkdir -p "$(dirname "$LOG_FILE")"

if ! mkdir "$LOCK_DIR" 2>/dev/null; then
  # Check if lock is stale (PID dead)
  if [[ -f "$LOCK_DIR/pid" ]] && ! kill -0 "$(cat "$LOCK_DIR/pid")" 2>/dev/null; then
    rm -rf "$LOCK_DIR"
    mkdir "$LOCK_DIR"
  else
    echo "$(date -u +"%Y-%m-%dT%H:%M:%SZ") [WARN] Backup already running. Exiting." | tee -a "$LOG_FILE"
    exit 0
  fi
fi
echo "$$" > "$LOCK_DIR/pid"
trap 'rm -rf "$LOCK_DIR"' EXIT

log() {
  echo "$(date -u +"%Y-%m-%dT%H:%M:%SZ") [$OS_TYPE] $*" | tee -a "$LOG_FILE"
}

notify() {
  local title="$1"
  local msg="$2"

  case "$OS_TYPE" in
    Darwin)
      osascript -e "display notification \"$msg\" with title \"$title\"" 2>/dev/null || true
      ;;
    Linux)
      if [[ "$IS_WSL" -eq 1 ]] && command -v powershell.exe >/dev/null 2>&1; then
        powershell.exe -NoProfile -Command "[System.Reflection.Assembly]::LoadWithPartialName('System.Windows.Forms') | Out-Null; [System.Windows.Forms.MessageBox]::Show('$msg','$title')" 2>/dev/null || true
      elif command -v notify-send >/dev/null 2>&1; then
        notify-send "$title" "$msg" 2>/dev/null || true
      fi
      ;;
    MINGW*|MSYS*|CYGWIN*)
      if command -v powershell.exe >/dev/null 2>&1; then
        powershell.exe -NoProfile -Command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.MessageBox]::Show('$msg','$title')" 2>/dev/null || true
      fi
      ;;
  esac
}

get_free_gb() {
  local path="$1"
  if [[ "$OS_TYPE" == "Darwin" ]]; then
    df -g "$path" | awk 'NR==2 {print int($4)}'
  else
    df -BG "$path" | awk 'NR==2 {gsub("G",""); print int($4)}'
  fi
}

# === CHECK DESTINATION & FREE SPACE ===
if [[ ! -d "$DEST_DIR" ]]; then
  log "[ERROR] Destination '$DEST_DIR' not mounted or unreachable."
  notify "Backup Failed" "Destination $DEST_DIR is unreachable."
  exit 1
fi

FREE_GB="$(get_free_gb "$DEST_DIR")"
if (( FREE_GB < MIN_FREE_GB )); then
  log "[ERROR] Low disk space on destination: ${FREE_GB}GB free (minimum:${MIN_FREE_GB}GB)."
  notify "Backup Aborted" "Only ${FREE_GB}GB free on $DEST_DIR."
  exit 1
fi

# === RSYNC FLAGS (OS-TUNED) ===
RSYNC_OPTS=(-avh --delete --stats)
if [[ "$OS_TYPE" == "Darwin" ]]; then
  # Keep flags compatible with stock macOS rsync
  :
fi

if [[ -n "$DRY_RUN" ]]; then
  RSYNC_OPTS+=("$DRY_RUN")
fi

# === RUN RSYNC ===
log "[INFO] Starting backup: '$SOURCE_DIR' -> '$DEST_DIR' (Free:${FREE_GB}GB)"

if rsync "${RSYNC_OPTS[@]}" \
  --exclude='*.tmp' \
  --exclude='.DS_Store' \
  --exclude='.cache/' \
  --exclude='node_modules/' \
  "$SOURCE_DIR" "$DEST_DIR" >> "$LOG_FILE" 2>&1; then
  log "[OK] Backup completed successfully."
else
  EXIT_CODE=$?
  log "[ERROR] rsync failed with exit code $EXIT_CODE."
  notify "Backup Failed" "rsync exited with code $EXIT_CODE. Check $LOG_FILE"
  exit "$EXIT_CODE"
fi

## Step-by-Step Setup

### 1. Make It Executable and Test with `--dry-run`

Always run a dry run first so you see what gets copied or deleted before touching real backup data:

```bash
chmod +x ~/bin/backup-nas.sh
SOURCE_DIR="$HOME/Documents/" DEST_DIR="/tmp/test-nas-backup/" ~/bin/backup-nas.sh --dry-run
```

Notice how you can override `SOURCE_DIR` and `DEST_DIR` right on the command line without editing the script.

### 2. Pay Attention to Trailing Slashes

In `rsync`, a trailing slash on the source directory means *"copy the contents of this directory"*, not *"create a subdirectory with this name inside the destination"*:

* `"$HOME/Documents/"` → copies files inside `Documents` into `DEST_DIR`.
* `"$HOME/Documents"` → creates `DEST_DIR/Documents/...`.

Keep the trailing slash consistent so you don't end up with nested `Documents/Documents/` paths over time.

### 3. Schedule It with `cron`

Open your user crontab:

```bash
crontab -e
```

Add a daily schedule (for example, `02:30` every morning):

```cron
30 2 * * * /home/youruser/bin/backup-nas.sh
```

> **Tip:** Cron runs with a minimal `PATH`. If `rsync` or helper tools live in `/opt/homebrew/bin` or `~/bin`, either set `PATH` at the top of your crontab or use full paths inside your configuration.

## Practical Gotchas & Tweaks

* **Be careful with `--delete`:** Mirroring deletions keeps your backup tidy, but if you accidentally delete an important file and the backup runs before you notice, it will be removed from the destination too. If you want point-in-time history, look into `rsync --link-dest` or a snapshot tool alongside this script.
* **Check mount assumptions:** Verifying `[ -d "$DEST_DIR" ]` catches unmounted shares, though if a network share mounts *inside* a local folder that still exists on disk, consider checking a marker file (like `.nas-mounted`) inside `$DEST_DIR`.
* **Add webhook/push alerts if headless:** Desktop notifications work great on interactive sessions, while headless servers benefit from a `curl` call to a self-hosted alert endpoint or `ntfy` topic inside `notify()`.

---

## Wrap-Up

You don't need a heavy backup agent for straightforward home-network folder syncing. A small, readable Bash script around `rsync` gives you full transparency, easy debugging via plain log files, and one consistent workflow across your machines.