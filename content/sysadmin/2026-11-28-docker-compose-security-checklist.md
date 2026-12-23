---
title: "Docker Compose Security Checklist: 10 Things to Fix Before You Deploy"
date: 2026-11-28T10:00:00Z
draft: false
description: "A practical, developer-focused checklist for securing Docker Compose files before they reach production. Pin images, drop capabilities, manage secrets, and isolate networks — without the sysadmin jargon."
tags: ["docker", "docker-compose", "security", "development", "container"]
categories: ["containers"]
aliases:
  - /posts/docker-compose-security-checklist/
ShowToc: true
TocOpen: false
---

# Docker Compose Security Checklist: 10 Things to Fix Before You Deploy

You don't need to be a sysadmin to write secure Docker Compose files. Most container security problems aren't sophisticated attacks — they're defaults left unchanged. `:latest` tags, root users, passwords in environment variables, ports open to the world. All fixable in ten minutes.

This is the checklist I run through before any Compose file leaves my laptop. It's written for developers and support folks who deploy containers, not for people who manage Kubernetes clusters for a living.

## 1. Pin every image version — never use `:latest`

This is the most common mistake, and the one that bites you at 2 AM when an upstream image changes and your container breaks.

```yaml
# Don't do this
image: nginx:latest
image: postgres:latest
image: redis:latest

# Do this
image: nginx:1.27-alpine
image: postgres:16-alpine
image: redis:7.2-alpine
```

Alpine variants are smaller and have fewer things to go wrong. Pin the major version you tested against, and update it deliberately — not automatically.
## 2. Set a restart policy on every service

If a container crashes and you haven't told Docker what to do, it stays stopped. For anything that should be running (databases, caches, message queues), set a policy:

```yaml
services:
  db:
    image: postgres:16-alpine
    restart: unless-stopped
  cache:
    image: redis:7.2-alpine
    restart: on-failure
```

- `unless-stopped` — restarts unless you explicitly stop it. Best for databases and caches.
- `on-failure` — restarts only if the container exits with a non-zero code. Good for worker jobs.
- `no` — the default. Don't use it for services that need to stay up.

For one-off jobs (migrations, backups), `no` is fine — you want them to run once and stop.

## 3. Run containers as a non-root user

By default, containers run as root. If an attacker escapes the container, they have root inside it. Most official images support running as a non-root user:

```yaml
services:
  app:
    image: node:20-alpine
    user: "1000:1000"
```

Check the image's documentation for the user it expects. Some images (like PostgreSQL) create a dedicated user — use that instead of inventing one.

If your app needs to write files (uploads, logs), make sure the host directory it writes to is owned by that same user, or you'll get permission errors.

## 4. Use a read-only root filesystem where possible

If your application doesn't need to write to its own filesystem, make it read-only. This stops an attacker from dropping malware or modifying your app code from inside the container:

```yaml
services:
  app:
    image: nginx:1.27-alpine
    read_only: true
    tmpfs:
      - /var/cache/nginx
      - /var/run
```

The `tmpfs` entries give the container writable memory for things it actually needs (cache, PID files) without writing to disk. If your app does need to write, mount a specific volume for that path instead of making the whole filesystem writable.
## 5. Drop Linux capabilities you don't need

Containers start with a set of Linux capabilities (special privileges). Most applications don't need any of them:

```yaml
services:
  app:
    image: myapp:1.0
    cap_drop:
      - ALL
    cap_add:
      - NET_BIND_SERVICE
```

- `cap_drop: [ALL]` removes everything.
- `cap_add` adds back only what you need. `NET_BIND_SERVICE` is common if your app listens on ports below 1024.

If you're not sure what your app needs, start with `cap_drop: [ALL]`, add capabilities one at a time, and test.

## 6. Secrets go in Docker Secrets, never in environment variables

Environment variables show up in `docker inspect`, in process lists, and in Docker Compose output. They're the wrong place for passwords and API keys:

```yaml
# Don't do this
services:
  app:
    environment:
      - DB_PASSWORD=supersecret123
      - API_KEY=sk-live-xxxxxxxxxxxx

# Do this
services:
  app:
    secrets:
      - db_password
      - api_key

secrets:
  db_password:
    file: ./secrets/db_password.txt
  api_key:
    file: ./secrets/api_key.txt
```

Create the files with your secrets in them, add them to `.gitignore`, and mount them via Docker Secrets. They appear as read-only files at `/run/secrets/` inside the container.

For local development without Docker Swarm, you can use a `.env` file (also in `.gitignore`) and reference it with `env_file`, but never commit real secrets to version control.

## 7. Limit exposed ports to what you actually need

Only publish ports that need to be reachable from outside the container. Internal services (databases, caches, message queues) should not be exposed to your host or the internet:

```yaml
services:
  web:
    image: nginx:1.27-alpine
    ports:
      - "8080:80"  # Published — needs to be reachable
  db:
    image: postgres:16-alpine
    ports: []       # Not published — only reachable from other containers
```

If your database is on the same Docker network as your web app, they can talk to each other without publishing the database port. This is one of the easiest wins — fewer open doors means fewer things to secure.

## 8. Set resource limits so one container can't starve the rest

A container with no limits can consume all CPU and memory on your host, taking down everything else running there:

```yaml
services:
  app:
    image: myapp:1.0
    deploy:
      resources:
        limits:
          cpus: "1.0"
          memory: 512M
        reservations:
          cpus: "0.25"
          memory: 128M
```

- `limits` — the hard ceiling. The container can't exceed this.
- `reservations` — guaranteed resources. Docker tries to ensure these are available.

Start conservative. You can always raise limits later; lowering them after you've deployed is harder because you'll have already experienced the outage.
## 9. Add healthchecks so Docker knows when something is broken

A container can be "running" but actually dead — stuck, crashed internally, or unable to serve requests. Healthchecks let Docker detect this:

```yaml
services:
  web:
    image: nginx:1.27-alpine
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
```

- `test` — the command Docker runs to check health.
- `interval` — how often to run it.
- `timeout` — how long to wait before considering the check failed.
- `retries` — how many consecutive failures before marking the container unhealthy.
- `start_period` — grace period while the app starts up.

If your app doesn't have a `/health` endpoint, use `pg_isready` for Postgres, `redis-cli ping` for Redis, or even a simple `curl -f http://localhost/`.

## 10. Isolate services on their own network

By default, all services in a Compose file share one network, so every container can talk to every other container. Put public-facing services and internal services on different networks:

```yaml
services:
  web:
    image: nginx:1.27-alpine
    networks:
      - frontend
  db:
    image: postgres:16-alpine
    networks:
      - backend

networks:
  frontend:
  backend:
```

Only `web` needs to be on `frontend` (so it can receive traffic). `db` stays on `backend`, where only `web` can reach it. If an attacker compromises `web`, they still can't directly talk to `db` — they'd have to pivot through the application layer first.

---

## Quick validation: run this before you deploy

Save this as a quick sanity check. Before you `docker compose up -d`, verify:

- [ ] No `:latest` tags
- [ ] Every service has a `restart` policy
- [ ] Services run as non-root where possible
- [ ] No passwords or API keys in environment variables
- [ ] Unused ports are not published
- [ ] Resource limits are set
- [ ] Healthchecks are defined
- [ ] Services are isolated by network where appropriate

If you can check all eight boxes, your Compose file is already more secure than most.

---

## What to read next

- *[Stop Doing Things Manually: 5 Scripts That'll Make You Look Like a Genius](/sysadmin/stop-doing-things-manually/)* — automation for the things you're doing by hand
- *[Zero Trust for Small Teams: Practical Steps](/sysadmin/zero-trust-small-teams-2026/)* — applying zero-trust thinking beyond containers
- *[Home Lab on a Budget: Gear That Actually Pays for Itself](/sysadmin/home-lab-on-a-budget-2026/)* — hardware that runs your containers without cloud bills

---

*This is an educational guide. I don't claim any of this makes your containers unhackable — it removes the obvious, preventable problems. The rest is up to you.*