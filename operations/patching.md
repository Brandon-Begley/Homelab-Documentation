# Patching Runbook

> Patching is rolled out in phases, the way it would be at work: **visibility first, then approval, then automation.**

| Phase | What | Status |
|-------|------|--------|
| 1. Report | Weekly report of pending updates on hosts, containers and Docker images | ✅ **Live** |
| 2. Approve | Discord bot posts the list; react ✅/❌; snapshot → update → health check → automatic rollback | 🧪 Built, **dry-run** |
| 3. Automate | Hands-off updates for low-risk containers | ⏸️ Waiting for a proper backup target |

**On this page:** [Report](#phase-1-update-report) · [SSH Key Design](#ssh-key-design) · [Approvals](#phase-2-discord-approvals-dry-run) · [Runbook](#the-monthly-runbook) · [Docker Apps](#docker-apps) · [Schedule](#schedule)

---

## Phase 1: Update Report

n8n workflow 06 runs **every Monday at 07:30**. On each Proxmox host, a report script:
- lists pending package updates on the host and in every running LXC (apt/apk). It refreshes only the package index and installs nothing;
- checks each running Docker image's registry for a newer digest using **HEAD requests** (no pulls, nothing counts against rate limits). It supports Docker Hub, ghcr.io, lscr.io and quay.io.

Results go to Data Tables and an "Updates waiting" card in the 08:00 weekly summary.

**First live run (2026-12-16):**
- 3 hosts and 18 containers, 0 errors;
- **2,864** pending packages, **1,532** of them security fixes;
- 22 Docker apps: 13 with newer images, 6 current, 3 built locally.

### SSH Key Design

The report runs over SSH with a key that can do exactly one thing:

```
restrict,from="<automation-pi>",command="/usr/local/sbin/n8n-update-report" ssh-ed25519 AAAA... n8n-update-report
```

| Option | Effect |
|--------|--------|
| `command=` | Whatever is asked, only the report script runs |
| `from=` | Accepted only from the automation-pi |
| `restrict` | No shell, terminal, port, agent or X11 forwarding |

- The private key lives only in n8n's encrypted credential store.
- One installer, run once in any node's shell, deploys the script and key to all three nodes. It also has an `uninstall` mode.

---

## Phase 2: Discord Approvals (dry-run)

1. **Mon 09:00:** a Discord bot posts the containers that have updates.
2. **React ✅** to approve, or **❌** to skip the week. Only the owner's reaction counts, and requests expire after 48 h.
3. Each approved container is handled **one at a time**:
   - snapshot `n8n_prepatch_YYYYMMDD_HHMM`;
   - update;
   - health check (services, Docker containers, optional URL);
   - **automatic rollback** if the check fails.
4. Results are posted as a reply to the approval message.

Guardrails:
- A **separate** forced-command key runs only `check | apply | rollback | prune`, on containers only, never hosts or VMs.
- Any container can be opted out in `patch_policy` (`allowed = false`).
- n8n deletes its **own** snapshots after 7 days. Snapshots taken by hand are never touched.

---

## The Monthly Runbook

> [!IMPORTANT]
> **Snapshot first, change ONE thing, check it, then move on.** If a check fails, roll back first and investigate afterwards.

### Before the window
- [ ] Be **home**. Updating Tailscale or rebooting MoServer can cut off remote access.
- [ ] Add an Uptime Kuma maintenance window.
- [ ] `pvecm status`: Quorate, 3 nodes.
- [ ] Repos: enterprise (including Ceph) **disabled**, `pve-no-subscription` **enabled** for the correct Debian release.
- [ ] Snapshots work, and each root disk has 3 GB or more free.

### Per container
```bash
pct snapshot ID prepatch_$(date +%Y%m%d)
pct exec ID -- bash -c "apt update && apt full-upgrade -y && apt autoremove -y"
pct exec ID -- systemctl --failed        # expect 0 units
# rollback if needed:
pct rollback ID prepatch_YYYYMMDD
```

### Order
| Phase | Targets | Notes |
|-------|---------|-------|
| **A. Low-risk containers** | adguard → homepage → grafana → prometheus → pegaprox → mealie → tautulli → uptimekuma → tailscale | Do tailscale only while at home |
| **B. Hosts, one at a time** | Death-Star → Hogwarts → MoServer | Shut the guests down, `apt dist-upgrade`, reboot, check quorum and guests. Wait 30 min between hosts |
| **C. Important apps** | Vaultwarden, family-apps, Fitness Hub, Plex, Dockge, Immich (OS only), mo-ai, RemoteCodeServer | Take a fresh backup + snapshot first |

> [!CAUTION]
> If `apt dist-upgrade` offers to **remove** `proxmox-ve`, stop. The repositories are wrong.
> If a host won't boot after an update, boot the previous kernel and pin it with `proxmox-boot-tool kernel pin` while you investigate.

## Docker Apps

- Update in the same window, after the container's OS: in Dockge, open the stack and click **Update**.
- Update **gluetun and qBittorrent together**, then check qBittorrent's public IP is the VPN's.
- **Postgres** (ryot-db, fitnesshub-db): `pg_dumpall` first, minor updates only, never change the major tag in place.
- **Immich:** in its own window, never alongside other changes.

## Schedule

| When | What |
|------|------|
| Every Monday | Automatic "Updates waiting" Discord card |
| 2nd Saturday, monthly | Patch window: A → B → C → Docker |
| Urgent security fix (OpenSSH, OpenSSL…) | Patch internet-facing containers the same day |
| Windows VMs | Windows Update, snapshot first. Outside this report |
