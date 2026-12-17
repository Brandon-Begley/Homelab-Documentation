# Hermes AI Agent (mo-ai)

mo-ai is an LXC on Death-Star running **Hermes Agent** (Nous Research). Hermes is the house voice assistant, a Discord bot and a homelab health checker. In Home Assistant and Discord it answers to the name "Rocky".

| Item | Detail |
|---|---|
| Runs on | LXC `mo-ai` (CT 117, Ubuntu 24.04) on [Death-Star](../compute/death-star.md) |
| Interfaces | Home Assistant Assist, Echo Show voice, Discord |
| Persona / memory | Shared across every channel |
| Exposure | APIs firewalled to loopback and the Home Assistant host only |

## What Hermes Does

| Function | How |
|----------|-----|
| Conversation agent | Home Assistant's preferred Assist pipeline calls Hermes through an OpenAI-compatible API |
| Speech-to-text | `hermes-audio-api` plugin: `/v1/audio/transcriptions`, backed by **local faster-whisper** (`base`) |
| Text-to-speech | The same plugin: `/v1/audio/speech`, backed by **Edge TTS** (free) |
| Home Assistant tools | Reads and controls HA with its own long-lived token. Watches the front-door sensor for events |
| Discord bot | The same persona and memory in Discord |
| Health watch | Checks Proxmox, UniFi, Prometheus, Kuma and HA every 5 min. See [Monitoring](../monitoring/README.md#hermes-health-watch) |

The voice pipeline is **fully self-hosted, with no subscription or per-use cost**. See [DD-09](../architecture/design-decisions.md#dd-09-a-fully-self-hosted-voice-assistant).

## Security

- A dedicated iptables chain (applied by a systemd unit at boot) allows the agent and audio APIs **only** from loopback and the Home Assistant host.
- The audio API needs its own generated key.
- The monitoring credentials are **separate** and **read-only**:
  - Proxmox: an audit-only custom role;
  - UniFi: a separate key, used by a script that only sends GET requests.
- Config files are backed up before every change.

## Lessons Learned

- The gateway service had been started by hand but never **enabled**, so it didn't come back after the container migrated. Enable every unit.
- Run expensive AI calls only when state **changes**. The 5-minute watch is a plain script, and it calls the agent only when there's something to say.
