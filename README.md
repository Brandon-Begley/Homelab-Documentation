# Homelab Documentation

Documentation for my homelab: a three-node Proxmox cluster, a segmented UniFi network, self-hosted apps and a Home Assistant smart home. I keep it up to date the way I would at work, with runbooks, incident write-ups and a changelog.

This repo is public, so host IPs, credentials, remote-access hostnames and personal details are left out.

Last updated: 2026-12-16

![Network topology](diagrams/network-topology.svg)

## Summary

| Area | Setup |
|------|-------|
| Compute | Proxmox VE 9.1 cluster (Hogwarts, Death-Star, MoServer) and a Raspberry Pi 4 for automation |
| Network | UniFi Dream Machine Pro, four VLANs, IoT firewall zone, IPS in block mode |
| DNS | AdGuard Home with DNS-over-HTTPS upstreams |
| Storage | TrueNAS on ZFS mirrors (disk passthrough), plus an OpenMediaVault VM |
| Remote access | Tailscale subnet router and Tailscale Serve, with no admin interfaces exposed to the internet |
| Monitoring | Prometheus, Grafana, UnPoller, SNMPv3, Uptime Kuma, n8n reports |
| Smart home | Home Assistant with local voice control and two converted Echo Show displays |
| Own projects | Fitness Hub (training and nutrition app), Black Barbell (Flutter app) |

## Contents

**Overview**
- [Architecture](architecture/README.md): layout, where each service runs, how monitoring and remote access work
- [Design decisions](architecture/design-decisions.md): why things are set up the way they are
- [Incidents](operations/incidents.md): outages, causes and fixes
- [Changelog](operations/changelog.md)

**Reference**
- [Hardware](hardware/README.md)
- Networking: [overview](networking/README.md), [VLANs](networking/vlans.md), [UniFi](networking/unifi.md), [firewall](networking/firewall.md), [DNS](networking/dns.md), [remote access](networking/remote-access.md), [PXE boot](networking/pxe-netboot.md)
- Compute: [Proxmox cluster](compute/README.md), [Hogwarts](compute/hogwarts.md), [Death-Star](compute/death-star.md), [MoServer](compute/moserver.md), [automation-pi](compute/automation-pi.md), [TrueNAS](compute/truenas.md), [Windows servers](compute/windows-servers.md)
- Services: [catalog](services/README.md), [Home Assistant](services/home-assistant.md), [Rocky AI agent](services/rocky-ai-agent.md), [media stack](services/media-stack.md), [Fitness Hub](services/fitness-hub.md), [Vaultwarden](services/vaultwarden.md), [Mealie](services/mealie.md), [Immich](services/immich.md), [Homepage](services/homepage/README.md), [Docker](services/docker.md)
- [Monitoring](monitoring/README.md)
- [Automation (n8n)](automation/README.md)

**Operations**
- [Patching runbook](operations/patching.md)
- [Backups](operations/backups.md)
- [Open items](operations/open-items.md)

## Principles

- Separate devices by trust. Servers, IoT, network gear and personal devices are on different VLANs, and IoT can only reach what it needs.
- Automation gets read-only access: view-only API keys, audit-only Proxmox roles and SSH keys limited to one command.
- Back up before changing anything, change one thing at a time, and keep a way to roll back.
- Remote access goes through Tailscale. Admin interfaces listen on localhost or the tailnet only.
