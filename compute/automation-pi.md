# automation-pi

> A Raspberry Pi 4 outside the Proxmox cluster. It runs automation and network boot, so reporting and PXE keep working when a node is down.

| | |
|---|---|
| **Hardware** | Raspberry Pi 4 (4 GB), wired Ethernet |
| **OS** | Raspberry Pi OS Lite 64-bit |
| **Runs** | Docker, with two **separate** Compose projects |
| **Access** | Tailscale Serve only (tailnet) |

## Services

| Service | Purpose | Details |
|---------|---------|---------|
| n8n (pinned 3.6.4) | Infrastructure reporting and alerting | [Automation](../automation/README.md) |
| netboot.xyz (pinned) | PXE network boot | [PXE Network Boot](../networking/pxe-netboot.md) |

Either one can be stopped, updated or removed without touching the other.

## Hardening

- n8n and the netboot.xyz admin UI listen on `127.0.0.1` only and are published with Tailscale Serve.
- TFTP is bound to the Pi's LAN address.
- No privileged containers and no host networking.
- n8n's encryption key is loaded from a file. Back it up **together** with the database.
