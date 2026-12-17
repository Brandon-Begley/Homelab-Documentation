# VLAN Design

The network is split into VLANs by trust level instead of being one flat network. The goals are to keep untrusted devices away from servers and network gear, limit lateral movement, and get hands-on practice with a business-style network design.

## Overview

| VLAN ID | Name | Subnet | Trust | Holds |
|--------:|------|--------|-------|-------|
| 2 | Homelab / Servers | 10.0.20.0/24 | High | Proxmox nodes, VMs, containers, automation-pi |
| 3 | Management | 10.0.10.0/24 | Highest | UDM Pro, switch, access point |
| 4 | IoT | 10.0.30.0/24 | Untrusted | Lights, plugs, cameras, TVs, Echo Shows, BT proxy |
| 5 | LAN / Trusted | 10.0.40.0/24 | Normal | PCs, laptops, phones, printers |

The VLAN IDs don't match the third octet of the subnets: VLAN 2 is 10.0.20.0/24, not 10.0.2.0/24. The UDM Pro is the gateway and firewall for every VLAN.

## Each VLAN

### VLAN 2: Homelab / Servers
- Proxmox, Docker hosts, Home Assistant, the domain controller, media and game servers.
- Reachable from LAN / Trusted. Access to Management is restricted.

### VLAN 3: Management
- Network gear only: the UDM Pro, the switch and the access point. Kept away from user devices and used only for administration.
- This shrinks the attack surface of the gear everything else depends on.

### VLAN 4: IoT
- Treated as untrusted. IoT devices get internet access plus a short allow list: DNS, Home Assistant, the media server port and game streaming. See [Firewall](firewall.md#iot-zone).

### VLAN 5: LAN / Trusted
- Everyday user devices. Allowed into Homelab / Servers, but not into Management.

## Traffic Between VLANs (summary)

| From → To | Policy |
|-----------|--------|
| LAN / Trusted → Homelab / Servers | Allowed |
| Homelab / Servers → Management | Restricted |
| IoT → anything internal | Denied, except listed services |
| Management → all | Administrative access only |

Rules are listed in full on [Firewall](firewall.md).

## Lessons Learned

- VLANs only isolate anything if the firewall **zones** separate them too. Until 2026-11-28, every VLAN sat in one internal zone. See [UniFi → Audit](unifi.md#audit-2026-11-28).
- Moving devices between VLANs leaves stale IPs in integrations (Plex, WLED). Re-check every integration after a VLAN move.
- Layer 3 routing, trust boundaries and firewall design were the main things this taught.
