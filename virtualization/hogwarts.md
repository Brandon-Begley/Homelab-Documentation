# Hogwarts — Proxmox Node

Hogwarts hosts the media stack, the metrics stack and several Docker-based apps.

---

## Node Overview

| Property | Value |
|----------|-------|
| **Hostname** | hogwarts |
| **Hypervisor** | Proxmox VE 9.1 (cluster member) |
| **Network VLAN** | VLAN 20 (Homelab / Servers) |
| **Management Access** | Web UI over HTTPS |
| **Primary Role** | Media, metrics, Docker apps |
| **Monitoring** | node_exporter → Prometheus; Uptime Kuma; weekly update report |

---

## Hosted Guests

| ID | Service | Type | Purpose |
|----|---------|------|---------|
| 102 | [Tautulli](#tautulli) | LXC | Plex statistics |
| 105 | [plex](#plex-media-stack) | LXC (Docker) | Plex + *arr stack |
| 107 | [dockge](#dockge) | LXC (Docker) | UnPoller, SNMP exporter, Ryot |
| 108 | [Mealie](#mealie) | LXC | Recipe manager |
| 112 | [Grafana](../monitoring/README.md#prometheus--grafana) | LXC | Dashboards |
| 113 | [Prometheus](../monitoring/README.md#prometheus--grafana) | LXC | Metrics |
| 115 | modysseus | LXC | AI/LLM service (Odysseus) |
| 116 | PegaProx | LXC | Proxmox management UI |
| 127 | [Vaultwarden](#vaultwarden) | LXC (Docker) | Password manager |

---

## Service Details

### Plex Media Stack

The `plex` container runs Docker, managed with Dockge. Media libraries come from network storage.

| App | Purpose |
|-----|---------|
| Plex Media Server | Streaming |
| Sonarr / Radarr / Lidarr | TV, movie and music automation |
| Prowlarr | Indexer manager |
| Bazarr | Subtitles |
| Seerr | Media requests |
| qBittorrent | Download client, routed **through Gluetun** (VPN). If the VPN drops, qBittorrent loses connectivity, by design |

Key considerations:
- UID/GID alignment between the container and NAS shares
- Update gluetun and qBittorrent **together**; after updating, confirm qBittorrent's public IP is the VPN's
- Don't update Plex while someone is watching

**Integration fix (Dec 2026):** the Home Assistant Plex integration kept failing because the server still advertised an **old IP from before the VLAN migration**. It was re-added directly against the current address, and the stale entry was removed.

---

### Tautulli

Tautulli tracks Plex activity and history. It feeds:
- the Homepage Tautulli widget;
- Home Assistant sensors for the "now streaming" tile on the smart displays;
- the "Watch Next" rotating poster banner, filtered to movies and TV only. Title cards are drawn onto each poster server-side.

The container is still on **Debian 12**. A major OS upgrade is tracked separately from routine patching.

---

### Dockge

A second Dockge instance runs the monitoring exporters and one app:

| Stack | Purpose |
|-------|---------|
| unpoller | Exports UniFi metrics to Prometheus |
| snmp-exporter | UDM Pro interface counters (WAN throughput) |
| ryot + ryot-db (Postgres 18) | Media/life tracker |

---

### Mealie

[Mealie](https://mealie.io): self-hosted recipe manager and meal planner.

- **Native install** in the LXC (systemd service with a local PostgreSQL database), not Docker.
- **Home Assistant integration:** each meal type becomes a calendar, and each shopping list becomes a to-do list. Tonight's dinner shows on the family dashboards.
- **Fitness cookbook:** a script imported a high-protein cookbook: 30 recipes with batch quantities and full nutrition, 81 foods, tags and labels, a weekly meal plan and a matching shopping list.
  - The import is idempotent. Recipes it created are marked, so later updates never touch hand-entered recipes.
  - A `pg_dump` and a Mealie backup were taken before the import.
- [Fitness Hub](moserver.md#fitness-hub) reads recipes through its own API token to suggest meals.

---

### Vaultwarden

A self-hosted Bitwarden-compatible password manager. It is backed up and audited daily. A second instance runs on Death-Star (120), and consolidating the two is an open item.

CT 127 was built in December 2026 to replace a commercial password manager for the whole family. It holds everyone's passwords, so backups and HTTPS got more care here than anywhere else.

| Area | Design |
|------|--------|
| Container | Unprivileged Debian 13 LXC, Docker Compose. The app listens on localhost only |
| Admin panel | Turned off (no admin token is set) |
| HTTPS, remote | Tailscale Serve inside the container. Reachable from the tailnet only, with no port forwards |
| HTTPS, at home | Caddy on the container's LAN address serves the **same hostname**, using the certificate from Tailscale (a weekly cron renews it). An AdGuard rewrite points that hostname at the LAN address, so one URL works at home and away |
| Backups (3 layers) | 1. In the container: a SQLite `.backup` tarball every night at 02:30, keeping 14<br>2. Proxmox job `vaultwarden-nightly` at 03:15, keeping 7<br>3. Off-node: Hogwarts copies the newest dump to MoServer at 03:45, keeping 7 |

Gotcha: the Caddy bind depends on the container's reserved IP. If the reservation changes, Caddy won't start.


---

## Previously Documented Here

Earlier versions of this page listed **Home Assistant, Immich, Homepage, Tailscale, Pi-hole and Homelable** on Hogwarts. The live inventory (2026-12-16) shows:
- Home Assistant, Homepage and Tailscale on **MoServer**;
- Immich on **Death-Star**;
- **AdGuard Home** has replaced Pi-hole.

Homelable doesn't appear in the current cluster inventory.

---

## Networking

- Proxmox management traffic on VLAN 20
- Guests are bridged onto VLAN 20
- Prometheus scrapes node_exporter, UnPoller and the SNMP exporter
