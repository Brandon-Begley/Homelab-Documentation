# Remote Access — Tailscale

> Remote access uses Tailscale, a WireGuard-based mesh VPN. No admin interface is port-forwarded on the gateway.

| | |
|---|---|
| **Subnet router** | LXC `tailscale` (CT 123) on MoServer: routes to all 4 VLANs, plus an exit node |
| **Per-app HTTPS** | Tailscale Serve inside app containers and on automation-pi |
| **Tailnet DNS** | AdGuard Home, MagicDNS on |
| **Fallback** | UniFi Teleport |

---

## Subnet Router and Exit Node

- Advertises routes to **all four VLANs** and acts as an **exit node**. Routes are approved, and key expiry is off for this node.
- Subnet routing uses SNAT, so **no UniFi firewall rules** were needed.
- **Split tunnel by default:** only homelab traffic goes over the tailnet unless the exit node is chosen.
- Why not a WireGuard server on the UDM? Tailscale works from restrictive networks and needs no inbound port. See [DD-06](../architecture/design-decisions.md#dd-06-tailscale-instead-of-port-forwards-or-a-udm-vpn).

## Apps Published with Tailscale Serve

These apps run their own `tailscaled` and get HTTPS with a real certificate, reachable from the tailnet only.

| App | Pattern |
|-----|---------|
| [Vaultwarden](../services/vaultwarden.md) | Serve in the container. Caddy also serves the **same hostname** on the LAN with the Tailscale certificate, and an AdGuard rewrite points the name there, so one URL works everywhere |
| [Fitness Hub](../services/fitness-hub.md) | Serve in the container |
| Black Barbell (dev app) | Release build on 443, live dev server on 8443 |
| n8n, netboot.xyz admin | Serve on [automation-pi](../compute/automation-pi.md). Both apps listen on localhost only |

**Why Serve for n8n:** n8n holds API credentials for UniFi, Proxmox and Discord, so it must never be reachable from the LAN at large. Binding it to `127.0.0.1` and letting Serve handle HTTPS gives a valid certificate and identity-based access without opening a port.

---

## Retired

- A commercial VPN client route with a kill switch on the UDM (removed 2026-11-28).

## Operations

- Patch the `tailscale` container **only while at home**. A failed update can cut off remote access.
- After updating, check that n8n is still reachable over the tailnet.

## Lessons Learned

- Unprivileged LXCs need `/dev/net/tun` passed through for `tailscaled`. Without it, use userspace networking.
- A container can't reach its **own** tailnet IP. Test from a different node.
- `*.ts.net` names resolve only through MagicDNS. LAN clients that don't use the tailnet DNS need a local rewrite.

**Related:** [DNS](dns.md) · [Firewall](firewall.md)
