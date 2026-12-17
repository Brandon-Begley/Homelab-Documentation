# Changelog

Notable changes, newest first. Incidents are linked where a change was a response to one.

## December 2026

| Date | Area | Change |
|------|------|--------|
| 12-17 | Monitoring | [Public status page](../monitoring/public-status/README.md): Kuma snapshot pushed to a Gist every 5 minutes, shown on the resume site |
| 12-16 | Docs | Home Assistant section added (family and baby, fitness, displays). VLAN IDs corrected to 2/3/4/5. Diagram redrawn |
| 12-16 | Network | Confirmed Plex is the only port forward (qBittorrent forward off) |
| 12-16 | Docs | Docs restructured into Architecture / Reference / Operations. Guest placement corrected from the live inventory |
| 12-16 | Patching | First live weekly update report: 3 hosts, 18 containers, 22 Docker apps |
| 12-16 | Automation | n8n workflows live: inventory, storage forecast, backup audit, weekly summary, update report |
| 12-16 | Network | PXE network boot (netboot.xyz) enabled on the Homelab VLAN |
| 12-10 | Smart home | Govee moved to govee2mqtt-revived. WLED hosts fixed ([incident](incidents.md#2026-12-10-govee-lights-unavailable)) |
| 12-10 | Compute | Death-Star dropped out of the cluster ([incident](incidents.md#2026-12-10-death-star-drops-out-of-the-cluster)) |
| 12-09 | Smart home | 06:30 morning briefing, Notification Inbox, second-parent briefing |
| 12-06 | Smart home | Wyze cameras moved to a maintained bridge fork. Fire TV app launching via ADB script. Care reminders |
| 12-05 | Services | Vaultwarden deployed (three-layer backups, tailnet HTTPS + LAN Caddy) |
| 12-04 | Monitoring | Hermes health watch (5-minute checks, morning report). Uptime Kuma "Devices" group |
| 12-04 | Smart home | Hermes became the Assist conversation agent. Home Assistant tools for Hermes |
| 12-04 | Compute | Death-Star back online. Immich, mo-ai and RemoteCodeServer moved there. DC02 retired |
| 12-03 | Compute | MoServer OOM ([incident](incidents.md#2026-12-03-moserver-out-of-memory)). Proxmox repo audit |
| 12-03 | Services | Fitness Hub v0.1 → v0.12 over the following week (powerlifting, nutrition, HA integration) |

## November 2026

| Date | Area | Change |
|------|------|--------|
| 11-29 | Network | Tailscale subnet router + exit node. Tailnet DNS on AdGuard |
| 11-29 | Services | family-apps LXC with Baby Buddy, history imported. HA family dashboard |
| 11-29 | Services | Mealie high-protein cookbook imported. Mealie ↔ HA integration |
| 11-29 | Backups | `ha-nightly` job + off-node pull. HA Cloud backup agent removed |
| 11-28 | Network | UniFi audit and hardening: IoT zone, IPS Notify & Block, SNMPv3, Smart Queues, client clean-up ([details](../networking/unifi.md#audit-2026-11-28)) |
| 11-28 | DNS | AdGuard Home replaced the dead Pi-hole ([incident](incidents.md#2026-11-28-dns-pointing-at-a-dead-server)) |
| 11-28 | Monitoring | UnPoller + SNMP exporter, UniFi Grafana dashboards, Uptime Kuma reorganized with alerts |
| 11-28 | Dashboards | Homepage rebuilt with live Prometheus, Proxmox and HA widgets. Secrets moved into an env file |
