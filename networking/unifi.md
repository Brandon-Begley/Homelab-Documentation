# UniFi

The network runs on UniFi gear, managed from the UniFi Network application on the UDM Pro.

---

## Devices

| Device | Role |
|--------|------|
| UniFi Dream Machine Pro | Gateway, firewall, inter-VLAN router, DHCP server, controller |
| UniFi Switch Flex Mini | Access switch |
| UniFi U7 Lite | Wi-Fi 7 access point |

Baseline inventory (2026-12-16, from the n8n inventory workflow): **3 UniFi devices, 23 wired clients, 16 wireless clients**.

---

## DHCP

- The UDM Pro is the **only** DHCP server on every VLAN. The netboot.xyz container on the Pi has its own DHCP and DNS turned off.
- Servers and the automation-pi have **fixed IPs / DHCP reservations** on VLAN 20.
- **Network Boot** (DHCP options 66/67) is enabled on the Homelab VLAN only. It points PXE clients to the TFTP server on automation-pi. See [PXE Network Boot](pxe-netboot.md).

The change was made with a rollback ready, in the same way as a production change:
1. Record the current values (before: off, no server, no filename).
2. Apply the change to one network only.
3. Test with a VM.
4. Keep it, or roll back to the recorded values.

---

## API Access (Read-Only)

Automation talks to the UniFi Network Integration API with a **view-only API key**. Nothing in the automation stack can change UniFi settings.

| Consumer | What it reads | How often |
|----------|--------------|-----------|
| n8n "Network inventory" | Devices and clients (wired/wireless), then compares them with the last snapshot | Every 6 hours |
| UnPoller | Site, device, radio and client metrics, exported to Prometheus | Continuous |
| SNMP exporter | UDM Pro interface counters (WAN throughput) | Continuous |
| Home Assistant | Device/AP status via Uptime Kuma sensors | Continuous |

**Inventory alerts:** a Discord alert fires when a **new client** joins or **UniFi gear changes**. A client that disappears does not alert, which keeps phones and laptops from producing noise.

---

## Monitoring Views

- **Grafana:** a "Homelab Network Overview" dashboard plus UnPoller's UniFi dashboards.
- **Homepage:** an Internet tile (download/upload bitrate, WAN latency, WAN availability) and a Network tile (client count, 2.4/5 GHz channel load, UDM CPU), both fed by Prometheus queries. See [Homepage](../dashboards/homepage/README.md).

---

## Lessons Learned

- Use a **view-only** API key for anything that only reads. If the key leaks, it can't be used to change the network.
- Network Boot settings in UniFi can't be saved with a blank TFTP server, so plan the PXE server's fixed IP first.
- Alerting on *new* things is useful. Alerting on *missing* clients is mostly noise in a home network.
