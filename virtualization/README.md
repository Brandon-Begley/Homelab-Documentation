# Virtualization

This section documents the virtualization layer. Proxmox VE 9.1 runs on three nodes in **one cluster**, each with a distinct role.

## Nodes

| Node | Role | Key Services |
|------|------|-------------|
| [Hogwarts](hogwarts.md) | Media, metrics, Docker apps | Plex + *arr, Tautulli, Grafana, Prometheus, Dockge, Mealie, Vaultwarden |
| [Death-Star](death-star.md) | Compute, AI, dev, game servers, Windows | Immich, mo-ai (Hermes), AMP, RemoteCodeServer, DC01, OMV, Win11 |
| [MoServer](moserver.md) | Storage + core home services | TrueNAS, Home Assistant OS, AdGuard, Tailscale, Uptime Kuma, Homepage, Fitness Hub |

## Documents

- [Proxmox VE Overview](proxmox.md): cluster, **full guest inventory**, API access, backups, patching
- [Hogwarts](hogwarts.md): media and metrics node
- [Death-Star](death-star.md): compute, AI and Windows node
- [MoServer](moserver.md): storage and core home services node
- [TrueNAS](truenas.md): ZFS NAS VM on MoServer
- [Windows Servers](windows-servers.md): Active Directory domain controllers
