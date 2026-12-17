# Immich

> Self-hosted photo and video backup. It also supplies the rotating family photos on the smart displays.

| | |
|---|---|
| **Runs on** | LXC `immich` (CT 110) on [Death-Star](../compute/death-star.md) |
| **Install** | Native (not Docker) |
| **Acceleration** | GPU via `/dev/dri` passthrough |

---

## Usage

- Albums are organized into **Family** and **Fitness**.
- The Family album feeds the photo slideshow on the Echo Show displays. An immich-kiosk endpoint is **proxied through Home Assistant**, so IoT-VLAN devices can show the photos.

## Operations

- Moved from Hogwarts to Death-Star on 2026-12-04. The `/dev/dri` device names matched on both nodes, so no config change was needed. Downtime was about 12 minutes.
- **Upgrade note:** Immich 3.x is a major migration (`IMMICH_VERSION=v3` plus the migration guide). Upgrade it in its own window, never alongside other changes.
