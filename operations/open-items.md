# Open Items

> Known issues and planned work, grouped by area. Finished items move to the [Changelog](changelog.md).

## Infrastructure

| Item | Why it matters | Priority |
|------|----------------|:--------:|
| Choose a backup target (PBS or a NAS share) | Most guests have no scheduled backup. See [Backups](backups.md#gaps) | 🔴 High |
| Fix the Proxmox repos on every node | Must happen before any host upgrade. See [audit](incidents.md#2026-12-03--proxmox-repository-audit) | 🔴 High |
| Death-Star NIC: read the journal, then fix it or replace the NIC | The node has dropped out of the cluster | 🟠 Medium |
| Retire one of the two Vaultwarden instances (120 / 127) | Two sources of truth for passwords | 🟠 Medium |
| AD metadata cleanup for DC02, confirm FSMO roles on DC01 | A leftover DC object in AD | 🟠 Medium |
| Swap the cable on the UDM port with RX errors | Errors on a server link | 🟡 Low |
| Upgrade Tautulli's container to Debian 13 | The last Debian 12 guest | 🟡 Low |
| Bring the cluster to one PVE point release | The nodes run 9.1.1 / 9.1.2 / 9.1.4 | 🟡 Low |

## Networking

| Item | Priority |
|------|:--------:|
| Write the full UDM firewall rule set into [Firewall](../networking/firewall.md) | 🟡 Low |
| A separate IoT SSID, so the main SSID can move to WPA3 | 🟡 Low |
| An internet-only guest network | 🟡 Low |
| Tailscale ACLs for per-service access | 🟡 Low |
| Verify the PXE Secure Boot chain on a physical PC | 🟡 Low |

## Monitoring and Automation

| Item | Priority |
|------|:--------:|
| Read-only access for TrueNAS and OMV, so the storage forecast covers them | 🟠 Medium |
| Publish n8n's patch-approval workflow (now in dry-run) | 🟡 Low |
| Fitness Hub weekly training summary in n8n | 🟡 Low |

## Dashboards and Smart Home

| Item | Priority |
|------|:--------:|
| Homepage clean-up: Satisfactory link, node names in descriptions, remove DC02, add Death-Star | 🟡 Low |
| Restore card-mod styling broken by HA 2026.12 on markdown/history cards | 🟡 Low |
| Better placement for the BT proxy, so all reptile thermometers report | 🟡 Low |
