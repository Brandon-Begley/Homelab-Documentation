# Homepage Dashboard

[Homepage](https://gethomepage.dev) is the homelab's central dashboard. It runs in an LXC container (109) on **MoServer**.

- **Title:** "Fortress of DOOM | Homelab"
- **Theme:** dark/slate, boxed header, blurred cards, a custom DOOM Slayer background (toned down so live data stays readable), and custom CSS.

Sanitized copies of the [settings](settings.yaml) and [widgets](widgets.yaml) config live alongside this document.

---

## Info Bar (widgets)

Greeting · date/time · Open-Meteo weather (imperial) · Homepage LXC resources (CPU, RAM, disk, uptime) · search

---

## Tabs and Groups

| Tab | Group | Services |
|-----|-------|----------|
| **Overview** | Live Monitoring | **Internet:** download/upload bitrate, WAN latency, WAN uptime (Prometheus: SNMP + UnPoller) · **Network:** clients, 2.4/5 GHz channel load, UDM CPU · **Hogwarts** and **MoServer** (Proxmox widgets) · **Home** (Home Assistant: living-room temp, thermostat, people home, lights on) · **Prometheus** targets |
| | Network | UDM Pro · Uptime Kuma (status page widget) · AdGuard Home (widget) · Grafana · Hogwarts CPU / RAM (embedded Grafana panels) |
| | Calendar | Monthly release calendar + agenda (Sonarr, Radarr) |
| **Media** | Media | Plex · Tautulli · Seerr · Immich · Prowlarr · Sonarr · Radarr · Lidarr · Bazarr · qBittorrent (behind Gluetun) · FlareSolverr · Jellyfin |
| **Homelab** | Homelab | Hogwarts / Death-Star / MoServer PVE · Homepage · Dockge (media) · Dockge (monitoring) · Prometheus · TrueNAS · Jedi-Archives (OMV) · Home Assistant · **n8n** and **netboot.xyz** (automation-pi, tailnet only) |
| | Windows Server | DC01 · DC02 |
| **Game Servers** | Game Servers | Satisfactory · Minecraft (AMP) |
| **Apps** | Life Style | Mealie |
| **Dev** | Development | Odysseus · mo-ai · GitHub |
| | Professional | LinkedIn |

Every service has a `siteMonitor`, so its status dot reflects whether it is reachable right now.

---

## Data Sources

| Widget | Source |
|--------|--------|
| Internet / Network tiles | `prometheusmetric` queries against Prometheus (SNMP exporter + UnPoller) |
| Proxmox nodes | Proxmox API (read-only) |
| Home | Home Assistant API with template sensors |
| Uptime Kuma, AdGuard, Plex, Tautulli, Seerr, *arr | Native Homepage widgets |
| CPU / RAM panels | Grafana `d-solo` iframes from Node Exporter Full |

---

## Known Clean-Up Items

- The **Satisfactory** tile points at the Fitness Hub address. The label or the link needs fixing.
- **mo-ai** and **Odysseus** descriptions say "on MoServer". mo-ai runs on Death-Star and modysseus on Hogwarts.
- **DC02** tile: there is no matching guest in the current Proxmox inventory.
- Add Death-Star to the Live Monitoring Proxmox widgets.
- Config backups are kept as dated `services.yaml.bak-*` files before every edit.
