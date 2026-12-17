# Remote Access — Tailscale

Remote access uses **Tailscale** (WireGuard-based mesh VPN). No ports are forwarded on the gateway.

| Where | How |
|-------|-----|
| `tailscale` LXC (CT 123) on MoServer | Tailscale node for reaching homelab services remotely |
| automation-pi | **Tailscale Serve** publishes n8n (HTTPS) and the netboot.xyz admin UI to the tailnet only. Both apps listen only on localhost on the Pi. |

## Why Tailscale Serve for n8n

- n8n holds API credentials for UniFi, Proxmox and Discord. It should never be reachable from the LAN at large, let alone the internet.
- Binding n8n to `127.0.0.1` and letting Tailscale Serve terminate HTTPS gives a valid certificate and identity-based access, without opening any port.

## Operations Notes

- Patch the `tailscale` container **while at home**. A failed update can cut off remote access.
- Updating Tailscale is in the [Patch Runbook](../automation/patch-management.md#patch-runbook), with a check that n8n is still reachable through the tailnet afterwards.

## Subnet Router and Exit Node

- The `tailscale` LXC advertises routes to **all four VLANs** and is an **exit node**. Routes are approved, and key expiry is turned off for this node.
- Subnet routing uses SNAT, so no UniFi firewall rules were needed.
- **Split tunnel by default:** only homelab traffic goes over the tailnet unless the exit node is chosen. This works even on restrictive networks, which is why it was chosen over a WireGuard server on the UDM.
- Tailnet DNS is **AdGuard**, with MagicDNS on.

## Apps Published with Tailscale Serve

Several apps run their own `tailscaled` inside their LXC and use **Tailscale Serve**. Each gets HTTPS with a real certificate, reachable from the tailnet only.

| App | Pattern |
|-----|---------|
| Vaultwarden | Serve in the container. Caddy also serves the **same hostname** on the LAN with the Tailscale certificate, plus an AdGuard rewrite, so one URL works at home and away |
| Fitness Hub | Serve in the container |
| Black Barbell (dev app on RemoteCodeServer) | Release build on 443, live dev server on 8443 |
| n8n, netboot.xyz admin | Serve on automation-pi (above) |

Gotchas:
- Unprivileged LXCs need `/dev/net/tun` passed through for `tailscaled`. Without it, use userspace networking.
- A container can't reach its *own* tailnet IP. Test from a different node.
- `*.ts.net` names resolve only through MagicDNS. LAN clients that don't use the tailnet DNS need a local rewrite.

## Retired / Fallback

- A commercial VPN client route with a kill switch on the UDM was **removed** (2026-11-28).
- UniFi **Teleport** stays enabled as a fallback path.
