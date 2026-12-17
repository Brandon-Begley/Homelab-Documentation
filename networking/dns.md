# DNS — AdGuard Home

> AdGuard Home is the DNS server and ad blocker for every VLAN and for the tailnet.

| | |
|---|---|
| **Runs on** | LXC `adguard` (CT 121) on MoServer |
| **Replaced** | Pi-hole (retired 2026-11-28) |
| **Used by** | All 4 VLANs (DHCP DNS 1), the tailnet, every container |
| **Monitored by** | Uptime Kuma, Homepage widget, Home Assistant integration |

---

## Configuration

| Setting | Value |
|---------|-------|
| Upstreams | Cloudflare + Quad9 over **DNS-over-HTTPS**, load-balanced |
| Fallback upstreams | Cloudflare and Quad9 plain DNS |
| DNSSEC | On |
| Cache | Optimistic caching on |
| Rate limit | 100 requests/s per client |
| Private reverse DNS | Forwarded to the UDM Pro, so logs show device names |
| Blocklists | AdGuard DNS filter · AdAway · HaGeZi Multi NORMAL · HaGeZi Threat Intelligence Feeds (mini) |
| Persistent clients | About 40 devices, named and tagged by IP + MAC (the Tailscale router is its own client) |
| Rewrites | The Vaultwarden hostname resolves to its LAN address, so one URL works at home and away |

**How clients get it:**
- UniFi DHCP gives AdGuard as **DNS 1** and each network's gateway as **DNS 2**. The gateway is a deliberate fallback if AdGuard is down.
- The tailnet's DNS also points at AdGuard.

## Visibility

- **Homepage:** queries, blocked count and latency.
- **Home Assistant:** blocked %, query count and average response time, plus a protection on/off switch.
- **Uptime Kuma:** monitors the DNS service and alerts if it goes down.

---

## History

| Date | Change |
|------|--------|
| 2026-11-28 | Found that the Pi-hole had died while DHCP still handed out its address on 4 VLANs. Deployed AdGuard, updated DHCP, fixed hard-coded `resolv.conf` files, and destroyed the Pi-hole LXC after a final backup |
| 2026-11-28 | Removed UniFi Content Filtering. It was intercepting DNS, so AdGuard saw nothing from several VLANs |

## Operations

- AdGuard is **first** in the patch order: it's small, and simple to check (do websites still resolve?).
- MoServer hosts DNS, Tailscale and Uptime Kuma, so it is **patched and rebooted last**.

## Lessons Learned

- A device with **static DNS** set by hand (e.g. 8.8.8.8) skips filtering without any warning. Check PC network adapters.
- On Windows, `netsh` shows a Wi-Fi profile's DNS as "DHCP" even when it's overridden. The registry value `DhcpNameServer` is the truth.
- A router feature that "filters content" may be intercepting DNS. Check it before blaming the DNS server.

**Related:** [UniFi](unifi.md) · [Remote Access](remote-access.md)
