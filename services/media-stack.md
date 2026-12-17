# Media Stack

> Plex and the *arr automation stack in Docker, plus Tautulli for statistics.

| | |
|---|---|
| **Runs on** | LXC `plex` (CT 105, Docker via Dockge) and LXC `tautulli` (CT 102) on [Hogwarts](../compute/hogwarts.md) |
| **Storage** | Media libraries on network storage (TrueNAS NFS) |
| **Requests** | Seerr |

---

## Apps

| App | Purpose |
|-----|---------|
| Plex Media Server | Streaming |
| Sonarr / Radarr / Lidarr | TV, movie and music automation |
| Prowlarr | Indexer manager |
| Bazarr | Subtitles |
| Seerr | Media requests (replaced Overseerr) |
| qBittorrent | Download client. Its network is `container:gluetun`, so it **only** reaches the internet through the VPN |
| Gluetun | WireGuard VPN client container |
| FlareSolverr | Linked on the dashboard |

## Tautulli

Tracks Plex activity and history. It feeds:
- the Homepage Tautulli widget;
- Home Assistant sensors for the "now streaming" tile;
- the **"Watch Next"** poster banner on the Echo Show 8, filtered to movies and TV, with titles drawn onto each poster server-side.

The container is still on **Debian 12**. Its OS upgrade is tracked separately from routine patching.

---

## Operations

- Keep UID/GID aligned between the containers and the NAS shares.
- Update **gluetun and qBittorrent together**. Afterwards, check that qBittorrent's public IP is the VPN's.
- Don't update Plex while someone is watching.
- Keep Plex current. Internet scanners probe for known Plex vulnerabilities, and IPS blocks have shown them.

## Lessons Learned

- **Integration fix (Dec 2026):** Home Assistant's Plex integration was stuck in `setup_retry`, because the server still advertised an old pre-VLAN IP. Re-adding it against the current address fixed it.
- Seerr's 3.5 update migrated API tokens, so the old key was rejected. Generate a new one in the UI for any widget that uses it.
- Homepage tiles for containers that no longer exist (Emby, old trackers) should be removed, not left grey.
