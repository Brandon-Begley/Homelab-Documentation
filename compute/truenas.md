# TrueNAS

> The central NAS: a ZFS pool of mirrored vdevs, running as a VM on MoServer with the physical disks passed through.

| | |
|---|---|
| **Runs on** | VM 122 on [MoServer](moserver.md) |
| **Disks** | Physical passthrough by `/dev/disk/by-id/` |
| **Pool** | Mirrored vdevs (ZFS's RAID 10) |
| **Serves** | SMB (Windows/general), NFS (Linux/Proxmox, media) |
| **Network** | Bridged on VLAN 20 |

---

## Why TrueNAS (and why a VM)

- ZFS: end-to-end checksums, snapshots, replication.
- A web UI with SMB, NFS and iSCSI built in.
- Running it as a VM with **disk passthrough** keeps the hypervisor flexible and still gives ZFS the direct disk access it needs. See [DD-03](../architecture/design-decisions.md#dd-03-truenas-as-a-vm-with-disk-passthrough).

> [!NOTE]
> Passthrough ties TrueNAS to MoServer. It can't be migrated to another node.

## Pool Layout

```
Pool: tank
├── mirror-0
│   ├── Drive 1
│   └── Drive 2
└── mirror-1
    ├── Drive 3
    └── Drive 4
```

| | |
|---|---|
| **Redundancy** | Each mirror can lose one drive |
| **Performance** | Reads spread across both mirrors |
| **Resilver** | Faster than RAID-Z on large drives |
| **Cost** | 50% usable capacity. Losing **both** drives of one mirror loses the pool, so mix vendors and batches |

## Data Protection

| Feature | Status |
|---------|--------|
| ZFS checksums | Always on |
| Scrubs | Scheduled |
| Snapshots | Configured for key datasets |

## Lessons Learned

- Use persistent `/dev/disk/by-id/` paths and pass through **whole disks**, never partitions.
- Size the VM's RAM with the ZFS ARC in mind. It's fixed RAM on a 16 GB host, so it's the first thing the OOM killer goes after ([incident](../operations/incidents.md#2026-12-03--moserver-out-of-memory)).
- TrueNAS must be the **only** thing writing to its disks. Never import the pool on the Proxmox host.
- NFS clients with hard mounts hang when TrueNAS is down. Plan shutdowns with that in mind.
