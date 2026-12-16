# Home Assistant

Home Assistant OS (2026.12) runs as a VM (119) on **MoServer**. It is the home automation hub and the backend for the converted Echo Show displays.

---

## Integrations (highlights)

| Area | Integration |
|------|-------------|
| Lighting | Govee (via **govee2mqtt-revived**), WLED, smart bulbs |
| Climate | Thermostat; Govee H5075 BLE thermometer through an **ESP32-C3 Bluetooth proxy** |
| Network / lab | Uptime Kuma (status + response-time sensors), AdGuard Home, Proxmox |
| Media | Plex, **Tautulli**, Spotify |
| Cameras | Wyze (nursery cam) |
| Family | Calendars (family, personal, birthdays, holidays), person presence via the companion app, Baby Buddy, Immich photos |
| Fitness | Fitness Hub (PRs, total, bodyweight, weekly volume) |
| Voice | Self-hosted pipeline through the Hermes agent (below) |

Frontend cards in use: button-card, layout-card, card-mod, Mushroom, calendar-card-pro, kiosk-mode.

### Fixes (Dec 2026)
- **Govee** stopped working on the original add-on. Moved to the maintained **govee2mqtt-revived** fork. The old add-on is stopped and set to manual start, kept as a fallback.
- **Plex** was stuck in `setup_retry`: the server still advertised a pre-VLAN-migration IP. Re-added against the current address and removed the stale entry.
- **Known issue:** the ESP32 BT proxy drops its connection now and then, which takes the server-area thermometer offline. Dashboards show "sensor offline" instead of a stale value.

---

## Voice Assistant (fully self-hosted)

| Stage | Engine | Runs on |
|-------|--------|---------|
| Wake word | openWakeWord, **on the device** | Echo Show 5 (VACA app) |
| Speech-to-text | faster-whisper (`base`) via an OpenAI-compatible endpoint | mo-ai (Hermes) |
| Conversation | **Hermes agent ("Rocky")** | mo-ai (Hermes) |
| Text-to-speech | Edge TTS, British male neural voice (JARVIS-style) | mo-ai (Hermes) |

- Home Assistant talks to Hermes through generic "OpenAI-compatible" TTS/STT custom integrations, pointed at the agent's `hermes-audio-api` plugin.
- **Cost:** none. Home Assistant Cloud speech needed a subscription, and the OpenAI API is billed separately from ChatGPT plans. So both were replaced, and the OpenAI integration was removed.
- **Security:** the speech API needs its own key and is firewalled to the Home Assistant host only.

---

## Echo Show 5 — LineageOS + View Assist

A 1st-gen Echo Show 5 was **fully de-Amazoned** and turned into a Home Assistant satellite.

### Unlock and OS
1. **Full eMMC backup first:** user area plus both boot partitions, with SHA-256 checksums verified against the device.
2. Bootloader unlocked with the **amonet** BootROM/LK exploit.
3. TWRP recovery installed.
4. **LineageOS 18.1** (unofficial device build) installed.

### Home Assistant side
- **VACA** (View Assist Companion App) is the launcher: mic, speaker, on-device wake word, screen control.
- **View Assist** integration drives the screens.

### Custom screens (all built as custom:button-card views)
- **Glance (home):**
  - background image, clock;
  - weather, thermostat, server-area temperature and humidity;
  - next calendar events;
  - always-on Spotify now-playing (display only).
- **Network panel:** internet, UDM Pro, AP, switch and DNS status dots; AdGuard blocked % and query stats.
- **Rotating services panel**, with an "X down" counter: Proxmox hosts / TrueNAS → storage and apps → media stack → monitoring.
- **Fitness panel:**
  - today's workout and the weekly count;
  - rotating squat / bench / deadlift PRs and powerlifting total;
  - bodyweight vs goal, rotating with weekly training volume.
- **Control buttons:**
  - nursery cam (live view stays up; no auto-return);
  - game room and bedroom lights (tap to toggle, hold for colour/brightness);
  - thermostat control screen;
  - photo screensaver toggle.
- **Photo screensaver:** a rotating Immich "Family" album, proxied through Home Assistant.

Gotchas:
- The IoT VLAN can't reach the server VLAN directly, so every image goes through a Home Assistant proxy.
- View Assist returns to home after 20 s by default. Navigations that should stay put use `revert_timeout: 0`.
- An automation sets the home screen again whenever Home Assistant restarts or the device reconnects.

---

## Echo Show 8 — Family Hub Dashboard

The 1st-gen Echo Show 8 **could not be unlocked**:
- Its firmware patched the fastboot exploit path.
- The only remaining route was a BootROM-level attack that risks permanently bricking the device.

So it keeps stock firmware and shows a **full-screen Home Assistant dashboard**, using the built-in browser plus kiosk-mode.

Layout (1280×800, designed with the family for daily use):
- **Left:**
  - custom clock with greeting;
  - presence (name, home/away, phone battery, no photos);
  - custom weather hero with feels-like, humidity and wind chips, plus a 5-day forecast;
  - a weather alert banner that hides itself (freeze, snow/ice, storms, high wind, extreme heat).
- **Centre:**
  - large rotating family photo (Immich);
  - **Spotify** tile;
  - **"Watch Next"** banner: recently added movies and TV from Tautulli, music filtered out, titles drawn onto each poster server-side.
- **Right:**
  - **Family calendar** (about 10 days, merged and colour-coded);
  - room light controls;
  - nursery cam;
  - **Plex** now-streaming tile (poster, viewer, progress).

Design lessons:
- The device's older browser can crash a whole view if the root card fails. The dashboard is built on **core stacks + button-card**, so one bad card can't blank the screen.
- Feeding and diaper logging buttons were removed, because the family logs those from their phones. Only *status at a glance* stays on the wall.
- Cut everything that isn't used every day (server temps, sunset, extra panels).
