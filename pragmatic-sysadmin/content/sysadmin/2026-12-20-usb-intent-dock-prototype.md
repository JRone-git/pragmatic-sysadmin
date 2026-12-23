---
title: "Why Does Plugging in a USB Device Still Feel Like 2005? (And Should I Fix It?)"
date: 2026-12-20
draft: false
description: "A prototype for a context-aware USB action menu that reads VID:PID and device class, then offers 2–3 quick actions tailored to the device you just plugged in — phone, gamepad, flash drive, or microcontroller."
tags: ["usb", "prototype", "automation", "hardware", "sysadmin"]
categories: ["Guides", "Sysadmin"]
showToc: true
topics: ["usb", "automation", "prototype", "hardware"]
---

> **TL;DR:** Plug in a phone → you want photos. Plug in a gamepad → you want your profile. Plug in a flash drive → you want a backup prompt. Built-in OS AutoPlay stopped evolving years ago. I built a tiny prototype called **USB Intent Dock** that reads a device's VID:PID and shows context-aware quick actions. Before I spend more evenings on it — is this actually useful? Vote below.

## The Hook: Everyday Friction

Every tinkerer and PC user recognizes these scenarios:

* **Plug in a phone** → you just want to pull the new photos.
* **Plug in a gamepad or racing wheel** → you want your profile and calibration ready.
* **Plug in a flash drive or an ESP32/Pico** → you want a backup prompt or a serial monitor.
* **Plug in any USB device** → you get a generic AutoPlay dialog that leaves you halfway there.

OS-level AutoPlay hasn't meaningfully evolved in years. It treats most USB devices the same way, even though the *intent* behind plugging them in is completely different.

## The Concept: USB Intent Dock

**USB Intent Dock** is a lightweight, local-first USB action menu. Instead of generic OS dialogs, it detects what you just plugged in and offers the 2–3 actions you actually want for *that* device.

It reads a plugged-in device's `VID:PID` / device class and shows context-aware quick actions:

| Device | Example Actions |
|--------|----------------|
| Android phone (MTP) | Import new photos, open DCIM folder, transfer files |
| Gamepad / Racing wheel (HID) | Load profile, open calibration, launch game |
| Flash drive (Mass Storage) | Open folder, trigger quick backup, eject safely |
| ESP32 / Pico (Serial) | Open serial monitor, launch flashing tool, open workspace |

## How the Prototype Works

The pipeline is modular:

```
watcher (listens) → core (matches rules) → actions (runs scripts) → ui (displays menu)
```

* **Watcher** — OS-native USB hotplug listener. Detects attach/detach events and extracts VID:PID, device class, and serial.
* **Core** — Rule engine that matches device identifiers against configured profiles and selects 2–3 relevant actions.
* **Actions** — Standalone scripts/plugins (photo import, profile launcher, serial monitor, backup trigger).
* **UI** — Lightweight popup overlay near the tray or cursor with keyboard-first navigation (1/2/3 hotkeys + Esc).

### Testing Strategy: Mock vs. Real Hardware

The core rule engine and action matching are tested with **mock USB events** — easy to run in Docker and CI without touching live hardware. The real USB watcher and UI overlay run natively on the host.

* **Docker / CI:** Use the mock watcher to feed simulated USB attach/detach events into `core/` and verify rule matching and action triggers.
* **Native Host:** Run the real watcher and UI overlay directly on your machine (Windows or Linux) to test actual hotplug latency and OS permissions.

See the [GitHub repository](https://github.com/JRone-git/pragmatic-sysadmin/tree/main/usb-intent-dock) for the full prototype.

## Honest Limitations

### iOS / iPhone
Apple's USB data restrictions and trust prompts prevent seamless plug-and-play automation compared to Android MTP.

### Gamepads & Racing Wheels
Not all devices behave cleanly as standard HID. Some require vendor background services or virtual drivers outside the prototype's scope.

### Security
`VID:PID` is not trust — it can be spoofed (BadUSB). This tool is designed strictly as an **interactive menu**. It will never execute commands silently without explicit user confirmation.

## The Poll

### Before I spend more evenings on this — is this actually useful?

> This prototype solves one of my own small annoyances. I don't want to build a "solution looking for a problem," so let's decide together: should I push this further, or leave it as a fun weekend experiment?

**Poll options (pick one):**

* 🟢 **I'd actually use this** — solves a real annoyance (phone, gamepad, flash drive, or serial boards).
* 🟡 **Interesting, but…** — I'm skeptical about security, background processes, or driver quirks.
* 🔴 **Not needed** — built-in OS tools or doing it manually is good enough.

**Optional follow-up (comments or form):**

> *Which USB device annoys you the most, and what single action would you want triggered when you plug it in?*

---
