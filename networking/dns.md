# DNS — AdGuard Home

AdGuard Home is the network's DNS server and ad blocker. It runs as an LXC container (`adguard`, CT 121) on **MoServer**.

> Earlier versions of these docs listed Pi-hole on Hogwarts. AdGuard Home has replaced it.

## Role

- DNS-level ad and tracker blocking for every VLAN.
- Local DNS records for homelab services.
- Query logging and statistics.

## Visibility

- **Homepage:** an AdGuard widget shows queries, blocked count and latency.
- **Home Assistant:** the AdGuard integration provides:
  - blocked %, query count and average response time, shown on the smart displays;
  - a protection on/off switch.
- **Uptime Kuma:** monitors the DNS service. An outage alerts to Discord.

## Operations Notes

- AdGuard is first in the patch order ([Patch Runbook](../automation/patch-management.md#patch-runbook)) because it is small and simple to check: websites still resolve.
- MoServer hosts DNS, Tailscale and Uptime Kuma, so it is **patched and rebooted last** among the Proxmox hosts.

## Configuration

| Setting | Value |
|---------|-------|
| Upstreams | Cloudflare + Quad9 over **DNS-over-HTTPS**, load-balanced |
| Fallback upstreams | Cloudflare and Quad9 plain DNS |
| DNSSEC | On |
| Cache | Optimistic caching on |
| Rate limit | 100 requests/s per client |
| Private reverse DNS | Forwarded to the UDM Pro, so query logs show device names, not just IPs |
| Blocklists | AdGuard DNS filter, AdAway, HaGeZi Multi NORMAL, HaGeZi Threat Intelligence Feeds (mini) |
| Persistent clients | About 40 devices, named and tagged by IP + MAC (the Tailscale router is its own client) |

**How clients get it:**
- UniFi DHCP gives AdGuard as **DNS 1** and each network's gateway as **DNS 2** on all four VLANs. The gateway is a deliberate fallback if AdGuard is down.
- Tailnet DNS also points at AdGuard, so remote devices get the same filtering.
- A DNS rewrite points the Vaultwarden hostname at its LAN address. See [Remote Access](remote-access.md).

## History

- **Pi-hole retired (2026-11-28).** The Pi-hole container had died, but DHCP kept handing out its address on four VLANs. AdGuard was deployed, DHCP updated, and containers with a hard-coded `resolv.conf` were fixed. The Pi-hole LXC was destroyed after a final backup.
- **UniFi Content Filtering** was intercepting DNS on several VLANs, so AdGuard saw no queries from them. Removing it restored visibility and filtering.

## Gotchas

- A device with **static DNS** set by hand (e.g. 8.8.8.8) skips filtering without any warning. Check the network adapter settings on PCs.
- On Windows, `netsh` shows a Wi-Fi profile's DNS as "DHCP" even when it's overridden. The registry value `DhcpNameServer` is the truth.
