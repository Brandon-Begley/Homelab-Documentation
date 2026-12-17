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

---

## Wi-Fi Design

- **One SSID** for the whole house. Its default network is LAN / Trusted, and devices that belong elsewhere (IoT gear) get a **per-client VLAN override**. So one SSID serves several VLANs.
- The 5 GHz band uses 80 MHz channel width.
- There is one AP, the U7 Lite. The UDM Pro's ports don't supply PoE, so the AP runs from a PoE injector. A short AP outage on 2026-12-02 pointed at that injector.
- WPA3 is on hold. It needs a separate IoT SSID, because some IoT devices only support WPA2.

## Security Settings (CyberSecure)

| Setting | State |
|---------|-------|
| IPS | **Notify & Block**, about 33 categories (P2P off, Tor on) |
| Content Filtering | **Removed.** It intercepted DNS on the VLANs it covered, so AdGuard couldn't see or filter those clients |
| SNMP | **v3 only** (SHA/AES); v1/v2c off. Read by the SNMP exporter |
| Smart Queues | On, after a bufferbloat test graded C. Some download speed was accepted as the cost of an A+ grade |

---

## Audit (2026-11-28)

A full read-only audit of the UniFi config through the API. Every fix that followed took a JSON backup first. Only changes that couldn't break anything were applied without asking.

| Finding | Fix |
|---------|-----|
| DHCP on 4 VLANs handed out a **dead DNS server** (the retired Pi-hole) | DHCP now hands out AdGuard, with the gateway as fallback. Containers with hard-coded `resolv.conf` were fixed too. See [DNS](dns.md) |
| All VLANs sat in **one firewall zone** (no real isolation) | A dedicated IoT zone with an explicit allow list. See [Firewall](firewall.md#iot-zone-as-built) |
| IPS off | Notify & Block |
| Port forwards to a node that was offline (game servers) | Disabled, kept for reference |
| IoT devices on the Management VLAN | Moved with per-client VLAN overrides |
| 18 stale clients and old reservations | Cleaned up. Fixed IPs set for servers and for IoT devices that monitoring pings |
| An old commercial-VPN traffic route with a kill switch, no longer used | Removed (a copy without keys was kept) |
| RX errors on one UDM port | Cable swap pending |

The post-change verification passed all 29 checks.

---

## More Lessons Learned

- On Network 11, the legacy API **accepts an IPS settings change, returns OK and ignores it.** Change IPS in the UI.
- On Network 11, the legacy `stat/ips/event` and `stat/alarm` endpoints return 404. IPS hits are in the v2 `traffic-flows` endpoint, filtered to `action = blocked`.
- A "GPL WEB_SERVER 403 Forbidden" IPS hit from a media server is the server *refusing* a scanner. It shows as outbound traffic, but it isn't data leaving.
- When the UniFi API key rotates, update every consumer, including UnPoller's `.env`.
- The Network application can auto-update (11.0 → 11.1 happened overnight). Check release notes after it does.
