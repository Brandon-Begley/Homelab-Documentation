# Public Status Page

My resume site has a [live status page](https://brandon-begley.github.io/Brandon-Begley/status.html) for the homelab's network and servers. GitHub Pages only serves static files, and I didn't want to open anything in the lab to the internet. So the lab pushes a sanitized snapshot out, and the page reads it.

| Item | Detail |
|------|--------|
| Source | Uptime Kuma (CT 111, MoServer), 60-second checks |
| Publisher | `status-push.js`, run every 5 minutes by a systemd timer |
| Destination | A public GitHub Gist (`status.json`) |
| Credential | Fine-grained GitHub token with Gists read/write only |
| Published | 10 monitors: Network (uplink, gateway, switch, AP, DNS) and Servers (3 Proxmox nodes, TrueNAS, OMV) |
| Not published | Everything else, including the media automation stack |

## How it works

1. Uptime Kuma already keeps hourly and daily up/down rollups (`stat_hourly`, `stat_daily`) in its SQLite database.
2. `status-push.js` opens `kuma.db` **read-only** with Kuma's own SQLite module. For each monitor on its allow list, it collects:
   - the latest status and latency;
   - 24-hour, 30-day and 90-day uptime;
   - one uptime ratio per day for the last 90 days.
3. It writes that to the Gist through the GitHub API.
4. The status page fetches the raw Gist file in the visitor's browser and redraws every minute.

The allow list is in the script, with public display names and roles. A new Kuma monitor never appears publicly until I add it there. Hostnames, IPs and Kuma's error messages are never read into the snapshot.

## Files

| File | Installed at |
|------|--------------|
| [status-push.js](status-push.js) | `/opt/homelab-status/status-push.js` |
| [homelab-status.service](homelab-status.service) | `/etc/systemd/system/` |
| [homelab-status.timer](homelab-status.timer) | `/etc/systemd/system/` |
| [homelab-status.env.example](homelab-status.env.example) | `/etc/homelab-status.env` (mode 600, real values) |

The service runs hardened: `ProtectSystem=strict`, `ProtectHome`, `NoNewPrivileges`, and Kuma's folder mounted read-only.

## Operating it

| Task | Command (in CT 111) |
|------|---------------------|
| Preview the snapshot without pushing | `node /opt/homelab-status/status-push.js --print` |
| Push now | `systemctl start homelab-status.service` |
| Last runs | `journalctl -u homelab-status.service -n 20` |
| Next run | `systemctl list-timers homelab-status.timer` |

- To publish another monitor, add its Kuma ID, name and role to `GROUPS` in the script.
- The page shows **"Snapshot is out of date"** once the data is 20 minutes old. That covers the lab being down, the timer stopping and an expired token.
- When the token expires, create a new one with the same single permission and replace `GITHUB_TOKEN` in `/etc/homelab-status.env`.

## Lessons learned

- Pushing a snapshot out was simpler and safer than exposing Kuma's status page through a tunnel. The worst case is a stale page, not a public path into the lab.
- Raw Gist files are cached for about 5 minutes, so the page can be up to about 10 minutes behind. That's fine for a status page; real alerting stays in Discord.
- The history is honest. Death-Star's flaky USB NIC and the time Jedi-Archives was off show as red days, and I left them in.

## Related

- [Monitoring and alerting](../README.md)
- [Uptime Kuma](../README.md#uptime-kuma)
- [Incidents](../../operations/incidents.md)
