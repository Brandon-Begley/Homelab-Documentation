# Death-Star

> The biggest compute node. It runs the AI agent, photo backup, dev tools, game servers and Windows.

| | |
|---|---|
| **Hardware** | Laptop: Intel Core i7-13700H (14 cores / 20 threads), 32 GB RAM, in a docking station |
| **Network** | The dock's USB Ethernet adapter, VLAN 20 |
| **Hypervisor** | Proxmox VE 9.1.4 (newest point release in the cluster) |
| **Role** | Compute, AI, dev, game servers, Windows |

---

## Guests

| ID | Service | Type | Details |
|---:|---------|------|---------|
| 100 | AMP | LXC | Game server management (Minecraft, Satisfactory) by CubeCoders |
| 101 | Win11 | VM | Windows 11 desktop / PXE test target |
| 103 | Win-Serv-DC01 | VM | [Windows Servers](windows-servers.md) |
| 104 | Jedi-Archives-OMV | VM | OpenMediaVault NAS, more shared storage alongside TrueNAS |
| 110 | Immich | LXC | [Immich](../services/immich.md) |
| 114 | Ubuntu | VM | General-purpose Linux VM |
| 117 | mo-ai | LXC | [Rocky AI Agent](../services/rocky-ai-agent.md) |
| 118 | RemoteCodeServer | LXC | Dev environment (below) |
| 120 | Vaultwarden | LXC | Instance 1. See [Open Items](../operations/open-items.md) |

## RemoteCodeServer

- Ubuntu 24.04, used with **VS Code Remote-SSH**: key-based login, no passwordless sudo. Root tasks go through `pct exec` from the host.
- Replaced earlier plans for Coder.
- Hosts **Black Barbell Strength** (IronMind), a Flutter web app with a Supabase backend:
  - the release build and the live dev server are both published to the tailnet with Tailscale Serve;
  - Supabase has row-level security on every table, and access grants were audited in December 2026.

---

## Reliability

> [!WARNING]
> This node's network depends on a USB NIC in a laptop dock. That is why core home services are kept off it ([DD-04](../architecture/design-decisions.md#dd-04-core-home-services-on-moserver)).

| Date | Event |
|------|-------|
| 2026-12-04 | Back online after time away. Immich, mo-ai and RemoteCodeServer migrated in, at about 30 MB/s over the USB NIC |
| 2026-12-05 / 12-09 | Corosync logged a few 1–2 s link blips |
| 2026-12-10 | Dropped out of the cluster at 05:10. Its guests went down with it. See [Incidents](../operations/incidents.md#2026-12-10--death-star-drops-out-of-the-cluster) |

**Fix options:** turn off USB autosuspend (`usbcore.autosuspend=-1`), turn off Energy-Efficient Ethernet, or replace the NIC.

## History

Earlier versions of these docs listed Mealie, Uptime Kuma, Prometheus, Grafana, Coder and n8n here. Mealie, Prometheus and Grafana are on Hogwarts, Uptime Kuma is on MoServer, and n8n is on the Pi.
