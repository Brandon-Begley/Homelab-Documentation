# Networking

This section documents the networking design of the homelab.

| Document | Covers |
|----------|--------|
| [VLAN Design](vlans.md) | The four VLANs, their purpose and trust levels |
| [UniFi](unifi.md) | UDM Pro, switching, Wi-Fi, DHCP network-boot options, read-only API access |
| [Firewall](firewall.md) | Inter-VLAN policy and host-level firewalls |
| [DNS](dns.md) | AdGuard Home as network DNS and ad blocker |
| [Remote Access](remote-access.md) | Tailscale, with no port forwarding |
| [PXE Network Boot](pxe-netboot.md) | netboot.xyz on the Pi, served via UniFi DHCP options, Secure Boot chain |

## At a Glance

- **Gateway:** UniFi Dream Machine Pro. It routes and firewalls all VLANs, is the only DHCP server, and runs the UniFi Network controller.
- **WAN:** AT&T fiber. The UDM Pro's WAN throughput, latency and uptime are graphed via SNMP and UnPoller (see [Monitoring](../monitoring/README.md)).
- **DNS:** AdGuard Home (LXC on MoServer).
- **Remote access:** Tailscale (LXC on MoServer, plus Tailscale Serve on automation-pi).
- **Network inventory:** n8n polls the UniFi Network API every 6 hours with a **view-only** API key. It alerts on new clients and on gear changes (see [Automation](../automation/README.md)).
