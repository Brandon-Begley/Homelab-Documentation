# Backups

> The current backup state, stated honestly: the most important guests are covered nightly with off-node copies, but a proper backup target for everything else hasn't been chosen yet.

## Coverage

| Guest | In-app backup | Proxmox job | Off-node copy |
|-------|---------------|-------------|---------------|
| Home Assistant (119) | Daily local HA backup | `ha-nightly` 03:00, keep 3 | Hogwarts pulls 04:30, keeps 2 |
| family-apps (124) | — | `ha-nightly` 03:00, keep 3 | Hogwarts pulls 04:30, keeps 2 |
| Fitness Hub (126) | DB dump 02:45 | `ha-nightly` 03:00, keep 3 | Hogwarts pulls 04:30, keeps 2 |
| Vaultwarden (127) | SQLite `.backup` 02:30, keep 14 | `vaultwarden-nightly` 03:15, keep 7 | Copied to MoServer 03:45, keeps 7 |
| Everything else | — | Deferred | — |

```mermaid
gantt
    title Nightly backup timeline
    dateFormat HH:mm
    axisFormat %H:%M
    section In-app
    Vaultwarden SQLite     :02:30, 10m
    Fitness Hub DB dump    :02:45, 10m
    section Proxmox
    ha-nightly (119,124,126) :03:00, 20m
    vaultwarden-nightly      :03:15, 10m
    section Off-node
    Vaultwarden → MoServer   :03:45, 10m
    HA dumps → Hogwarts      :04:30, 15m
```

Proxmox jobs use **zstd** compression and **snapshot** mode.

---

## Auditing

- The n8n [backup audit](../automation/README.md#workflows) runs **daily at 07:00** and checks every guest against an expected backup age. A failure is a **critical** Discord alert.
- Deferred guests have a review date of **2027-01-31**. When it passes, they automatically flip back to "unknown" and alert, so they can't be forgotten.

## Gaps

- **No dedicated backup target yet** (Proxmox Backup Server or a NAS share). The host disks are too small for everything. Tracked in [Open Items](open-items.md).
- Home Assistant Cloud backups stopped when the subscription lapsed. The cloud agent was removed, and HA now relies on local backups plus the VM dump.

## Before Risky Changes

- Take a guest **snapshot** (`pct snapshot` / `qm snapshot`) before every patch or config change.
- Take a one-off **vzdump** before destroying a guest. DC02 and Pi-hole both got one.
- **Databases:** `pg_dump`/`pg_dumpall` before image updates or bulk imports.
