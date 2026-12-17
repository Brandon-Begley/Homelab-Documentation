# Displays

Two 1st-gen Amazon Echo Shows were turned into Home Assistant displays. Both sit on the IoT VLAN, which can reach Home Assistant but not the other servers. So every image they show (family photos, the nursery camera, Plex posters) is proxied through Home Assistant instead of opening more firewall rules.

## Echo Show 5: LineageOS and View Assist

The Echo Show 5 was fully de-Amazoned and turned into a voice and display satellite.

**Unlock and OS:**
1. Full eMMC backup first (user area plus both boot partitions), with SHA-256 checksums checked against the device.
2. Bootloader unlocked with the amonet BootROM/LK exploit.
3. TWRP recovery installed.
4. LineageOS 18.1 (unofficial build for this device) installed.

**Home Assistant side:** the VACA app is the launcher and handles the mic, speaker, on-device wake word and screen. The View Assist integration drives what's on screen.

| Screen | Shows |
|--------|-------|
| Glance (home) | Clock, weather, thermostat, server-room temperature, next events, Spotify now playing |
| Network | Status of the internet, gateway, AP, switch and DNS; AdGuard stats |
| Services | Rotating panels with an "X down" count: hosts and storage, apps, media, monitoring |
| Fitness | Today's workout, weekly count, rotating PRs and total, bodyweight vs goal |
| Controls | Nursery cam, room lights (tap to toggle, hold for colour), thermostat, screensaver |
| Screensaver | The Immich "Family" album |

Gotchas:
- View Assist goes back to the home screen after 20 seconds. Views that should stay up, like the nursery cam, use `revert_timeout: 0`.
- An automation sets the home screen again whenever Home Assistant restarts or the device reconnects.

## Echo Show 8: Family Hub

The Echo Show 8 couldn't be unlocked. Its firmware closed the fastboot route, and the only option left was a BootROM attack that risks bricking it. It runs stock firmware with a full-screen Home Assistant dashboard in the built-in browser, using kiosk-mode.

| Column | Contents |
|--------|----------|
| Left | Clock and greeting, who's home (with phone battery), weather with a 5-day forecast, and a weather alert banner that only appears when needed |
| Centre | Rotating family photo, Spotify, and "Watch Next" posters from Tautulli |
| Right | Family calendar (about 10 days, colour-coded), room lights, nursery cam, Plex now streaming |

Design choices:
- The device's old browser can blank a whole view if one card fails. The dashboard uses only core stacks and button-card, so a single bad card can't take it down.
- Feeding and diaper buttons were removed, because we log from our phones. The display is for status at a glance.
- Anything we didn't look at daily was cut.
