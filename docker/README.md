# Docker

Docker runs **inside LXC containers** on Proxmox. Stacks are managed with [Dockge](https://github.com/louislam/dockge). The automation-pi runs Docker directly.

See [Docker Services](services.md) for the full app inventory.

## Container vs VM vs Docker

| Choice | When |
|--------|------|
| LXC (native install) | A single service with a good native installer (Immich, Mealie, AdGuard, Uptime Kuma) |
| Docker in LXC (Dockge) | Multi-container apps that ship Compose files (*arr stack, Ryot, Fitness Hub) |
| VM | Appliance OSes and Windows |

## Update Practice

- Newer images are **detected, never pulled automatically.** A weekly report asks each image's registry for the tag's current digest (an HTTP HEAD request, so no download and no pull-rate cost) and compares it with the running image.
- Updates happen in the monthly patch window, after a container snapshot: in Dockge, open the stack and click **Update**.
- **Databases:** dump first, keep major-version tags (`postgres:16-alpine`) and never use `:latest` for Postgres.
- Prefer version tags over `:latest` where the app publishes them.

See [Patch Management](../automation/patch-management.md#docker-apps).
