# MoServer — Proxmox Node

MoServer is an [HP ProLiant MicroServer Gen10](../hardware/hp-microserver-gen10.md). It started as a dedicated TrueNAS host and now also runs the core "always-on" home services: DNS, remote access, monitoring, Home Assistant and the dashboard.

---

## Node Overview

| Property | Value |
|----------|-------|
| **Hostname** | MoServer |
| **Hardware** | HP ProLiant MicroServer Gen10 |
| **Hypervisor** | Proxmox VE 9.1 (cluster member) |
| **Network VLAN** | VLAN 20 (Homelab / Servers) |
| **Primary Role** | Storage + core home services |

---

## Hosted Guests

| ID | Service | Type | Purpose |
|----|---------|------|---------|
| 109 | [Homepage](../dashboards/homepage/README.md) | LXC | Homelab dashboard |
| 111 | [Uptime Kuma](../monitoring/README.md#uptime-kuma) | LXC | Service monitoring, alerts to Discord |
| 119 | [Home Assistant OS](../home-assistant/README.md) | VM | Home automation hub |
| 121 | [AdGuard Home](../networking/dns.md) | LXC | Network DNS / ad blocking |
| 122 | [TrueNAS](truenas.md) | VM | ZFS NAS with disk passthrough |
| 123 | [Tailscale](../networking/remote-access.md) | LXC | Remote access |
| 124 | family-apps | LXC (Docker) | Baby Buddy |
| 126 | [Fitness Hub](#fitness-hub) | LXC (Docker) | Self-built training tracker |

---

## Fitness Hub

A **self-built** powerlifting / training app that works as a companion to the Hevy workout app.

| Component | Tech |
|-----------|------|
| API + worker | FastAPI (Python), built locally |
| Web UI | Built locally |
| Database | Postgres 16 |
| Dashboards | Grafana |

Integrations:
- **Home Assistant** shows rotating squat/bench/deadlift PRs, the powerlifting total, bodyweight vs goal and weekly training volume on the smart displays.
- **n8n:** a weekly "Training summary" workflow is in discovery.

---

## Operations Notes

- MoServer runs DNS, remote access and monitoring, so it is **patched and rebooted last** among the hosts. Do it while at home.
- Home Assistant, family-apps and Fitness Hub are on the **daily backup audit**.
- Database containers (Postgres) are dumped before any image update. Never bump the major version tag in place.

---

## Fitness Hub (details)

A self-built companion to **Hevy**, focused on powerlifting.
- **Releases:** v0.1 to v0.12, built in phases. The app has more than 110 automated tests.
- **Training:** history, PRs, exercise analytics, squat/bench/deadlift totals with DOTS, meet planning (attempt planner, plate math, %/RPE tools), training blocks and weekly adherence.
- **Nutrition:**
  - pulls automatically from Cronometer's free tier, with rate-limit handling (backs off on HTTP 429);
  - an Apple Health Shortcut is a backup source;
  - rule-based daily and weekly reviews, plus coaching targets.
- **Mealie:** weekly meal-plan drafts and recipe suggestions. Nothing is written back to Mealie until a draft is accepted.
- **Home Assistant:**
  - about 43+ entities through **MQTT discovery**;
  - notification blueprints;
  - Assist custom sentences ("what's my total?");
  - a morning-briefing sensor;
  - a weigh-in number entity.
- **Grafana** runs under a Compose profile, using a read-only database role.
- **HTTPS:** Tailscale Serve in the container (tailnet only).
- **Backups:** an app DB dump nightly at 02:45, plus the `ha-nightly` Proxmox job and its off-node copy.

Lessons:
- Use `docker compose exec -T` when piping over SSH, or it eats stdin.
- Long SSH sessions can drop in the middle of a build. Run builds with `nohup` and a log file.
- Every test run that hits Cronometer counts against its rate limit, so avoid repeated live pulls.

## family-apps

CT 124 runs **Baby Buddy** in Docker (SQLite). It replaced a phone baby-tracker app:
- the old app's history (about 1,500 feedings and 1,300 diaper changes) was imported with an idempotent script;
- a snapshot was taken before the import.

Home Assistant drives it through the Baby Buddy integration. See [Home Assistant → Family](../home-assistant/README.md#family-baby-buddy).

Import lesson: on a re-run, PowerShell's `Invoke-RestMethod` silently converted ISO date strings into local times. The importer's duplicate check missed them and created duplicate records. The fix was a dedupe script, plus parsing JSON with dates kept as strings.

## Capacity

MoServer has **16 GB RAM**, the tightest of the three nodes. TrueNAS alone wants 8 GB with ballooning off. See [Proxmox → Incidents](proxmox.md#incidents) for the out-of-memory event that followed overcommitting it.
