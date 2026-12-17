# Operations

> How the lab is run day to day: patching, backups, incidents, and the list of known issues.

| Page | Use it for |
|------|-----------|
| [Patching Runbook](patching.md) | The monthly patch window, update reports, Discord approvals |
| [Backups](backups.md) | What's backed up, where, how often, and what isn't yet |
| [Incidents](incidents.md) | Post-incident reviews |
| [Open Items](open-items.md) | Known issues and planned work |
| [Changelog](changelog.md) | Dated history of notable changes |

## Operating Rules

1. **Snapshot first, change one thing, check it, then move on.** If a check fails, roll back first and investigate afterwards.
2. **Back up config before editing it.** Dated `*.bak-YYYYMMDD` copies or JSON exports.
3. **Be home** for anything that can cut remote access (Tailscale, MoServer reboots, UDM changes).
4. **Write it down.** Every change gets a changelog entry, and every outage gets an incident review.
