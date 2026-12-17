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

---

## Rocky — AI Health Watch

The Hermes agent on mo-ai ("Rocky") runs a **monitor-only** health script on its **own read-only credentials**:
- Proxmox: a dedicated user whose custom role allows audit only;
- UniFi: a separate API key, used by a script that only sends GET requests.

| Checked every 5 minutes | Alerts when |
|-------------------------|-------------|
| Proxmox nodes and storage | A node is offline, or storage is 85% or more used |
| Proxmox guests | A guest that was running has stopped |
| UniFi | A device is offline, or the WAN is down |
| Prometheus | Any target has `up == 0` |
| Uptime Kuma | A monitor on the public status page is down |
| Home Assistant | Updates are pending, or a non-phone battery is under 15% |

- A problem has to show up on **2 runs in a row** before it alerts.
- The AI agent is only called when the state *changes*, so a quiet check costs nothing.
- Alerts and a **daily 08:00 morning report** go to the phone through Home Assistant.
- Kuma's own alerts and Rocky's summaries overlap for infrastructure outages. That duplication is **on purpose**.

---

## Uptime Kuma Layout

- About 33 service monitors in groups: **Network, Servers, Home, Media, Apps, Monitoring**. All of them are on the public status page.
- A separate **Devices** group pings IoT gear: Echo Shows, cameras, smart plugs, Govee lights and WLED.
  - It's kept off the status page, so Rocky ignores it.
  - Those devices got fixed IPs in UniFi first, so the pings stay valid.
- Kuma also sends phone notifications through Home Assistant.

Lesson: Uptime Kuma 2.0 has no REST API for editing monitors. Bulk changes were made directly in its SQLite database, with the service stopped and a backup taken first.

---

## Prometheus Targets — Notes

- The SNMP exporter uses **SNMPv3 (SHA/AES)** for the UDM Pro and the AP. The Flex Mini has no SNMP.
- Grafana's home dashboard is a **Homelab Overview** with an SNMP health row. UnPoller's dashboards live in a "Network" folder.
- Death-Star's node_exporter runs in Docker, so its network metrics show the *container's* interface, not the host NIC. That makes it of little use for diagnosing the USB NIC dropouts.
