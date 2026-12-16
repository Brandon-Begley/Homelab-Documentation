# Monitoring & Alerting

Three layers:
1. **Metrics:** Prometheus and Grafana.
2. **Availability:** Uptime Kuma.
3. **Operational reports:** n8n (inventory, backups, storage, updates).

All alerts go to **Discord**.

---

## Prometheus + Grafana

Prometheus (LXC 113) and Grafana (LXC 112) run on Hogwarts.

| Exporter | Source | Used for |
|----------|--------|----------|
| node_exporter | Proxmox hosts | CPU, memory, disk, network ("Node Exporter Full" dashboard) |
| UnPoller | UniFi Network | Clients, Wi-Fi channel load, device CPU, WAN latency/availability |
| SNMP exporter | UDM Pro | WAN interface throughput (download/upload bitrate) |

Dashboards:
- **Homelab Network Overview**: WAN throughput, latency, clients.
- UnPoller's UniFi dashboards.
- Node Exporter Full, per host. Single panels (CPU, RAM) are embedded in Homepage.

---

## Uptime Kuma

Uptime Kuma (LXC 111, MoServer) runs HTTP/ping/port checks for every service, published on a status page.

| Output | Use |
|--------|-----|
| **Discord** notifications | Down/up alerts |
| Home Assistant sensors (`*_status`, `*_response_time`) | Status dots and "X down" counters on the smart displays |
| Homepage widget | Up/down summary |

Before a patch window, a **Maintenance** window is added in Uptime Kuma so the planned restarts don't flood Discord.

---

## n8n Operational Reports

| Report | Schedule | Alerts on |
|--------|----------|-----------|
| Network inventory | Every 6 h | New clients, UniFi device changes |
| Storage forecast | Daily 06:00 | A volume over 85% used, or forecast to fill (10% reserve) |
| Backup audit | Daily 07:00 | Missing or stale backups (a failure is critical) |
| Updates available | Mon 07:30 | Feeds the weekly summary |
| Weekly infrastructure summary | Mon 08:00 | Five Discord cards: network, backups, storage, alerts, updates |

See [Automation](../automation/README.md).

---

## Alert Hygiene

- Alerts have a **severity**, and repeats are suppressed for **24 hours**.
- A workflow only posts for real when it is in live mode **and** its alert flag is on. Otherwise it posts a preview.
- Inventory alerts fire on *new* things only. A missing phone isn't an incident.
