# Windows Servers

> Active Directory and DNS for the lab domain, plus a Windows 11 client to test against.

| Name | Host | Type | Role |
|------|------|------|------|
| Win-Serv-DC01 | Death-Star (VM 103) | Windows Server | Domain controller: AD DS, DNS |
| Win11 | Death-Star (VM 101) | Windows 11 | Domain-joinable client, PXE test target |

---

## DC02 (retired 2026-12-04)

DC02 was destroyed after a final backup. MoServer was short on memory, and the lab needs only one DC. See [DD-10](../architecture/design-decisions.md#dd-10-one-domain-controller).

Follow-up (tracked in [Open Items](../operations/open-items.md)):
- run AD metadata cleanup for DC02 and confirm DC01 holds all FSMO roles;
- remove the DC02 tile from Homepage.

## Patching

Windows VMs are **outside** the Linux update report. They are patched with Windows Update. Take a snapshot before any domain controller change.

## Planned

- Active Directory design write-up (OUs, groups, GPOs).
- Conditional forwarding from AdGuard Home for the lab domain.
- A second DC for redundancy practice.
