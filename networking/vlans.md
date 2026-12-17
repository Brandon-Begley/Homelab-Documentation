# VLAN Design

> The network is split by trust level instead of being one flat network, the same way a real business network would be.

**Goals:** separate trust levels · limit lateral movement · keep the infrastructure organized · get hands-on practice with enterprise network design.

---

## Overview

| VLAN | Name | Subnet | Trust | Holds |
|-----:|------|--------|-------|-------|
| 10 | Management | 10.0.10.0/24 | Highest | UDM Pro, switch, access point |
| 20 | Homelab / Servers | 10.0.20.0/24 | High | Proxmox nodes, VMs, containers, automation-pi |
| 30 | IoT Devices | 10.0.30.0/24 | **Untrusted** | Lights, plugs, cameras, TVs, Echo Shows, BT proxy |
| 40 | LAN / Trusted | 10.0.40.0/24 | Normal | PCs, laptops, phones, printers |

The UDM Pro is the gateway and firewall for every VLAN.

---

## Each VLAN

### VLAN 10 — Management
- Network infrastructure only. Isolated from user devices, and reachable for administration only.
- It exists to shrink the attack surface of the gear that runs everything else.

### VLAN 20 — Homelab / Servers
- The backbone: Proxmox, Docker hosts, Home Assistant, the domain controller, media and game servers.
- Reachable from LAN / Trusted. Access to Management is restricted.

### VLAN 30 — IoT
- Treated as **untrusted**. IoT devices get internet access plus a short allow list (DNS, Home Assistant, the media server port, game streaming). See [Firewall → IoT Zone](firewall.md#iot-zone).

### VLAN 40 — LAN / Trusted
- Everyday user devices. Allowed into Homelab / Servers, but not into Management.

---

## Traffic Between VLANs (summary)

| From → To | Policy |
|-----------|--------|
| LAN / Trusted → Homelab / Servers | Allowed |
| Homelab / Servers → Management | Restricted |
| IoT → anything internal | Denied, except listed services |
| Management → all | Administrative access only |

Rules are listed in full on [Firewall](firewall.md).

---

## Lessons Learned

- VLANs only isolate anything if the firewall **zones** separate them too. Until 2026-11-28, every VLAN sat in one internal zone. See [UniFi → Audit](unifi.md#audit-2026-11-28).
- Moving devices between VLANs leaves stale IPs in integrations (Plex, WLED). Re-check every integration after a VLAN move.
- Layer 3 routing, trust boundaries and firewall design were the main things this taught.
