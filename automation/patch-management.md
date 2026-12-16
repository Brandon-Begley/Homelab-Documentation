# Patch Management

Patching is built in phases, the way it would be rolled out at work: **visibility first, then approval, then automation.**

| Phase | What | Status |
|-------|------|--------|
| 1. Report | Weekly report of pending updates on hosts, containers and Docker images | **Live** |
| 2. Approve | Discord bot posts the update list; react ✅ / ❌; snapshot → update → health check → automatic rollback | Built, **dry-run** |
| 3. Automate | Hands-off updates for low-risk containers | Waits until backups have a proper target |

---

## Phase 1: Update Report

Workflow 06 runs every **Monday at 07:30**. On each Proxmox host it runs a report script that:
- lists pending package updates on the host and in every running LXC container (apt / apk). It refreshes only the package index and installs nothing;
- lists the running Docker containers in each LXC and checks each image's registry for a newer digest using **HEAD requests** (no pulls, and nothing counts against Docker Hub limits). It works with Docker Hub, ghcr.io, lscr.io and quay.io.

Results land in Data Tables and on a Discord "Updates waiting" card in the 08:00 weekly summary.

**First live run (2026-12-16):**
- 3 hosts and 18 running containers, 0 errors;
- **2,864** pending packages, **1,532** of them security fixes;
- 22 Docker apps: 13 had newer images, 6 were current, 3 were built locally.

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

The private key exists only inside n8n's encrypted credential store. One installer, run once in any node's shell, deploys the script and key to all three nodes. It also has an `uninstall` mode.

---

## Phase 2: Discord Approvals (dry-run)

- **Mon 09:00:** a Discord bot posts the containers that have updates.
- **React ✅** to approve the list or **❌** to skip the week. Only the owner's reaction counts, and requests expire after 48 h.
- On approval, each container is handled **one at a time**:
  1. snapshot `n8n_prepatch_YYYYMMDD_HHMM`;
  2. update;
  3. health check (services, Docker containers, optional URL);
  4. **automatic rollback** if the check fails.
- Results are posted as a reply to the approval message.
- A **second, separate** forced-command key runs only `check | apply | rollback | prune`. It works on containers only, never hosts or VMs.
- Any container can be pulled out of approvals in the `patch_policy` table (`allowed = false`).
- n8n deletes its own snapshots after 7 days. Snapshots taken by hand are never touched.

---

## Patch Runbook

The manual monthly process, also used until Phase 2 goes live.

**Rule: snapshot first, change ONE thing, check it, then move on. If a check fails, roll back first and investigate afterwards.**

### Before the window
- Plan to be home. Updating Tailscale or rebooting MoServer can cut off remote access.
- Add an Uptime Kuma maintenance window.
- `pvecm status`: Quorate, 3 nodes.
- Repos: enterprise **disabled**, `pve-no-subscription` **enabled**.
- Check that snapshots work, and that each root disk has 3 GB or more free.

### Per container
```
pct snapshot ID prepatch_$(date +%Y%m%d)
pct exec ID -- bash -c "apt update && apt full-upgrade -y && apt autoremove -y"
pct exec ID -- systemctl --failed        # expect 0 units
# rollback if needed:
pct rollback ID prepatch_YYYYMMDD
```

### Order
1. **Phase A, low-risk containers:** adguard → homepage → grafana → prometheus → pegaprox → mealie → tautulli → uptimekuma → tailscale (at home).
2. **Phase B, hosts, one at a time:**
   - Order: Death-Star → Hogwarts → MoServer (MoServer runs DNS, Tailscale and monitoring).
   - Shut the guests down, run `apt dist-upgrade`, reboot, then check quorum and guests.
   - Wait 30 minutes between hosts.
3. **Phase C, important apps** (fresh backup + snapshot): Vaultwarden, family-apps, Fitness Hub, Plex, Dockge, Immich (OS only), mo-ai, RemoteCodeServer.

### Docker Apps
- Update in the same window, with the same snapshot, after the container's OS. In Dockge, open the stack and click **Update**.
- Update **gluetun and qBittorrent together**. Afterwards, check qBittorrent's public IP is the VPN's.
- **Postgres** (ryot-db, fitnesshub-db):
  - `pg_dumpall` first;
  - minor updates only;
  - never change the major version tag in place.
- **Immich** is updated on its own, never in the same window as other changes.

### Schedule
| When | What |
|------|------|
| Every Monday | Automatic "Updates waiting" Discord card |
| 2nd Saturday monthly | Patch window (A → B → C → Docker) |
| Urgent security fix (OpenSSH, OpenSSL…) | Patch internet-facing containers the same day |

If a host doesn't boot after an update, boot the previous kernel and pin it with `proxmox-boot-tool kernel pin` while investigating.
