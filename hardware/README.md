# Hardware

> The physical kit: three Proxmox servers, a Raspberry Pi, UniFi network gear and the smart-home edge devices.

---

## Servers

| Host | Hardware | Role | Details |
|------|----------|------|---------|
| **Hogwarts** | Primary node | Media, metrics, Docker apps | [Hogwarts](../compute/hogwarts.md) |
| **Death-Star** | Laptop: Intel Core i7-13700H (14 cores / 20 threads), 32 GB RAM, in a docking station with USB Ethernet | Compute, AI, dev, game servers, Windows | [Death-Star](../compute/death-star.md) |
| **MoServer** | HP ProLiant MicroServer Gen10, 16 GB RAM | Storage + core home services | [MoServer](../compute/moserver.md) |
| **automation-pi** | Raspberry Pi 4 (4 GB), Raspberry Pi OS Lite 64-bit, wired | n8n and netboot.xyz | [automation-pi](../compute/automation-pi.md) |

### HP ProLiant MicroServer Gen10 (MoServer)

| Component | Details |
|-----------|---------|
| Form factor | Ultra-compact tower |
| Drive bays | 4 × non-hot-plug 3.5" LFF |
| OS | Proxmox VE, installed bare-metal |
| Storage design | Every data disk is passed through to the [TrueNAS](../compute/truenas.md) VM |

It started as a dedicated NAS. Today it also runs the always-on home services, so it is the most important box in the rack.

---

## Network

| Device | Role | Notes |
|--------|------|-------|
| UniFi Dream Machine Pro | Gateway, firewall, inter-VLAN routing, DHCP, controller | WAN: AT&T fiber (~950 Mbps symmetric) |
| UniFi Switch Flex Mini | Access switch | No SNMP support |
| UniFi U7 Lite | Wi-Fi 7 access point | Powered by a PoE injector, because the UDM's ports don't supply PoE |

See [UniFi](../networking/unifi.md).

---

## Smart Home Edge Devices

| Device | Role | Details |
|--------|------|---------|
| ESP32-C3 (ESPHome) | Bluetooth proxy for BLE sensors | Replaced a faulty ESP32-WROOM board |
| Govee H5075 (several) | BLE temperature/humidity: server room and reptile enclosures | |
| Govee H5123 | BLE door sensor | |
| Amazon Echo Show 5 (1st gen) | Unlocked, LineageOS 18.1, voice + display satellite | [Home Assistant](../services/home-assistant.md#echo-show-5--lineageos--view-assist) |
| Amazon Echo Show 8 (1st gen) | Stock firmware, full-screen family dashboard | [Home Assistant](../services/home-assistant.md#echo-show-8--family-hub-dashboard) |
| Wyze Cam v3 (×2) | Cameras | [Home Assistant](../services/home-assistant.md#devices) |
| Wyze plugs | Includes the reptile UVB and heat lamps | |
| Govee lights, WLED controllers | Lighting | |
| TCL Fire TV | Media, controlled over ADB | |

---

## Lessons Learned

- **Docked laptops make fragile servers.** USB NICs can hang while their link lights stay on. See [Incidents](../operations/incidents.md#2026-12-10--death-star-drops-out-of-the-cluster).
- **Check PoE before buying an AP.** The UDM Pro's LAN ports don't supply it.
- **Some cheap ESP32 boards are just faulty.** If the esptool stub never runs on two cables and two ports, swap the board.
- Pass through **whole disks by `/dev/disk/by-id/`**, never partitions, so ZFS keeps track of disk identity.
