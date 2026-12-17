# Homelab Documentation

Personal homelab documentation covering hardware, networking, virtualization, storage, Docker, monitoring, automation, Home Assistant, and Active Directory.

> **Last updated:** 2026-12-16. Service placement comes from the live Proxmox cluster inventory on that date (see [Proxmox](virtualization/proxmox.md#guest-inventory)).
> This repo is public, so host IP addresses, credentials and remote-access hostnames are left out on purpose.

---

## Infrastructure Overview

### Compute

| Host | Type | Role | Key Services |
|------|------|------|-------------|
| [Hogwarts](virtualization/hogwarts.md) | Proxmox node | Media, metrics, Docker apps | Plex + *arr stack, Tautulli, Grafana, Prometheus, Dockge, Mealie, Vaultwarden |
| [Death-Star](virtualization/death-star.md) | Proxmox node | Compute, AI, dev, game servers, Windows | Immich, Hermes AI agent (mo-ai), AMP, code-server, DC01, OMV NAS, Win11 |
| [MoServer](virtualization/moserver.md) | Proxmox node (HP MicroServer Gen10) | Storage + core home services | TrueNAS, Home Assistant OS, AdGuard Home, Tailscale, Uptime Kuma, Homepage, Fitness Hub |
| [automation-pi](automation/README.md) | Raspberry Pi 4 (Docker) | Automation + network boot | n8n, netboot.xyz (PXE) |

All three Proxmox nodes belong to **one Proxmox VE 9.1 cluster**.

### Network

| VLAN | Name | Subnet | Purpose |
|------|------|--------|---------|
| 10 | Management | 10.0.10.0/24 | Network infrastructure (UniFi gateway, switches, APs) |
| 20 | Homelab / Servers | 10.0.20.0/24 | Proxmox nodes, VMs, containers, automation-pi |
| 30 | IoT Devices | 10.0.30.0/24 | Smart home devices, smart displays, Bluetooth proxy |
| 40 | LAN / Trusted | 10.0.40.0/24 | User endpoints: desktops, laptops |

A **UniFi Dream Machine Pro** routes and firewalls all VLANs. See [UniFi](networking/unifi.md).

---

## Sections

| Section | Description |
|---------|-------------|
| [Hardware](hardware/README.md) | Physical servers, network gear and edge devices |
| [Networking](networking/README.md) | VLANs, UniFi, firewall, DNS, remote access, PXE network boot |
| [Virtualization](virtualization/README.md) | Proxmox cluster, nodes, full guest inventory |
| [Docker](docker/README.md) | Containerized apps and Dockge |
| [Monitoring](monitoring/README.md) | Prometheus, Grafana, UnPoller, Uptime Kuma, alerting |
| [Automation](automation/README.md) | n8n workflows: inventory, backup audit, storage forecast, patch reports |
| [Patch Management](automation/patch-management.md) | Update reporting, approval flow and the patch runbook |
| [Home Assistant](home-assistant/README.md) | Smart home hub, local voice assistant, converted Echo Show displays |
| [Dashboards](dashboards/homepage/README.md) | Homepage dashboard layout and widgets |

---

## What's New (December 2026)

- **automation-pi:** a Raspberry Pi 4 running **n8n** and **netboot.xyz** in Docker. See [Automation](automation/README.md).
- **n8n workflows** (live, read-only): UniFi network inventory, Proxmox backup audit, storage forecast, weekly infrastructure summary and update reports. Alerts go to **Discord**.
- **Patch management:**
  - a weekly report of package updates and newer Docker images across 3 hosts and 18 containers;
  - a written [patch runbook](automation/patch-management.md#patch-runbook);
  - a Discord-approval workflow (built, running in dry-run).
- **PXE network boot** from the UniFi gateway to netboot.xyz, including a Secure Boot chain. See [PXE](networking/pxe-netboot.md).
- **Home Assistant voice** now runs entirely on self-hosted parts, with no cloud subscription:
  - the wake word is detected on the device;
  - a self-hosted AI agent handles speech-to-text and text-to-speech.
- **Echo Show displays:**
  - Echo Show 5 unlocked and converted to a LineageOS + View Assist Home Assistant display.
  - Echo Show 8 turned into a family-hub dashboard.
- **Homepage** rebuilt with widgets for:
  - live WAN and Wi-Fi metrics (Prometheus/UnPoller);
  - Proxmox, Home Assistant, AdGuard and Uptime Kuma.
- **Network audit and hardening (Nov 28):** IoT firewall zone, IPS in block mode, AdGuard replaced the dead Pi-hole as DNS, SNMPv3. See [UniFi](networking/unifi.md#audit-2026-11-28).
- **Tailscale subnet router + exit node**, plus Tailscale Serve HTTPS for Vaultwarden, Fitness Hub and dev apps. See [Remote Access](networking/remote-access.md).
- **Rocky health watch:** the Hermes AI agent checks Proxmox, UniFi, Prometheus, Uptime Kuma and Home Assistant every 5 minutes with its own read-only access. See [Monitoring](monitoring/README.md#rocky--ai-health-watch).
- **Incidents written up:** MoServer running out of memory, the guest rebalance, and Death-Star dropping off the network. See [Proxmox → Incidents](virtualization/proxmox.md#incidents).
- **Documentation corrected** to match the live cluster:
  - Homepage, AdGuard, Tailscale, Uptime Kuma and Home Assistant run on MoServer.
  - Immich runs on Death-Star.
  - n8n runs on the Pi.

---

## Services by Host

### Hogwarts — Media, Metrics & Apps

| Service | Purpose |
|---------|---------|
| [Plex + *arr stack](virtualization/hogwarts.md#plex-media-stack) | Media server with Sonarr, Radarr, Lidarr, Prowlarr, Bazarr, Seerr, qBittorrent behind Gluetun VPN |
| [Tautulli](virtualization/hogwarts.md#tautulli) | Plex statistics and activity |
| [Prometheus + Grafana](monitoring/README.md) | Metrics collection and dashboards |
| [Dockge (monitoring)](virtualization/hogwarts.md#dockge) | UnPoller, SNMP exporter, Ryot |
| [Mealie](virtualization/hogwarts.md#mealie) | Recipe manager and meal planner |
| [Vaultwarden](virtualization/hogwarts.md#vaultwarden) | Self-hosted password manager |
| PegaProx | Proxmox management UI |

### Death-Star — Compute, AI, Dev & Windows

| Service | Purpose |
|---------|---------|
| [Immich](virtualization/death-star.md#immich) | Self-hosted photo and video backup |
| [mo-ai (Hermes agent)](virtualization/death-star.md#mo-ai--hermes-ai-agent) | Self-hosted AI agent: Home Assistant conversation agent plus speech services |
| [AMP](virtualization/death-star.md#amp-game-server-hosting) | Game server management (Minecraft, Satisfactory) |
| [RemoteCodeServer](virtualization/death-star.md#remotecodeserver) | Browser-based dev environment |
| [DC01](virtualization/windows-servers.md) | Windows Server domain controller |
| [Jedi-Archives (OMV)](virtualization/death-star.md#jedi-archives-openmediavault) | OpenMediaVault NAS VM |

### MoServer — Storage & Core Home Services

| Service | Purpose |
|---------|---------|
| [TrueNAS](virtualization/truenas.md) | NAS with ZFS mirrored vdevs (RAID 10 equivalent) |
| [Home Assistant OS](home-assistant/README.md) | Home automation hub |
| [AdGuard Home](networking/dns.md) | Network DNS and ad blocking |
| [Tailscale](networking/remote-access.md) | Mesh VPN / remote access |
| [Uptime Kuma](monitoring/README.md#uptime-kuma) | Service health checks, alerts to Discord |
| [Homepage](dashboards/homepage/README.md) | Homelab dashboard |
| [Fitness Hub](virtualization/moserver.md#fitness-hub) | Self-built training tracker (FastAPI + Postgres + Grafana) |
| family-apps | Baby Buddy |

### automation-pi — Automation & Network Boot

| Service | Purpose |
|---------|---------|
| [n8n](automation/README.md) | Workflow automation (infrastructure reporting and alerting) |
| [netboot.xyz](networking/pxe-netboot.md) | PXE network boot menus for OS installs and rescue tools |

---

## Storage

TrueNAS runs as a VM on MoServer (HP ProLiant MicroServer Gen10), with the physical drives passed through for ZFS. The pool uses **mirrored vdevs**, ZFS's equivalent of RAID 10. An OpenMediaVault VM ("Jedi-Archives") on Death-Star provides more NAS storage.

The [n8n storage forecast](automation/README.md#workflows) workflow tracks storage usage daily.

See the [TrueNAS documentation](virtualization/truenas.md) for pool layout, shares and ZFS details.

---

## Active Directory

Windows Server domain controllers provide Active Directory and DNS for the lab domain. **DC01** runs on Death-Star. See [Windows Servers](virtualization/windows-servers.md).

---

## Design Principles

- **Segment by trust.** Servers, IoT, management and users live on separate VLANs.
- **Least privilege for automation:**
  - Every integration uses a read-only API key or token.
  - Reporting over SSH uses forced-command keys that can run exactly one script.
- **Preview before change.** Anything that could change infrastructure runs in preview or dry-run first, with a documented rollback.
- **No public exposure.** Remote access goes through Tailscale; nothing is port-forwarded.
- **Document like production.** Runbooks, change logs and a weekly status summary follow real IT operations practice.
