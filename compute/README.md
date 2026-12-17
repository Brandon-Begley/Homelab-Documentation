# Compute — Proxmox Cluster

> Three Proxmox VE nodes in one cluster, each with its own job, plus a Raspberry Pi for automation that sits outside the cluster.

**On this page:** [Nodes](#nodes) · [Cluster](#cluster) · [Guest Inventory](#guest-inventory) · [Automation Access](#automation-access-read-only) · [Lessons](#lessons-learned)

---

## Nodes

| Node | Hardware | Role | PVE (2026-12-16) |
|------|----------|------|------------------|
| [Hogwarts](hogwarts.md) | Primary node | Media, metrics, Docker apps | 9.1.2 |
| [Death-Star](death-star.md) | i7-13700H laptop, 32 GB, docked | Compute, AI, dev, game servers, Windows | 9.1.4 |
| [MoServer](moserver.md) | HP MicroServer Gen10, 16 GB | Storage + core home services | 9.1.1 |
| [automation-pi](automation-pi.md) | Raspberry Pi 4 (not in the cluster) | n8n, netboot.xyz | — |

Related: [TrueNAS](truenas.md) · [Windows Servers](windows-servers.md)

## Cluster

- All nodes are on **VLAN 20** and are managed over HTTPS.
- Three nodes means **2 of 3 for quorum**. Rule: **never have two hosts down at the same time.**
- The nodes are on different point releases. The [patch runbook](../operations/patching.md) brings them to the same version.
- **No shared storage:** guests move between nodes by restart migration, not live migration.

---

## Guest Inventory

From the live cluster on 2026-12-16, read by n8n with a read-only audit token.

| ID | Name | Type | Node | Purpose |
|---:|------|:----:|------|---------|
| 100 | AMP | LXC | Death-Star | Game server management (Minecraft, Satisfactory) |
| 101 | Win11 | VM | Death-Star | Windows 11 desktop / PXE test target |
| 102 | tautulli | LXC | Hogwarts | Plex statistics (still on Debian 12) |
| 103 | Win-Serv-DC01 | VM | Death-Star | Domain controller |
| 104 | Jedi-Archives-OMV | VM | Death-Star | OpenMediaVault NAS |
| 105 | plex | LXC | Hogwarts | Plex + *arr stack (Docker) |
| 107 | dockge | LXC | Hogwarts | UnPoller, SNMP exporter, Ryot (Docker) |
| 108 | mealie | LXC | Hogwarts | Recipe manager (native) |
| 109 | homepage | LXC | MoServer | Homepage dashboard |
| 110 | immich | LXC | Death-Star | Photo/video backup (native, GPU) |
| 111 | uptimekuma | LXC | MoServer | Uptime monitoring |
| 112 | grafana | LXC | Hogwarts | Dashboards |
| 113 | prometheus | LXC | Hogwarts | Metrics |
| 114 | Ubuntu | VM | Death-Star | General-purpose Linux VM |
| 115 | modysseus | LXC | Hogwarts | AI/LLM service (Odysseus) |
| 116 | pegaprox | LXC | Hogwarts | Proxmox management UI |
| 117 | mo-ai | LXC | Death-Star | [Rocky](../services/rocky-ai-agent.md) (Hermes agent) |
| 118 | RemoteCodeServer | LXC | Death-Star | Dev environment |
| 119 | homeassistant | VM | MoServer | [Home Assistant OS](../services/home-assistant.md) |
| 120 | vaultwarden | LXC | Death-Star | Password manager (instance 1) |
| 121 | adguard | LXC | MoServer | [DNS](../networking/dns.md) |
| 122 | truenas | VM | MoServer | [ZFS NAS](truenas.md) |
| 123 | tailscale | LXC | MoServer | [Remote access](../networking/remote-access.md) |
| 124 | family-apps | LXC | MoServer | Baby Buddy (Docker) |
| 126 | fitnesshub | LXC | MoServer | [Fitness Hub](../services/fitness-hub.md) (Docker) |
| 127 | vaultwarden | LXC | Hogwarts | [Password manager](../services/vaultwarden.md) (instance 2) |

> [!NOTE]
> There are two Vaultwarden instances (120 and 127). Retiring one is tracked in [Open Items](../operations/open-items.md).

---

## Automation Access (Read-Only)

| Identity | Role | Used by |
|----------|------|---------|
| `n8n-audit@pve` (API token) | `PVEAuditor` on `/` | Backup audit, storage forecast, guest inventory |
| Rocky's monitoring user (API token) | Custom audit-only role | [Rocky health watch](../monitoring/README.md#rocky--ai-health-watch) |
| Homepage dashboard (API token) | `PVEAuditor` | Node widgets |

None of these tokens can start, stop, change or delete anything. Unused accounts are removed (one was deleted on 2026-12-04).

---

## Lessons Learned

- In a three-node cluster, quorum matters. Patch one host at a time and run `pvecm status` in between.
- With no subscription: enterprise repos (**including Ceph's**) off, `pve-no-subscription` on, for the **right Debian release**. Check every file in `/etc/apt/sources.list.d/`. See the [repository audit](../operations/incidents.md#2026-12-03--proxmox-repository-audit).
- If `apt dist-upgrade` ever offers to **remove** `proxmox-ve`, stop. The repos are wrong.
- Add up **fixed** RAM before adding a guest. ZFS VMs with ballooning off use all of theirs. See the [OOM incident](../operations/incidents.md#2026-12-03--moserver-out-of-memory).
- Enable (don't just start) every service a guest depends on, or it won't come back after a migration.
- Container snapshots depend on the storage type. Check the snapshot button works **before** a patch window.
- When `pct exec` hangs on a container, read its files from the host via `/proc/<pid>/root`.
