# Proxmox Virtualization Environment

Proxmox VE is the core virtualization platform. It runs on three physical nodes, **Hogwarts**, **Death-Star** and **MoServer**, joined in **one cluster**.

The goal is hands-on experience with enterprise-style virtualization while running real services used every day.

---

## Why Proxmox

- Native support for both VMs and LXC containers
- Web-based management, clustering, snapshots and backups
- Strong networking and VLAN capabilities
- A full REST API with fine-grained roles, which lets automation run on read-only tokens
- Widely used in homelab and small enterprise environments

---

## Cluster Overview

| Node | Primary Role | PVE version (2026-12-16) |
|------|-------------|--------------------------|
| [Hogwarts](hogwarts.md) | Media, metrics, Docker apps | 9.1.2 |
| [Death-Star](death-star.md) | Compute, AI, dev, game servers, Windows | 9.1.4 |
| [MoServer](moserver.md) | TrueNAS storage + core home services | 9.1.1 |

- All nodes are on **VLAN 20 (Homelab / Servers)** and are managed over HTTPS.
- Three nodes means the cluster needs **2 of 3** for quorum. Rule: **never have two hosts down at the same time.**
- The nodes are on different point releases. The patch runbook brings them to the same version.
- There is no shared storage. Guests move between nodes by restarting, not live migration.

---

## Guest Inventory

From the live cluster on 2026-12-16 (queried by n8n with a read-only audit token).

| ID | Name | Type | Node | Purpose |
|----|------|------|------|---------|
| 100 | AMP | LXC | Death-Star | Game server management (Minecraft, Satisfactory) |
| 101 | Win11 | VM | Death-Star | Windows 11 desktop/test VM |
| 102 | tautulli | LXC | Hogwarts | Plex statistics (still on Debian 12) |
| 103 | Win-Serv-DC01 | VM | Death-Star | Windows Server domain controller |
| 104 | Jedi-Archives-OMV | VM | Death-Star | OpenMediaVault NAS |
| 105 | plex | LXC | Hogwarts | Plex + *arr stack in Docker (Dockge) |
| 107 | dockge | LXC | Hogwarts | Dockge: UnPoller, SNMP exporter, Ryot |
| 108 | mealie | LXC | Hogwarts | Recipe manager |
| 109 | homepage | LXC | MoServer | Homepage dashboard |
| 110 | immich | LXC | Death-Star | Photo/video backup (native install) |
| 111 | uptimekuma | LXC | MoServer | Uptime monitoring |
| 112 | grafana | LXC | Hogwarts | Dashboards |
| 113 | prometheus | LXC | Hogwarts | Metrics |
| 114 | Ubuntu | VM | Death-Star | General-purpose Ubuntu VM |
| 115 | modysseus | LXC | Hogwarts | AI/LLM service (Odysseus) |
| 116 | pegaprox | LXC | Hogwarts | Proxmox management UI |
| 117 | mo-ai | LXC | Death-Star | Hermes AI agent (Ubuntu 24.04) |
| 118 | RemoteCodeServer | LXC | Death-Star | Browser dev environment (Ubuntu 24.04) |
| 119 | homeassistant | VM | MoServer | Home Assistant OS |
| 120 | vaultwarden | LXC | Death-Star | Password manager (instance 1) |
| 121 | adguard | LXC | MoServer | DNS / ad blocking |
| 122 | truenas | VM | MoServer | ZFS NAS (disk passthrough) |
| 123 | tailscale | LXC | MoServer | Remote access |
| 124 | family-apps | LXC | MoServer | Baby Buddy |
| 126 | fitnesshub | LXC | MoServer | Fitness Hub (self-built) |
| 127 | vaultwarden | LXC | Hogwarts | Password manager (instance 2) |

**Open item:** there are two Vaultwarden instances (120 and 127). The plan is to confirm which one is in use and retire the other.

---

## Automation Access (Read-Only API)

n8n reads the cluster through a dedicated Proxmox user and API token:

| Item | Value |
|------|-------|
| User | `n8n-audit@pve` |
| Role | `PVEAuditor` on `/` (read-only, cluster-wide) |
| Used for | Backup audit (daily), storage forecast (daily), guest inventory |

The token can't start, stop, change or delete anything.

---

## Backups

The [backup audit workflow](../automation/README.md#workflows) runs daily at 07:00 and checks every guest against an expected backup age.

**Current state (honest):**
- A proper backup target (Proxmox Backup Server or NAS) **has not been chosen yet**. The host disks are too small to hold backups of everything.
- Most guests are marked **deferred**, with a review date of 2027-01-31. When that date passes they automatically flip back to "unknown" and raise an alert, so they can't be forgotten.
- Four important guests are still audited now: Home Assistant (119), family-apps (124), Fitness Hub (126) and Vaultwarden (127).
- A failed backup is a **critical** Discord alert.

Snapshots are used before every change (see [Patch Management](../automation/patch-management.md)).

---

## Patching

See [Patch Management](../automation/patch-management.md). In short:
- A weekly report covers pending packages on all 3 hosts and 18 running containers, plus newer Docker images.
- A runbook sets the order: low-risk containers, then hosts one at a time, then important apps.
- Patching is monthly, on the second Saturday.

Baseline on 2026-12-16: **2,864 pending packages, 1,532 of them security updates.**

---

## Virtualization Design Principles

| Use Case | Technology | Reason |
|----------|-----------|--------|
| Windows workloads (AD/DNS, desktop) | VM | Full OS isolation |
| Appliance OSes (Home Assistant OS, TrueNAS, OMV) | VM | They ship as full OS images |
| Direct hardware access (TrueNAS) | VM + disk passthrough | ZFS needs direct disk control |
| Lightweight Linux services | LXC | Lower overhead, fast startup, snapshot-friendly |
| Multi-container apps | Docker inside LXC, managed by Dockge | Upstream ships Compose files |

---

## Lessons Learned

- Three nodes in one cluster means quorum matters. Patch one host at a time and check `pvecm status` between them.
- Keep the enterprise repos **disabled** and `pve-no-subscription` **enabled** when there's no subscription, or `apt update` fails with a 401 error.
- If `apt dist-upgrade` ever offers to **remove** `proxmox-ve`, stop. The repositories are wrong.
- A read-only `PVEAuditor` token is enough for inventory, backup auditing and storage reporting.
- Container snapshots depend on the storage type. Check the snapshot button works *before* a patch window.

---

## Backup Jobs in Place

Until a proper backup target exists, these jobs protect the most important guests:

| Job | Guests | When | Retention | Off-node copy |
|-----|--------|------|-----------|---------------|
| `ha-nightly` | Home Assistant (119), family-apps (124), Fitness Hub (126) | 03:00 | keep-last 3, zstd, snapshot mode | Hogwarts pulls the newest dumps at 04:30 (keeps 2) |
| `vaultwarden-nightly` | Vaultwarden (127) | 03:15 | keep-last 7 | Hogwarts copies the newest dump to MoServer at 03:45 (keeps 7) |
| In-app | Vaultwarden SQLite (02:30, keep 14), Fitness Hub DB (02:45) | nightly | — | Included in the guest dumps above |

Home Assistant's own backups used to go to Home Assistant Cloud. That subscription lapsed, so HA now keeps daily **local** backups only, and the VM dump above covers it off-node.

---

## Incidents

### 2026-12-03: MoServer out of memory
- **What happened:** the 16 GB host was overcommitted: a Windows DC (8 GB), Home Assistant (4 GB), TrueNAS (8 GB, fixed, ballooning off) plus several LXCs. Home Assistant's Supervisor hung, then the kernel's OOM killer killed the TrueNAS VM.
- **Recovery:**
  - rebooted Home Assistant cleanly;
  - moved two LXCs (modysseus, PegaProx) to Hogwarts;
  - left TrueNAS off for the time being. Its disks are passed through to MoServer, so it can't run on another node.
- **Side effect:** Hogwarts' load average climbed while its CPU sat idle. That was a hard NFS mount to TrueNAS hanging.
- **Lessons:**
  - add up *fixed* RAM before adding a guest; a ZFS VM with ballooning off uses all of its RAM;
  - hard NFS mounts hang their clients when the NAS goes away.

### 2026-12-04: Rebalance
- Death-Star came back online. Immich, mo-ai and RemoteCodeServer moved to it.
- DC02 was destroyed after a final backup (see [Windows Servers](windows-servers.md)).
- Core services stayed on MoServer.

### 2026-12-10: Death-Star dropped out of the cluster
The dock's USB NIC hung. See [Death-Star → Reliability](death-star.md#reliability).

---

## Repository Audit (2026-12-03)

A read-only audit of every node and container found repository problems that must be fixed **before** any host upgrade:
- **Ceph enterprise repo** enabled with no subscription, giving 401 errors.
- A stray `pve-no-subscription.list` pointing at **bookworm** on trixie (PVE 9) hosts.
- One node had the PVE enterprise repo enabled and **no** trixie no-subscription repo. PVE packages were invisible to apt, and apt would have swapped `zfsutils-linux` for Debian's build.

Lesson: check everything in `/etc/apt/sources.list.d/` on every node, not just the main sources file.
