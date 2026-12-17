# Docker

> Docker runs **inside LXC containers**, with stacks managed by [Dockge](https://github.com/louislam/dockge). The automation-pi runs Docker directly.

## When Docker vs Native vs VM

| Choice | When | Examples |
|--------|------|----------|
| LXC, native install | One service with a good installer | Immich, Mealie, AdGuard, Uptime Kuma, Homepage |
| Docker in LXC (Dockge) | Multi-container apps that ship Compose files | *arr stack, Ryot, Fitness Hub, Vaultwarden, Baby Buddy |
| VM | Appliance OSes and Windows | Home Assistant OS, TrueNAS, OMV, DC01 |

---

## Image Inventory

From the weekly Docker image check (2026-12-16): **22 apps across 5 containers + the Pi.**

| Container (host) | App | Image | Notes |
|------------------|-----|-------|-------|
| **plex** (Hogwarts) | Plex | `plexinc/pms-docker` | Media server |
| | Sonarr / Radarr / Lidarr | `lscr.io/linuxserver/*` | TV / movies / music |
| | Prowlarr / Bazarr | `lscr.io/linuxserver/*` | Indexers / subtitles |
| | Seerr | `ghcr.io/seerr-team/seerr` | Requests |
| | qBittorrent | `lscr.io/linuxserver/qbittorrent` | Network via Gluetun |
| | Gluetun | `qmcgaw/gluetun` | VPN client |
| | Dockge | `louislam/dockge:1` | Stack manager |
| **dockge** (Hogwarts) | UnPoller | `ghcr.io/unpoller/unpoller` | UniFi → Prometheus |
| | SNMP exporter | `prom/snmp-exporter` | WAN counters (SNMPv3) |
| | Ryot + ryot-db | `ignisda/ryot:v10`, `postgres:18-alpine` | Tracker |
| | Dockge | `louislam/dockge:1` | Stack manager |
| **vaultwarden** (Hogwarts) | Vaultwarden | `vaultwarden/server` | Password manager |
| **family-apps** (MoServer) | Baby Buddy | `lscr.io/linuxserver/babybuddy` | Baby tracking |
| **fitnesshub** (MoServer) | api / worker / web | `fitnesshub/*` | Built locally |
| | db | `postgres:16-alpine` | Database |
| | Grafana | `grafana/grafana-oss:13.0.2` | Pinned |
| **automation-pi** | n8n | `n8nio/n8n:3.6.4` | Pinned |
| | netboot.xyz | `ghcr.io/netbootxyz/netbootxyz` | Pinned |

### Report Status Meanings

| Status | Meaning |
|--------|---------|
| `update` | A newer image exists for this tag |
| `current` | Up to date |
| `local` | Built locally, nothing to compare |
| `pinned` | Pinned to a digest |
| `unknown` | Registry unreachable or private image |

---

## Update Practice

- Newer images are **detected, never pulled automatically.** The report compares digests with HEAD requests, so there are no pulls and no rate-limit cost ([DD-11](../architecture/design-decisions.md#dd-11-detect-image-updates-never-auto-pull)).
- Updates happen in the monthly window, after a container snapshot: in Dockge, open the stack and click **Update**.
- **Databases:** dump first, keep major-version tags (`postgres:16-alpine`), never use `:latest` for Postgres.
- Prefer version tags over `:latest` wherever the app publishes them.

See [Patching](../operations/patching.md#docker-apps).
