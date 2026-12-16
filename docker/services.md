# Docker Services

Inventory from the weekly Docker image check (2026-12-16): **22 apps** across 5 containers.

| Container (host) | App | Image | Notes |
|------------------|-----|-------|-------|
| plex (Hogwarts) | Plex | `plexinc/pms-docker` | Media server |
| | Sonarr | `lscr.io/linuxserver/sonarr` | TV |
| | Radarr | `lscr.io/linuxserver/radarr` | Movies |
| | Lidarr | `lscr.io/linuxserver/lidarr` | Music |
| | Prowlarr | `lscr.io/linuxserver/prowlarr` | Indexers |
| | Bazarr | `lscr.io/linuxserver/bazarr` | Subtitles |
| | Seerr | `ghcr.io/seerr-team/seerr` | Requests |
| | qBittorrent | `lscr.io/linuxserver/qbittorrent` | Runs through Gluetun |
| | Gluetun | `qmcgaw/gluetun` | VPN client |
| | Dockge | `louislam/dockge:1` | Stack manager |
| dockge (Hogwarts) | UnPoller | `ghcr.io/unpoller/unpoller` | UniFi → Prometheus |
| | SNMP exporter | `prom/snmp-exporter` | WAN counters |
| | Ryot | `ignisda/ryot:v10` | Tracker |
| | ryot-db | `postgres:18-alpine` | Database |
| | Dockge | `louislam/dockge:1` | Stack manager |
| vaultwarden (Hogwarts) | Vaultwarden | `vaultwarden/server` | Password manager |
| family-apps (MoServer) | Baby Buddy | `lscr.io/linuxserver/babybuddy` | Baby tracking |
| fitnesshub (MoServer) | api / worker | `fitnesshub/backend` | Built locally |
| | web | `fitnesshub/web` | Built locally |
| | db | `postgres:16-alpine` | Database |
| | Grafana | `grafana/grafana-oss:13.0.2` | Pinned version |
| automation-pi | n8n | `n8nio/n8n:3.6.4` | Pinned |
| | netboot.xyz | `ghcr.io/netbootxyz/netbootxyz` | Pinned |

FlareSolverr is also linked on the dashboard as part of the media stack.

## Status Meanings (weekly report)

| Status | Meaning |
|--------|---------|
| update | A newer image exists for this tag |
| current | Up to date |
| local | Built locally, nothing to compare with |
| pinned | Pinned to a digest |
| unknown | Registry unreachable or private image |
