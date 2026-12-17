# Homepage Dashboard

> [Homepage](https://gethomepage.dev) is the homelab's front door: live metrics, service status and links in one place.

| | |
|---|---|
| **Runs on** | LXC `homepage` (CT 109) on [MoServer](../../compute/moserver.md) |
| **Install** | Native (pnpm). Settings are baked in at build time, so run `pnpm build` after changing them |
| **Secrets** | All API keys are loaded from an environment file through a systemd drop-in, never kept in the YAML |
| **Title** | "Fortress of DOOM \| Homelab" |
| **Theme** | Dark/slate, boxed header, blurred cards, a toned-down DOOM Slayer background, custom CSS |

Sanitized copies of [`settings.yaml`](settings.yaml) and [`widgets.yaml`](widgets.yaml) are kept next to this page.

---

## Layout

**Info bar:** greeting · date/time · Open-Meteo weather · Homepage LXC resources · search

| Tab | Group | Contents |
|-----|-------|----------|
| **Overview** | Live Monitoring | **Internet** (bitrate, WAN latency, uptime) · **Network** (clients, channel load, UDM CPU) · Proxmox node widgets · **Home** (HA: temperature, thermostat, people home, lights on) · Prometheus targets |
| | Network | UDM Pro · Uptime Kuma · AdGuard · Grafana · node CPU/RAM panels |
| | Calendar | Sonarr/Radarr release calendar + agenda |
| **Media** | Media | Plex · Tautulli · Seerr · Immich · *arr · qBittorrent · FlareSolverr · Jellyfin |
| **Homelab** | Homelab | Proxmox nodes · Homepage · Dockge ×2 · Prometheus · TrueNAS · OMV · Home Assistant · n8n · netboot.xyz |
| | Windows Server | DC01 |
| **Game Servers** | | Satisfactory · Minecraft (AMP) |
| **Apps** | Life Style | Mealie |
| **Dev** | Development / Professional | Odysseus · mo-ai · GitHub · LinkedIn |

Every service has a `siteMonitor`, so its status dot shows whether it's reachable right now.

## Data Sources

| Widget | Source |
|--------|--------|
| Internet / Network tiles | `prometheusmetric` queries (SNMP exporter + UnPoller) |
| Proxmox nodes | Proxmox API, read-only token |
| Home | Home Assistant API + template sensors |
| Kuma, AdGuard, Plex, Tautulli, Seerr, *arr | Built-in widgets |
| CPU / RAM panels | Grafana `d-solo` iframes |

## Clean-Up Items

- The Satisfactory tile points at the wrong address.
- The mo-ai and Odysseus descriptions name the wrong node (they're on Death-Star and Hogwarts).
- Remove the DC02 tile (retired).
- Add Death-Star to the Live Monitoring Proxmox widgets.

Config backups are kept as dated `*.bak-*` files before every edit.
