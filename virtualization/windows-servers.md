# Windows Servers

This document covers the Windows Server environment in the homelab.

## Current State (2026-12-16)

| Name | Host | Type | Role |
|------|------|------|------|
| Win-Serv-DC01 (DC01) | Death-Star (VM 103) | Windows Server VM | Domain controller: Active Directory, DNS |
| Win11 | Death-Star (VM 101) | Windows 11 VM | Domain-joinable client / test machine |

> **DC02 was retired on 2026-12-04.** MoServer was running out of memory (see [Proxmox → Incidents](proxmox.md#incidents)), and only one domain controller is needed for the lab. A final backup was taken before the VM was destroyed.
>
> Follow-up still to do:
> - run AD metadata cleanup for DC02 on DC01, and confirm DC01 holds all FSMO roles;
> - remove the DC02 tile from Homepage.

## Patching

Windows VMs are **out of scope** for the Linux update report and are patched with Windows Update. Take a snapshot before any domain controller change.

## Planned Topics

- Active Directory design (OUs, groups, GPOs)
- DNS integration with AdGuard Home (conditional forwarding for the lab domain)
- Second domain controller for redundancy
- Lessons learned
