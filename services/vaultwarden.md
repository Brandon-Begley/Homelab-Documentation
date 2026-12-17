# Vaultwarden

> A self-hosted, Bitwarden-compatible password manager for the whole family. It replaced a commercial password manager in December 2026.

| | |
|---|---|
| **Runs on** | LXC `vaultwarden` (CT 127) on [Hogwarts](../compute/hogwarts.md): unprivileged Debian 13, Docker Compose |
| **Access** | Tailnet only. No port forwards |
| **Admin panel** | Turned off (no admin token is set) |
| **Backups** | Three layers, nightly |

> [!NOTE]
> A second instance (CT 120) exists on Death-Star. Retiring one is tracked in [Open Items](../operations/open-items.md).

---

## Design

It holds every family password, so backups and HTTPS got more care here than anywhere else.

```mermaid
flowchart LR
    away["Phone away"] -- tailnet --> serve["Tailscale Serve<br/>(in container)"]
    homec["Device at home"] -- "AdGuard rewrite<br/>same hostname" --> caddy["Caddy on LAN IP<br/>(Tailscale cert)"]
    serve --> vw["Vaultwarden<br/>localhost only"]
    caddy --> vw
```

| Area | Design |
|------|--------|
| App | Listens on localhost only |
| HTTPS, away | Tailscale Serve in the container |
| HTTPS, at home | Caddy on the LAN address serves the **same hostname**, using the certificate from Tailscale (a weekly cron renews it). An AdGuard rewrite points the name at the LAN address |
| Sign-ups | Closed once the family accounts exist |

## Backups

| Layer | What | When | Keeps |
|-------|------|------|-------|
| 1. In-app | SQLite `.backup` tarball | 02:30 | 14 |
| 2. Proxmox | `vaultwarden-nightly` vzdump | 03:15 | 7 |
| 3. Off-node | Hogwarts copies the newest dump to MoServer | 03:45 | 7 |

## Lessons Learned

- `*.ts.net` names don't resolve on the LAN without MagicDNS. A local rewrite plus a LAN reverse proxy gives one URL everywhere.
- Caddy binds to the container's reserved IP. If the reservation changes, Caddy won't start.
