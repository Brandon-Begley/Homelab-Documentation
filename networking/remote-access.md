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
