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
