# UniFi

> The UniFi Network application on the UDM Pro runs the gateway, switch and Wi-Fi.

**On this page:** [Devices](#devices) · [Wi-Fi](#wi-fi) · [Security Settings](#security-settings-cybersecure) · [DHCP](#dhcp) · [API Access](#api-access-read-only) · [Audit](#audit-2026-11-28) · [Lessons](#lessons-learned)

---

## Devices

| Device | Role |
|--------|------|
| UniFi Dream Machine Pro | Gateway, firewall, inter-VLAN router, DHCP server, controller |
| UniFi Switch Flex Mini | Access switch |
| UniFi U7 Lite | Wi-Fi 7 access point (on a PoE injector) |

Baseline on 2026-12-16 (from the n8n inventory): **3 UniFi devices, 23 wired clients, 16 wireless clients.**

---

## Wi-Fi

- **One SSID** for the whole house. It defaults to LAN / Trusted. Devices that belong elsewhere (IoT gear) get a **per-client VLAN override**, so one SSID serves several VLANs.
- The 5 GHz band uses 80 MHz channel width.
- WPA3 is on hold. It needs a separate IoT SSID, because some IoT devices only support WPA2.

## Security Settings (CyberSecure)

| Setting | State | Notes |
|---------|-------|-------|
| IPS | **Notify & Block** | About 33 categories; P2P off, Tor on |
| Content Filtering | **Removed** | It intercepted DNS, so AdGuard couldn't see or filter those VLANs |
| SNMP | **v3 only** (SHA/AES) | v1/v2c off. Read by the SNMP exporter |
| Smart Queues | On | Added after a bufferbloat test graded C. Some download speed was accepted as the cost of an A+ grade |

## DHCP

- The UDM Pro is the **only** DHCP server on every VLAN.
- Servers, automation-pi and monitored IoT devices have **fixed IPs**.
- DHCP DNS: AdGuard first, the VLAN's gateway second. See [DNS](dns.md).
- **Network Boot** (options 66/67) is on for the Homelab VLAN only. See [PXE](pxe-netboot.md).

---

## API Access (Read-Only)

| Consumer | Reads | How often |
|----------|-------|-----------|
| n8n "Network inventory" | Devices and clients, compared with the last snapshot | Every 6 h |
| UnPoller | Site, device, radio and client metrics → Prometheus | Continuously |
| SNMP exporter | UDM Pro / AP interface counters (WAN throughput) | Continuously |
| Rocky health watch | Device state and WAN, with its own key and a GET-only script | Every 5 min |

Inventory alerts fire on **new clients** or **gear changes**. A client that disappears doesn't alert, because phones and laptops would make that noise constantly.

---

## Audit (2026-11-28)

A full read-only audit through the API came first. Every fix after it was made with a JSON backup in hand.

| Finding | Fix |
|---------|-----|
| DHCP on 4 VLANs handed out a **dead DNS server** (the retired Pi-hole) | AdGuard first, gateway as fallback. Hard-coded `resolv.conf` files in containers fixed too |
| Every VLAN in **one firewall zone** | A dedicated [IoT zone](firewall.md#iot-zone) with an explicit allow list |
| IPS off | Notify & Block |
| Port forwards to a node that was offline (game servers) | Disabled, kept for reference |
| IoT devices on the Management VLAN | Moved with per-client VLAN overrides |
| 18 stale clients, old reservations | Cleaned up. Fixed IPs set where monitoring needs them |
| An unused commercial-VPN route with a kill switch | Removed (a copy without keys was kept) |
| RX errors on one UDM port | Cable swap pending ([Open Items](../operations/open-items.md)) |

**Result:** all 29 post-change checks passed.

---

## Lessons Learned

- Give anything that only reads a **view-only** API key. If the key leaks, it can't change the network.
- On Network 11, the legacy API **accepts an IPS change, returns OK and ignores it.** Change IPS in the UI.
- On Network 11, `stat/ips/event` and `stat/alarm` return 404. IPS hits are in v2 `traffic-flows` with `action = blocked`.
- A "403 Forbidden" IPS signature from a media server is the server *refusing* a scanner. It isn't data leaving.
- Idle wired clients log "disconnects" on 17-minute multiples. Those are idle-timeout artifacts, not link drops.
- Network Boot can't be saved with a blank TFTP server, so plan the PXE server's fixed IP first.
- When the API key rotates, update **every** consumer, including UnPoller's `.env`.
- The Network application can update itself overnight (11.0 → 11.1). Read the release notes afterwards.

**Related:** [Firewall](firewall.md) · [DNS](dns.md) · [Monitoring](../monitoring/README.md)
