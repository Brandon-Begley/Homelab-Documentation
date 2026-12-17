# Firewall Rules

Firewalling happens in two layers:
- **inter-VLAN policy** on the UniFi Dream Machine Pro;
- **host-level rules** on services that expose an API.

---

## Inter-VLAN Policy (UDM Pro)

| From → To | Policy |
|-----------|--------|
| LAN / Trusted → Homelab / Servers | Allowed |
| Homelab / Servers → Management | Restricted |
| IoT → Homelab / Servers | **Denied**, except specific required services (e.g. Home Assistant) |
| IoT → Internet | Allowed |
| Management → All | Administrative access only |

**Real example:** the converted Echo Show displays are on the IoT VLAN.
- They **can** reach Home Assistant.
- They **cannot** reach other servers directly (for example the AI agent's web UI, or the Plex/Tautulli poster images).
- So images shown on the displays (family photos, the baby cam, Plex "watch next" posters) are **proxied through Home Assistant** rather than opening more firewall holes.

---

## Host-Level Firewalls

| Host | Rule |
|------|------|
| mo-ai (Hermes AI agent) | A dedicated iptables chain allows the agent API and the speech API **only** from loopback and the Home Assistant host. Everything else is dropped. |
| Proxmox nodes (SSH) | Automation keys are limited with `from=` (automation-pi only), `command=` (one script) and `restrict` (no shell, no port forwarding). See [Patch Management](../automation/patch-management.md#ssh-key-design). |
| automation-pi | n8n and the netboot.xyz admin UI listen on localhost only. They're published through Tailscale Serve (tailnet only). TFTP is bound to the Pi's LAN address. |

---

## Planned

- Write the full UDM Pro rule set into this document, rule by rule.
- Internet-only guest network.
- Move toward zero-trust: per-service access through Tailscale ACLs.

---

## IoT Zone (as built)

Until 2026-11-28, every VLAN sat in one "Internal" zone, so the VLANs gave no real isolation. A custom **IoT** zone now holds the IoT network. Everything not listed here is blocked by the zone default.

| Allowed | Why |
|---------|-----|
| Trusted networks (LAN, Homelab, Management) → IoT | Control devices from phones and servers |
| VPN / tailnet → IoT | The same, remotely |
| IoT → AdGuard, **DNS only** | Name resolution |
| IoT → Home Assistant | Devices report to Home Assistant, and Home Assistant drives them |
| IoT → Plex, **media port only** | TV apps |
| IoT → gaming PC, **Sunshine ports only** | Moonlight game streaming to the TV |
