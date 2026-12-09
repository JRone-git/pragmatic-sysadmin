---
title: "A Chromebook versus a Raspberry Pi for a private file server"
date: 2026-12-08
draft: false
description: "The Chromebook has USB 3 and no Ethernet. The Pi has Ethernet and no USB 3. Each is bad at the opposite end of the same pipe, and one of them can be fixed for about $28."
tags: ["homelab", "self-hosted", "diy", "chromebook", "raspberry-pi"]
categories: ["System administration"]
author: "Pragmatic Sysadmin"
showToc: false
reviewed: true
no_publish: true
aiAssisted: true
blogforge:
  provider: assistant
  model: "MiniMax-M3"
  generated_at: "2026-12-08T20:45:00Z"
  attempts: 1
  style_score: 100
  topic: "Comparing a Mr. Chrome OS Chromebook with a Raspberry Pi for a self-hosted file server"
---

The Chromebook has USB 3. The Raspberry Pi has an Ethernet port.

The Chromebook has no Ethernet port. The Raspberry Pi has no USB 3.

That sounds like a tidy little trade-off until you notice what it means. Each machine is missing exactly the thing the other one has, and for a file server those are the two ends of the same pipe. One end is the network, and one end is the disk. Neither box is good at both.

I have both. The Chromebook is running Debian with File Browser on it right now. The Pi is the alternative I keep coming back to, because it was supposed to be the cheaper answer and it still mostly is.

<!--more-->

## The two boxes, side by side

| | Acer Chromebook Spin 11 (R751T) | Raspberry Pi 3 Model B+ |
|---|---|---|
| CPU | Celeron N3450 quad-core, or N3350 dual-core | BCM2837B0, 1.4 GHz quad-core |
| RAM | 4 or 8 GB LPDDR4, soldered | 1 GB |
| Storage | 32 or 64 GB eMMC | microSD only |
| USB | 2x USB-C (USB 3.1 Gen 1, 5 Gbps) + 2x USB-A 3.0 | 4x USB 2.0 |
| Network | 2x2 802.11ac Wi-Fi, **no Ethernet** | Gigabit Ethernet, max 300 Mbps |
| Screen | 11.6" 1366x768 IPS touch | none |
| Battery | 4870 mAh, up to 10 hours | none |
| Price | already paid for | $35 at launch |

Specs are from Acer's own press release for the R751T, Raspberry Pi's product brief for the 3B+, and MrChromebox's supported-device list. All checked on 2026-12-08.

Two lines in that table decide the whole argument. The Chromebook's network is wireless and the Pi's disk is USB 2.0.

## What the Pi 3B+ cannot do

The Pi 3B+ has a Gigabit Ethernet port. It reaches that over USB 2.0, so the real ceiling is 300 Mbps rather than a full gigabit, but a wired 300 Mbps is still a wired 300 Mbps.

Its four USB ports are all USB 2.0. There is no USB 3.0 controller on the board. That is not a software setting or a hub limitation; the silicon isn't there.

So plug a USB 3.0 SSD into a Pi 3B+ and it still runs at USB 2.0 speed, where the link caps at 60 MB/s on paper. Plug the same drive into the Chromebook's USB-A port and it runs over USB 3.0 instead, a link ten times faster on paper. Your disk is the faster half of the pipe on the machine with no network port.

That's the half the Pi can't fix. The fix is a newer board, and at 4 GB of RAM a Pi 4 is $60 while a Pi 5 is $70. At that point you've spent more than the Chromebook cost you, and you haven't bought a screen, a keyboard or a battery.

## What it costs to turn a Chromebook into a server

Here's the part that isn't in the spec sheet. You don't install Linux on a Chromebook. You take ChromeOS away.

MrChromebox maintains custom firmware for a few hundred ChromeOS devices. The route is: enable Developer Mode, which **wipes all user data** on the device; lift the hardware write-protect; then run the firmware utility script.

```bash
# Flashes the firmware. Option 1 in the menu is RW_LEGACY, which keeps
# ChromeOS and lets you boot Linux from a USB stick instead.
curl -LOf https://mrchromebox.tech/firmware-util.sh && sudo bash firmware-util.sh
```

Then pick a firmware type. RW_LEGACY keeps ChromeOS and lets you boot Linux from a USB stick, which is reversible. UEFI Full ROM replaces ChromeOS outright and gives you better hardware support and a normal boot menu.

On the Spin 11 the write-protect is not a screw. It's the CR50 battery connector, so you either unplug the battery or use the SuzyQ hardware to lift it. Their own docs put the whole thing at 1 to 3 hours including the OS installation, and they say plainly that following a simplified YouTube guide "will only end in tears".

One more trap worth knowing before you buy anything: the supported-device list is organised by **board name**, not by model. Your board name is printed at the bottom of the Recovery Mode screen, and it's the first part of the hardware ID. I went looking for my model number and found nothing, because "R731" appears zero times in that list. The board names for the Spin 11 are ELECTRO and REEF, and both are supported.

If your Chromebook is managed by a school or a company, you can't enter Developer Mode at all.

## The $28 that fixes the Chromebook

Here's the bit that took me a while to see. The Spin 11 has **two USB-C ports and both of them are USB 3.1 Gen 1 with data**, up to 5 Gbps, with DisplayPort and charging as well. Acer's press release is explicit about that.

So the missing Ethernet port is a ten-dollar hole. Stick a USB-C gigabit Ethernet adapter into it and the Chromebook has everything the Pi has and more:

- USB 3.0 for the disk, at full speed
- a real gigabit network link, over USB 3.0 rather than USB 2.0, so you get the full 940 Mbps instead of the Pi's 300
- four times the RAM
- and a 4870 mAh battery, which means it rides through a power cut for a few minutes for free

The adapter I looked at was a StarTech USB-C to Gigabit Ethernet, Realtek RTL8153 chip, listed at $27.66 on 2026-12-08. Generic ones cost less. Either way, it is the cheapest part of the whole build.

## What I actually run on it

Debian, with File Browser on top. File Browser is a single Go binary with the embedded web app, it runs in Docker with a few lines of compose file, and it does one job: give you a web page with your files on it. It is the right size for this machine.

```yaml
# Mount the folder you want to serve, then point File Browser's scope at
# it in the admin panel. /srv is where the image expects to find it.
services:
  filebrowser:
    image: ghcr.io/skidoodle/filebrowser:latest
    container_name: filebrowser
    restart: unless-stopped
    ports:
      - "8080:8080"
    volumes:
      - ./share:/srv
      - ./db:/db
```

That's the honest part of this post. I run it, it works, and it is the only thing I need. But I haven't benchmarked it, and I won't pretend otherwise. What I'd measure, and haven't:

- the network link between the Chromebook and a wired client, to find out what the Wi-Fi gives me in this room rather than on paper
- a 1 GB write to the USB 3.0 drive, to confirm the disk side is at USB 3 speed and not something worse
- the same two tests on the Pi, with the USB 2.0 drive it will always have

```bash
# The network side. Run this on the machine serving the files, then run
# the client from a wired machine -- that is the number your users feel.
iperf3 -s
iperf3 -c 192.168.1.50
```

```bash
# The disk side. One GB written straight through to the USB drive, with
# a flush so the number includes the drive and not the page cache.
dd if=/dev/zero of=/mnt/usb3test.bin bs=1M count=1024 conv=fdatasync
rm /mnt/usb3test.bin
```

Until I have those numbers, the honest claim is narrower than the one I'd like to make: the Chromebook has the faster disk and the Pi has the faster network, and an adapter gives you both on the Chromebook.

## Which one should you buy

If you're starting from nothing and your budget is the deciding factor, the Pi 3B+ is still remarkable value. It launched at $35, it's in production until at least January 2030, and the memory-price rises that pushed the Pi 5 past $45 left the 3B+ alone, because it uses older LPDDR2 they have in stock. Used boards go for about $35.

But if you already own a Chromebook, the question is different, and the answer is easier than I expected it to be. Don't buy a Pi. Buy the $28 adapter, and you have a machine with more memory, a faster disk, a faster network and a built-in UPS.

If you want the simpler story instead of the cheaper one, [the honest guide to self-hosting at home](/meta/build-your-own-free-cloud-home-server-guide/) covers what to run once you have picked the box, and [the honest math of running your own server](/sysadmin/self-hosting-isnt-free-honest-cost-running-own-server/) is where I'd send you if the electricity bill is what's stopping you.

*A NAS needs a network port and a fast disk. Buy the one that has both, or the adapter that gives it to you.*
