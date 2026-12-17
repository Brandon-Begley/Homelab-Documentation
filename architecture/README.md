# Architecture

How the homelab fits together: the network, where each service runs, and how monitoring, remote access and the smart home are wired up.

![Network topology](../diagrams/homelab-network-2026-12.svg)

## Layers

| Layer | Setup | Details |
|-------|-------|---------|
| Internet | AT&T fiber into a UniFi Dream Machine Pro (IPS, Smart Queues) | [UniFi](../networking/unifi.md) |
| Network | Four VLANs, IoT firewall zone, one SSID with per-client VLAN overrides | [VLANs](../networking/vlans.md), [firewall](../networking/firewall.md) |
| DNS | AdGuard Home for every VLAN and the tailnet | [DNS](../networking/dns.md) |
| Compute | Proxmox VE 9.1 cluster with three nodes, plus a Raspberry Pi 4 | [Compute](../compute/README.md) |
| Storage | TrueNAS (ZFS mirrors, disk passthrough) and OpenMediaVault | [TrueNAS](../compute/truenas.md) |
| Apps | LXCs with native installs or Docker (Dockge); VMs for appliance OSes and Windows | [Services](../services/README.md) |
| Monitoring | Prometheus and Grafana, Uptime Kuma, n8n reports, Hermes health checks | [Monitoring](../monitoring/README.md) |
| Remote access | Tailscale subnet router, exit node and Serve | [Remote access](../networking/remote-access.md) |

## Where services run

| Host | Role | Services |
|------|------|----------|
| Hogwarts | Media, metrics, apps | Plex and the *arr stack, Tautulli, Prometheus, Grafana, Dockge (UnPoller, SNMP exporter, Ryot), Mealie, Vaultwarden, PegaProx |
| Death-Star | AI, dev, Windows | Immich, mo-ai (Hermes agent), RemoteCodeServer, AMP game servers, DC01, Win11, OpenMediaVault |
| MoServer | Storage and core home services | TrueNAS, Home Assistant OS, AdGuard Home, Tailscale, Uptime Kuma, Homepage, Fitness Hub, family-apps |
| automation-pi | Automation | n8n, netboot.xyz |

How services are placed:
- MoServer runs the services the house depends on every day: DNS, remote access, uptime checks and Home Assistant. It's the most reliable node and gets patched last.
- Death-Star has the most CPU, so it gets the heavier and more experimental workloads.
- Media and metrics stay together on Hogwarts.
- Automation runs on a separate Pi so reports keep working when a Proxmox node is down.

The full guest list is in the [Proxmox guest inventory](../compute/README.md#guest-inventory).

## Monitoring and alerts

| Source | Collected by | Ends up in |
|--------|--------------|------------|
| UniFi API | UnPoller, n8n, Hermes | Prometheus, Grafana, Discord |
| UDM Pro and AP (SNMPv3) | SNMP exporter | Prometheus, Grafana, Homepage |
| Proxmox hosts | node_exporter | Prometheus, Grafana |
| Proxmox API (read-only) | n8n, Hermes | Discord |
| Every service (HTTP, ping, port) | Uptime Kuma | Discord, Home Assistant, Homepage |

All infrastructure alerts and reports go to Discord. Home Assistant phone notifications are kept for the house (presence, briefings, reminders). More detail: [Monitoring](../monitoring/README.md), [Automation](../automation/README.md), [Hermes](../services/hermes-ai-agent.md).

## Remote access

- Phones and laptops join the tailnet. The Tailscale subnet router on MoServer routes to all four VLANs, and it can also be used as an exit node.
- Apps that need HTTPS (Vaultwarden, Fitness Hub, n8n, dev apps) run Tailscale Serve inside their own container and get a real certificate.
- The tailnet uses AdGuard for DNS.
- No admin interface is port-forwarded.

More detail: [Remote access](../networking/remote-access.md).

## Smart home

- Devices sit on the IoT VLAN and talk to Home Assistant. They can't reach the other servers.
- The Echo Show 5 does wake-word detection on the device. Speech-to-text, the conversation agent and text-to-speech all run on Hermes (mo-ai) on Death-Star.
- Fitness Hub publishes to Home Assistant over MQTT. Baby Buddy, Mealie, Tautulli and Immich feed it through integrations.
- The displays can't reach the photo or media servers directly, so Home Assistant proxies every image they show.

More detail: [Home Assistant](../home-assistant/README.md), [firewall](../networking/firewall.md).
