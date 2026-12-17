# Hogwarts

> The media and metrics node. It also runs several Docker-based apps.

| | |
|---|---|
| **Hypervisor** | Proxmox VE 9.1 (cluster member) |
| **Network** | VLAN 20 |
| **Role** | Media, metrics, Docker apps |
| **Monitoring** | node_exporter → Prometheus · Uptime Kuma · weekly update report |

---

## Guests

| ID | Service | Type | Details |
|---:|---------|------|---------|
| 102 | Tautulli | LXC | [Media Stack](../services/media-stack.md#tautulli) |
| 105 | plex | LXC (Docker) | [Media Stack](../services/media-stack.md) |
| 107 | dockge | LXC (Docker) | UnPoller, SNMP exporter, Ryot. See [Docker](../services/docker.md) |
| 108 | Mealie | LXC | [Mealie](../services/mealie.md) |
| 112 | Grafana | LXC | [Monitoring](../monitoring/README.md) |
| 113 | Prometheus | LXC | [Monitoring](../monitoring/README.md) |
| 115 | modysseus | LXC | AI/LLM service (Odysseus). Moved here 2026-12-03 and kept stopped at the time |
| 116 | PegaProx | LXC | Proxmox management UI |
| 127 | Vaultwarden | LXC (Docker) | [Vaultwarden](../services/vaultwarden.md) |

## Node Duties

- **Off-node backup copies:** pulls the nightly Home Assistant, family-apps and Fitness Hub dumps from MoServer, and pushes Vaultwarden dumps to MoServer. See [Backups](../operations/backups.md).
- **NFS client** of TrueNAS for media. If TrueNAS goes away, hard mounts hang, and the load average climbs while the CPU sits idle.

## History

- Earlier versions of these docs put Home Assistant, Immich, Homepage, Tailscale and Pi-hole here. They now live on MoServer or Death-Star, and AdGuard replaced Pi-hole.
- On 2026-12-03, modysseus and PegaProx moved here from MoServer to free memory there.

## Notes

- One UDM port that feeds this node showed RX errors. The cable swap is pending.
- `local-lvm` was 80% full in late November. Watch it with the storage forecast.
