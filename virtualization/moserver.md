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
