# Services

> Every app in the lab, where it runs and how it's deployed. Infrastructure services (DNS, VPN, monitoring) are in their own sections.

## Catalog

| Service | What it does | Host | Deploy | Page |
|---------|--------------|------|--------|------|
| 🏠 Home Assistant OS | Smart-home hub, dashboards, local voice | MoServer | VM | [Home Assistant](home-assistant.md) |
| 🤖 Rocky (Hermes agent) | AI agent: voice, Discord, homelab health watch | Death-Star | LXC | [Rocky](rocky-ai-agent.md) |
| 🎬 Plex + *arr + Tautulli | Media server, automation, stats | Hogwarts | LXC + Docker | [Media Stack](media-stack.md) |
| 🏋️ Fitness Hub | Self-built powerlifting + nutrition app | MoServer | LXC + Docker | [Fitness Hub](fitness-hub.md) |
| 🔐 Vaultwarden | Family password manager | Hogwarts | LXC + Docker | [Vaultwarden](vaultwarden.md) |
| 🍲 Mealie | Recipes, meal plans, shopping lists | Hogwarts | LXC (native) | [Mealie](mealie.md) |
| 📷 Immich | Photo and video backup | Death-Star | LXC (native) | [Immich](immich.md) |
| 👶 Baby Buddy | Baby tracking | MoServer | LXC + Docker | [Home Assistant → Family](home-assistant.md#family-baby-buddy) |
| 🧭 Homepage | Homelab dashboard | MoServer | LXC (native) | [Homepage](homepage/README.md) |
| 🎮 AMP | Game servers (Minecraft, Satisfactory) | Death-Star | LXC | [Death-Star](../compute/death-star.md) |
| 💻 RemoteCodeServer | Dev environment (Black Barbell app) | Death-Star | LXC | [Death-Star](../compute/death-star.md#remotecodeserver) |
| 📈 Ryot | Media/life tracker | Hogwarts | Docker (Dockge) | [Docker](docker.md) |
| 🛠️ PegaProx | Proxmox management UI | Hogwarts | LXC | — |

Infrastructure: [DNS](../networking/dns.md) · [Remote Access](../networking/remote-access.md) · [Monitoring](../monitoring/README.md) · [Automation](../automation/README.md) · [TrueNAS](../compute/truenas.md)

## How Apps Are Deployed

See [Docker](docker.md) and [DD-02](../architecture/design-decisions.md#dd-02-lxc-first-vms-only-when-needed):
- one LXC per app;
- a native install when the app has a good installer;
- Docker Compose (managed by Dockge) when it ships as several containers;
- a VM only for appliance OSes and Windows.
