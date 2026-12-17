# Networking

> A UniFi network split into four VLANs by trust level. AdGuard Home handles DNS, and Tailscale handles remote access. Nothing administrative is exposed to the internet.

| | |
|---|---|
| **Gateway** | UniFi Dream Machine Pro: routing, firewall, the only DHCP server, IPS, controller |
| **WAN** | AT&T fiber (~950 Mbps symmetric), Smart Queues on |
| **VLANs** | Management · Homelab / Servers · IoT · LAN / Trusted |
| **DNS** | AdGuard Home (LXC on MoServer) |
| **Remote access** | Tailscale subnet router + Serve |
| **Monitoring** | UnPoller + SNMPv3 → Prometheus; n8n inventory every 6 h |

## Pages

| Page | Covers |
|------|--------|
| [VLAN Design](vlans.md) | The four VLANs, their purpose and trust levels |
| [UniFi](unifi.md) | Devices, Wi-Fi, security settings, DHCP, API access, the 2026-11-28 audit |
| [Firewall](firewall.md) | Inter-VLAN policy, the IoT zone, host-level firewalls |
| [DNS](dns.md) | AdGuard Home configuration and history |
| [Remote Access](remote-access.md) | Tailscale subnet router, exit node, Serve |
| [PXE Network Boot](pxe-netboot.md) | netboot.xyz served via UniFi DHCP options, Secure Boot chain |
