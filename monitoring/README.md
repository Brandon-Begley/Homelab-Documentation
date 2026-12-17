# Monitoring & Alerting

Four layers: **metrics** (Prometheus + Grafana), **availability** (Uptime Kuma), **operational reports** (n8n) and an **AI health watch** (Hermes).

| Layer | Tool | Runs on | Alerts to |
|-------|------|---------|-----------|
| Metrics | Prometheus (CT 113) + Grafana (CT 112) | Hogwarts | — (dashboards) |
| Availability | Uptime Kuma (CT 111) | MoServer | Discord |
| Reports | n8n | automation-pi | Discord |
| Health watch | Hermes | Death-Star | Discord |

How data and alerts flow between these tools is summarized in [Architecture](../architecture/README.md#monitoring-and-alerts).

## Prometheus + Grafana

| Exporter | Source | Used for |
|----------|--------|----------|
| node_exporter | Proxmox hosts | CPU, memory, disk, network |
| UnPoller | UniFi Network | Clients, channel load, device CPU, WAN latency/availability |
| SNMP exporter | UDM Pro + AP (**SNMPv3, SHA/AES**) | WAN interface throughput |

**Dashboards:**
- **Homelab Overview**: the org home dashboard, with an SNMP health row;
- **Homelab Network Overview**;
- UnPoller's UniFi dashboards (in a "Network" folder);
- Node Exporter Full, per host. CPU/RAM panels are embedded in Homepage.

Notes:
- The Flex Mini has no SNMP.
- Death-Star's node_exporter runs in Docker, so its network metrics show the container's interface, not the host NIC.

## Uptime Kuma

- About 33 service monitors in groups **Network · Servers · Home · Media · Apps · Monitoring**, all on the public status page.
- A separate **Devices** group pings IoT gear (Echo Shows, cameras, plugs, lights).
  - It's kept off the status page, so Hermes ignores it.
  - Those devices got fixed IPs first, so the pings stay valid.

| Output | Use |
|--------|-----|
| Discord | Down/up alerts |
| HA sensors (`*_status`, `*_response_time`) | Status dots and "X down" counters on the displays |
| Homepage widget | Up/down summary |

A sanitized subset (Network and Servers) is published every 5 minutes to the [public status page](public-status/README.md).

Before a patch window, add a **Maintenance** window in Kuma so the planned restarts don't flood the alerts.

## n8n Operational Reports

| Report | Schedule | Alerts on |
|--------|----------|-----------|
| Network inventory | Every 6 h | New clients, UniFi gear changes |
| Storage forecast | Daily 06:00 | A volume over 85%, or forecast to fill (10% reserve) |
| Backup audit | Daily 07:00 | Missing or stale backups (**critical**) |
| Updates available | Mon 07:30 | Feeds the weekly summary |
| Weekly infrastructure summary | Mon 08:00 | Five Discord cards |

Details: [Automation](../automation/README.md)

## Hermes Health Watch

A **monitor-only** script on [Hermes](../services/hermes-ai-agent.md), using its **own read-only** credentials.

| Checked every 5 min | Alerts when |
|---------------------|-------------|
| Proxmox nodes / storage | A node is offline, or storage is 85% or more used |
| Proxmox guests | A guest that was running has stopped |
| UniFi | A device is offline, or the WAN is down |
| Prometheus | Any target has `up == 0` |
| Uptime Kuma | A status-page monitor is down |
| Home Assistant | Updates are pending, or a non-phone battery is under 15% |

- A problem must show up on **2 runs in a row** before it alerts.
- The AI agent runs only when state **changes**.
- There's a **morning report** daily at 08:00.

## Alert Hygiene

- Alerts carry a **severity**, and repeats are suppressed for **24 hours**.
- n8n workflows post for real only in live mode **and** with their alert flag on. Otherwise they post a preview.
- Inventory alerts fire on *new* things only. A missing phone isn't an incident.
- Kuma and Hermes overlap for infrastructure outages, **on purpose** ([DD-08](../architecture/design-decisions.md#dd-08-two-alert-paths-on-purpose)).

## Lessons Learned

- Uptime Kuma 2.0 has no REST API for editing monitors. Make bulk changes in its SQLite DB, with the service stopped and a backup taken.
- When the UniFi API key rotates, update UnPoller's `.env` too.
