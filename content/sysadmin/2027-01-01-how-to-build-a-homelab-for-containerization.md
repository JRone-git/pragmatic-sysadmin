---
title: "How to Build a Homelab for Containerization (2026 Edition)"
date: 2027-01-01
draft: false
description: "Build a containerization homelab on one cheap mini PC: hardware sizing, Docker Compose layout, reverse proxy with TLS, when to graduate to K3s, and the mistakes that cost me weekends. Real costs included."
tags: ["homelab", "docker", "containers", "self-hosted", "kubernetes", "devops"]
categories: ["System administration"]
author: "Pragmatic Sysadmin"
ShowToc: true
canonicalUrl: "https://pragmaticsysadmin.help/sysadmin/2027-01-01-how-to-build-a-homelab-for-containerization/"
faq:
  - question: "How much RAM do I need for a containerization homelab?"
    answer: "16 GB runs 10-15 lightweight containers comfortably. 32 GB lets you add a K3s node and monitoring without swapping. Containers share the host kernel, so they are far lighter than VMs — you do not need the 64 GB a VM lab would want."
  - question: "Should I use Docker or Podman for a homelab?"
    answer: "Start with Docker and Docker Compose. Every tutorial, every compose file you find online, and every tool assumes it. Podman is a fine drop-in replacement later (podman-compose works for most stacks), but the ecosystem friction is not worth it on day one."
  - question: "When should I move from Docker Compose to Kubernetes?"
    answer: "When you want to learn Kubernetes itself, not before. If your goal is running services, Compose handles a single-box lab indefinitely. A single-node K3s cluster on the same hardware is the gentle on-ramp when that day comes."
---

Every job posting says "containerization experience required." The cheapest place to get it is a $150 mini PC in your closet — not a $200/month cloud bill, and not a production cluster you can break.

This is the guide I wish I'd had: one machine, Docker Compose first, Kubernetes later, with the actual layout and commands I use on my own lab today.

<!--more-->

## What you're actually building

A containerization homelab is simpler than a VM lab. You need exactly one Linux box running:

- **Docker Engine + Compose** — your container runtime and the file format that describes your stacks
- **A reverse proxy** — one entry point that routes hostnames to containers and handles HTTPS
- **A backup job** — for the Docker volumes, which is where your data actually lives

That's the whole architecture. Everything else (monitoring, K3s, a registry) is optional seasoning you add once the base works.

The point of building it this way: the skills stack in the order employers care about. Docker Compose files are production artifacts now — half the self-hosted world ships one.

## Hardware: one box is enough

Containers share the host kernel, so they're dramatically lighter than VMs. That changes the math:

| Component | Minimum | What I'd buy |
|---|---|---|
| CPU | 4 cores | 6 cores (used Ryzen 5 / i5 mini PC) |
| RAM | 16 GB | 32 GB if K3s is in your future |
| Storage | 256 GB SSD | 1 TB NVMe |
| Network | Gigabit Ethernet | Gigabit Ethernet (wired, always) |

A used Dell OptiPlex micro or Lenovo ThinkCentre Tiny from eBay hits this spec for $120-200. The 32 GB RAM upgrade matters more than the CPU: swapping kills containerized databases faster than anything else.

Two things to skip on day one:

- **A second node.** A multi-node cluster teaches you distributed failure modes before you understand single-node basics. One machine, learn, expand later.
- **A NAS.** An external USB drive for backups covers a first lab. Buy the NAS when you feel the pain.

Electricity: a mini PC idles at 8-15 W, which is roughly €3-5/month where I live. A single cloud VM with the same RAM costs more than that per *week*.

## Base OS: boring is correct

Three viable choices, one recommendation:

- **Debian 12 (my pick)** — minimal, stable, the platform Docker's own docs quietly assume
- **Ubuntu Server 24.04 LTS** — same thing with more tutorials written for it
- **Proxmox VE** — only if you want VMs *alongside* containers; it adds a hypervisor you don't strictly need for a pure container lab

Install the OS, then Docker from Docker's official repository — never from the distro's `docker.io` package, which is chronically stale:

```bash
# Debian/Ubuntu, official repo
sudo apt-get update
sudo apt-get install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/debian/gpg \
  -o /etc/apt/keyrings/docker.asc
sudo echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] \
  https://download.docker.com/linux/debian $(. /etc/os-release && echo $VERSION_CODENAME) stable" \
  > /etc/apt/sources.list.d/docker.list
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

From here on, `docker compose` (the plugin) replaces the old `docker-compose` binary.

## The directory layout that saves you weekends

The single highest-leverage habit in a container lab: **every stack lives in its own directory with its own compose file.**

```
/opt/lab/
├── proxy/
│   └── compose.yaml        # the reverse proxy
├── monitoring/
│   └── compose.yaml        # prometheus, grafana
├── pihole/
│   └── compose.yaml        # ad blocking
└── _backups/
    └── restic.repo         # encrypted backup repo
```

Why this matters: a broken `docker compose pull` in one stack can't take down another. Rolling back a stack is `git checkout` in one directory. And six months later you can tell what something is by looking, instead of reverse-engineering your own setup like an archaeologist.

Put `/opt/lab` under git from day one. Not Docker Hub, not a registry — plain git holding your compose files and config. That repo *is* your lab's documentation.

## First stack: the reverse proxy

Deploy the proxy first, because every service after it gets a hostname and free HTTPS through it. Caddy is the pragmatic choice — automatic certificates from Let's Encrypt with a two-line config:

```yaml
# /opt/lab/proxy/compose.yaml
services:
  caddy:
    image: caddy:2
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile
      - caddy-data:/data
volumes:
  caddy-data:
```

```
# /opt/lab/proxy/Caddyfile
graf.lab.example.com {
    reverse_proxy grafana:3000
}
```

Point a wildcard DNS record (or DuckDNS subdomains if you don't own a domain) at the box, and adding a new service becomes two lines. Compare that to exposing ports everywhere and remembering that Grafana is on `:3000`, Pi-hole on `:8081`...

Note the pattern: containers are reachable by **name** on the shared Docker network, not by IP. This is the same service-discovery concept Kubernetes uses, in miniature.

## Second stack: something real

Deploy a service you'll actually use daily — Pi-hole, or Grafana + Prometheus watching the host. A real stack with real data teaches you the two things every containerized service depends on:

**Named volumes are your data.** The container is disposable; `caddy-data` above is not. When a service misbehaves, you delete the container and recreate it from the compose file — the volume keeps your data. This destroy-and-recreate loop *is* the containerization mindset.

**Environment goes in `.env`, committed with the directory.** Passwords and API keys go in `.env` (gitignored); everything else in the compose file (committed). The rule: a fresh clone of your lab repo plus your secrets file should be able to rebuild the whole machine.

## The backup job (set it up the same day)

The volume trick from above has a dark side: `docker volume rm` has no undo. So back up volumes before you experiment:

```bash
#!/bin/bash
# /opt/lab/_backups/backup.sh -- runs nightly via cron
for vol in $(docker volume ls -q); do
  docker run --rm \
    -v "$vol":/data:ro \
    -v /opt/lab/_backups:/backup \
    alpine tar czf "/backup/${vol}-$(date +%F).tar.gz" -C /data .
done
```

That's the dumb version — five lines, no dependencies, easy to restore from (`tar xzf` into a fresh volume). Graduate to [restic](https://restic.net/) with encryption and off-site copies (Backblaze B2 free tier covers a small lab) once the dumb version has saved you once. It will.

## When to graduate to K3s

Deploy Kubernetes when you want to *learn Kubernetes*, not because your lab "needs" it. Compose runs a single-box lab forever without complaint.

The honest on-ramp, when the day comes:

1. Install [K3s](https://k3s.io/) on the same box — it's a single binary, and it includes an embedded containerd and a service load balancer
2. Re-run one non-critical stack as Kubernetes manifests (or convert the compose file with [kompose](https://kompose.io/))
3. Let Compose and K3s coexist for a month before migrating anything you depend on

What K3s teaches you that Compose can't: the deployment/replica reconciliation loop, rolling updates, and why the ecosystem is so desperate to hide YAML behind Helm. Those concepts transfer directly to every managed Kubernetes offering — which is the actual career value.

## Monthly cost, honestly

| Item | Cost | Notes |
|---|---|---|
| Used mini PC (one-time) | $120-200 | OptiPlex/ThinkCentre micro class |
| Electricity | €3-5/month | ~10-15 W idle, 24/7 |
| Domain | €1-2/month | Optional; DuckDNS is free |
| Off-site backup | ~€0-1/month | B2 free tier covers small labs |
| **Total, ongoing** | **€4-8/month** | vs. $48+/month for one comparable cloud VM |

## Mistakes I made so you don't have to

**Running everything on the default bridge network.** My first lab had seventeen containers on one flat network, and a buggy experiment could reach my database. One Docker network per stack (`docker network create pihole` takes five seconds) is the habit that fixes this.

**No resource limits.** One leaky container ate all RAM and the OOM killer took down Pi-hole — which took down DNS for the whole house. Add `mem_limit` and `cpus` to anything you didn't write yourself.

**Mounting `/var/run/docker.sock` into random images.** It's root access to your host, hand-delivered. If a container *really* needs it (Watchtower-class tools), think hard first.

**Skipping backups "because it's a lab."** See the tar script above. The first time a fat-fingered `volume rm` eats three weeks of Grafana history, you'll be glad the cron job was already running.

## Checklist

- [ ] One mini PC, wired Ethernet, Debian/Ubuntu installed
- [ ] Docker from the official repo, `docker compose` working
- [ ] `/opt/lab` in git, one directory per stack
- [ ] Reverse proxy deployed, HTTPS working
- [ ] One real service running with named volumes + `.env`
- [ ] Nightly volume backup cron job, restore tested once
- [ ] K3s deferred until you actually want to learn it

That's the whole lab. Build it in a weekend, break it on purpose a few times, and you'll walk into any containerization conversation knowing exactly how the machinery behaves — because you've run it, broken it, and fixed it yourself.

*Related reads:*
- *[Setting Up a Home Lab: A Beginner's Guide](/sysadmin/2025-10-29-setting-up-a-home-lab-a-beginner-s-guide/)*
- *[Kubernetes Without Jargon: Pods = Processes, Services = Stable Names](/sysadmin/kubernetes-without-jargon-pods-processes-services/)*
- *[Docker Compose Security Checklist](/sysadmin/2026-11-28-docker-compose-security-checklist/)*
- *[Self-Hosting Isn't Free: The Honest Cost of Running Your Own Server](/sysadmin/2026-09-10-self-hosting-isnt-free-honest-cost-running-own-server/)*
