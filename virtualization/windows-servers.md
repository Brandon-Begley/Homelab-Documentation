# Windows Servers

This document covers the Windows Server environment in the homelab.

## Current State (2026-12-16)

| Name | Host | Type | Role |
|------|------|------|------|
| Win-Serv-DC01 (DC01) | Death-Star (VM 103) | Windows Server VM | Domain controller: Active Directory, DNS |
| Win11 | Death-Star (VM 101) | Windows 11 VM | Domain-joinable client / test machine |

> **DC02:** the Homepage dashboard still has a DC02 tile, but there is no DC02 guest in the current Proxmox inventory. It needs to be rebuilt, or the tile removed.

## Patching

Windows VMs are **out of scope** for the Linux update report and are patched with Windows Update. Take a snapshot before any domain controller change.

## Planned Topics

- Active Directory design (OUs, groups, GPOs)
- DNS integration with AdGuard Home (conditional forwarding for the lab domain)
- Second domain controller for redundancy
- Lessons learned
