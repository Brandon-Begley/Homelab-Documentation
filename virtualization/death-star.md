# Death-Star — Proxmox Node

Death-Star is the largest compute node (20 cores). It runs the AI agent, photo backup, development tools, game servers and Windows workloads.

---

## Node Overview

| Property | Value |
|----------|-------|
| **Hostname** | Death-Star |
| **Hypervisor** | Proxmox VE 9.1 (cluster member; newest point release) |
| **Network VLAN** | VLAN 20 (Homelab / Servers) |
| **Management Access** | Web UI over HTTPS |
| **Primary Role** | Compute, AI, dev, game servers, Windows |

---

## Hosted Guests

| ID | Service | Type | Purpose |
|----|---------|------|---------|
| 100 | [AMP](#amp-game-server-hosting) | LXC | Game server management |
| 101 | Win11 | VM | Windows 11 desktop/test VM (also the PXE test target) |
| 103 | [Win-Serv-DC01](windows-servers.md) | VM | Domain controller |
| 104 | [Jedi-Archives-OMV](#jedi-archives-openmediavault) | VM | OpenMediaVault NAS |
| 110 | [Immich](#immich) | LXC | Photo/video backup |
| 114 | Ubuntu | VM | General-purpose Linux VM |
| 117 | [mo-ai](#mo-ai--hermes-ai-agent) | LXC | Hermes AI agent |
| 118 | [RemoteCodeServer](#remotecodeserver) | LXC | Browser-based dev environment |
| 120 | Vaultwarden | LXC | Password manager (instance 1) |

---

## Service Details

### mo-ai — Hermes AI Agent

**Hermes Agent** (Nous Research) runs in the `mo-ai` container (Ubuntu 24.04). It is the brain behind the Home Assistant voice assistant ("Rocky").

| Function | How |
|----------|-----|
| Conversation agent | Home Assistant's conversation agent calls the Hermes API |
| Text-to-speech | `hermes-audio-api` plugin: an OpenAI-compatible `/v1/audio/speech` endpoint, backed by **Edge TTS** (free) |
| Speech-to-text | The same plugin: `/v1/audio/transcriptions`, backed by **local faster-whisper** (`base` model) |

Home Assistant uses generic "OpenAI-compatible" TTS/STT integrations pointed at this endpoint. So the voice pipeline is **fully self-hosted, with no cloud subscription or per-use API cost**.

Security:
- A dedicated iptables chain allows the agent and audio API ports **only from loopback and the Home Assistant host**.
- The audio API needs its own generated key.
- Config files were backed up before every change.

See [Home Assistant → Voice](../home-assistant/README.md#voice-assistant-fully-self-hosted).

---

### Immich

[Immich](https://immich.app): self-hosted photo and video backup. It is installed **natively** in the container (not Docker).

- Albums are organized into **Family** and **Fitness**.
- Family photos feed a rotating photo slideshow on the smart displays. An immich-kiosk endpoint is proxied through Home Assistant so IoT-VLAN devices can show them.
- **Upgrade note:** Immich 3.x is a major migration (needs `IMMICH_VERSION=v3` plus the migration guide). Upgrade it in its own window, never together with other changes.

---

### AMP (Game Server Hosting)

[AMP](https://cubecoders.com/AMP) by CubeCoders manages game server instances (Minecraft, Satisfactory). It handles lifecycle, backups and console access from a web UI.

---

### RemoteCodeServer

A browser-based development environment (Ubuntu 24.04) that replaces earlier Coder plans.

---

### Jedi-Archives (OpenMediaVault)

An OpenMediaVault NAS VM that provides more shared storage alongside TrueNAS. It is monitored by Uptime Kuma. node_exporter metrics for the storage forecast are planned.

---

## Previously Documented Here

Earlier versions of this page listed **Mealie, Uptime Kuma, Prometheus + Grafana, Coder and n8n** on Death-Star. Current placement:
- Mealie, Prometheus and Grafana: **Hogwarts**
- Uptime Kuma: **MoServer**
- n8n: **automation-pi** (Raspberry Pi), see [Automation](../automation/README.md)

---

## Networking

- Management traffic on VLAN 20
- Guests are bridged onto VLAN 20
- mo-ai's APIs are firewalled to the Home Assistant host only
