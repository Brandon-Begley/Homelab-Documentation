# MoServer

> The storage node, and home of the "always-on" services: DNS, remote access, uptime monitoring, Home Assistant and the dashboard.

| | |
|---|---|
| **Hardware** | [HP ProLiant MicroServer Gen10](../hardware/README.md#hp-proliant-microserver-gen10-moserver), 16 GB RAM |
| **Hypervisor** | Proxmox VE 9.1.1 (cluster member) |
| **Network** | VLAN 20 |
| **Role** | Storage + core home services |

---

## Guests

| ID | Service | Type | Details |
|---:|---------|------|---------|
| 109 | Homepage | LXC | [Homepage](../services/homepage/README.md) |
| 111 | Uptime Kuma | LXC | [Monitoring](../monitoring/README.md#uptime-kuma) |
| 119 | Home Assistant OS | VM | [Home Assistant](../services/home-assistant.md) |
| 121 | AdGuard Home | LXC | [DNS](../networking/dns.md) |
| 122 | TrueNAS | VM | [TrueNAS](truenas.md) |
| 123 | Tailscale | LXC | [Remote Access](../networking/remote-access.md) |
| 124 | family-apps | LXC (Docker) | Baby Buddy. See [Home Assistant → Family](../services/home-assistant.md#family-baby-buddy) |
| 126 | Fitness Hub | LXC (Docker) | [Fitness Hub](../services/fitness-hub.md) |

---

## Capacity

> [!IMPORTANT]
> 16 GB is the tightest budget in the cluster. TrueNAS alone takes 8 GB, fixed (ballooning off). Overcommitting this host caused the [2026-12-03 OOM incident](../operations/incidents.md#2026-12-03--moserver-out-of-memory).

Since then, the Windows DC, modysseus and PegaProx have moved off.

## Operations

- Hosts DNS, remote access and monitoring, so it is **patched and rebooted last**, and only while at home.
- Holds the nightly Proxmox dumps for Home Assistant, family-apps and Fitness Hub, and the off-node copy of Vaultwarden. See [Backups](../operations/backups.md).
- Database containers (Postgres) are dumped before any image update. Never bump a major version tag in place.
