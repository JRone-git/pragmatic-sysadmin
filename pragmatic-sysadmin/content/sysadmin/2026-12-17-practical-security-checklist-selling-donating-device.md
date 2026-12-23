---
title: "Practical Security Checklist Before Selling or Donating an Old Laptop or Phone"
date: 2026-12-17
draft: false
description: "Don't just hit factory reset. Follow this practical, step-by-step checklist to properly wipe your data, unlink accounts, and protect your privacy before handing off an old device."
tags: ["security", "privacy", "checklist", "caregivers", "diy"]
categories: ["Guides", "Home IT"]
draft: false
showToc: true
topics: ["security", "privacy", "checklist"]
---

> **TL;DR:** A standard factory reset often isn't enough—especially on older drives or when accounts remain linked. Walk through these phases in order to make sure your data stays yours and the next owner gets a clean, usable device.

## Why a Quick Factory Reset Isn't Enough

I've watched someone donate a laptop and forget to sign out of Chrome. The next owner had access to their Gmail, password manager vault, and tax documents before the drive had cooled down. A factory reset deletes your user profile, but it doesn't always overwrite the underlying sectors, and it never unlinks your iCloud or Google account for you.

Two main risks:

1. **Recoverable data.** On an unencrypted HDD, deleting a file only marks the space as "free." Recovery tools can pull it back for weeks. Even on some older SSDs, a quick format leaves fragments behind.
2. **Activation locks and lingering access.** iCloud, Google Factory Reset Protection (FRP), BitLocker recovery keys, saved browser sessions, and authenticator apps all survive a naive wipe unless you remove them first.

This guide is for everyday users, family caregivers, and home IT helpers. No advanced tools required.

---

## Phase 1: Back Up & Transfer What Matters

Before you destroy anything, make sure you actually have it.

- [ ] **Back up personal files.** Photos, documents, desktop, downloads. Copy them to an external drive, your home server, or cloud storage you control.
- [ ] **Verify your backup.** Open a few files from the destination. Never assume a copy succeeded just because the progress bar finished.
- [ ] **Export browser bookmarks and check saved passwords.** Sync them to your password manager rather than relying on the device's browser profile.
- [ ] **Save local-only app data.** WhatsApp/Signal chat backups, game saves, offline notes—anything that lives only on this device.

If you're retiring an older machine to a home server, see my guide on automating backups with a simple Bash script and `rsync`.

---

## Phase 2: Migrate 2FA & Unlink Accounts (The Step Most People Miss)

Do this *before* you wipe. Once the device is gone, recovering a locked account is a weekend-long support ticket.

- [ ] **Transfer Two-Factor Authentication (2FA) apps.** Authy, Google Authenticator, Aegis—move them to your new phone first. If you wipe the old device first, those codes are gone with it.
- [ ] **Deauthorize software licenses.** Adobe, Microsoft Office, iTunes, anything with seat limits.
- [ ] **Sign out of every major account manually:**

| Device | What to do |
|--------|------------|
| **iPhone / iPad** | Disable *Find My*, sign out of Apple Account / iCloud |
| **Android** | Remove your Google account (prevents Factory Reset Protection lock for the next owner) |
| **Windows / macOS** | Sign out of Microsoft/Apple accounts, OneDrive/iCloud, messaging apps |

- [ ] **Revoke device access** from your Google, Apple, or Microsoft security dashboard in a browser. See the device listed? Remove it.

## Phase 3: Remove Physical Traces

Data isn't only on the disk.

- [ ] **Pop out SIM cards and eSIM profiles.** Remove physical SIM; delete eSIM profile in settings.
- [ ] **Remove microSD / SD cards** and any hidden USB receiver dongles (wireless mouse/keyboard).
- [ ] **Inspect for physical labels.** Sticky notes with passwords, asset tags, personal contact stickers—take them off.

---

## Phase 4: Properly Wipe the Storage

### Phones & Tablets (iOS / Android)

Modern phones are encrypted by default. A factory reset destroys the encryption key, which makes the data effectively unrecoverable—but only if you actually do the full erase, not just "restore settings."

1. Verify device encryption is enabled (older Android devices sometimes ship with it off).
2. Perform the full **Erase All Content and Settings** (iOS) or **Factory Data Reset** (Android).
3. Reboot to the welcome ("Hello" / setup) screen. If it asks for your password or Apple/Google ID, you missed Phase 2.

### Windows Laptops & PCs

**If the drive is encrypted (BitLocker / Device Encryption):**
- Use *Reset this PC* → *Remove everything* → *Change settings* → enable **Clean data**. This overwrites free space, not just file pointers.

**If using an unencrypted HDD (older laptops):**
- A "quick format" is not enough. Use a bootable wipe tool like **ShredOS**, or at minimum the Windows clean option that performs a full overwrite pass.

**For SSDs:**
- Use the manufacturer's **Secure Erase** tool (BIOS/UEFI or bootable USB). Repeatedly overwriting SSD sectors wears out the drive and may not reach over-provisioned blocks.

### macOS & Linux

**macOS:**
- Apple Silicon / T2 Macs: *Erase All Content and Settings* in System Settings.
- Older Intel Macs: Disk Utility via Recovery Mode, then erase the internal volume.

**Linux:**
- Boot from a Live USB.
- HDDs: `shred -n 1 -v /dev/sdX` (one overwrite pass is enough for modern drives).
- SSDs/NVMe: `blkdiscard /dev/nvme0n1` or `nvme format /dev/nvme0n1 --ses=1`.
- Optionally reinstall a clean OS (Linux Mint or Zorin OS) if you're donating to someone who needs a working computer.

---

## Phase 5: Final Sanity Check (Ready for the Next Owner)

- [ ] **Power it on and check the welcome screen.** It should ask for language/region—not your password or Apple/Google ID.
- [ ] **Wipe down the device physically.** Microfiber cloth, gently clean keyboard and ports.
- [ ] **Include the right charger.** Or clearly note what's missing if you're selling locally.
- [ ] **Save a transfer note** if selling or donating to a charity or school. "Wiped on [date], no accounts linked."

---

## FAQ / Quick Troubleshooting

**"I already donated it without signing out—what now?"**
- Sign into your Google, Apple, or Microsoft account from another device and remove the old device from the trusted list. Change your password just in case.

**"The laptop won't even boot. How do I wipe the drive?"**
- Remove the HDD/SSD and connect it via a cheap USB-to-SATA adapter to another PC to wipe it. If the drive is physically dead, destroy the platters (HDD) or flash chips (SSD)—drilling through the NAND chips works, and it's faster than you think.

---

## Ready to Complete the Checklist?

Bookmark this page for your next upgrade. If you're helping a parent or relative hand off their old phone, walk them through Phase 2 together—it's the step almost everyone skips.

**Related Guides:**
- [Build Your Own Cloud](/meta/build-your-own-free-cloud-home-server-guide/) — if you're keeping data local instead of in the cloud
- [The Friday Backup Audit](/sysadmin/2025-12-12-the-friday-backup-audit-because-hope-is-not-a-strategy.md/) — because backups only count if you test them