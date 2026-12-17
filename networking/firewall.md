# Firewall

> Firewalling happens in two layers: **zone-based inter-VLAN policy** on the UDM Pro, and **host-level rules** on services that expose an API.

---

## Inter-VLAN Policy (UDM Pro)

| From → To | Policy |
|-----------|--------|
| LAN / Trusted → Homelab / Servers | Allowed |
| Homelab / Servers → Management | Restricted |
| IoT → internal networks | **Denied**, except the IoT zone allow list below |
| IoT → Internet | Allowed |
| Management → all | Administrative access only |

## IoT Zone

Until 2026-11-28, every VLAN sat in one "Internal" zone, so the VLANs didn't really isolate anything. IoT now has its **own zone**. Anything not listed here is blocked.

| Allowed | Why |
|---------|-----|
| Trusted networks (LAN, Homelab, Management) → IoT | Control devices from phones and servers |
| VPN / tailnet → IoT | The same, remotely |
| IoT → AdGuard, **DNS only** | Name resolution |
| IoT → Home Assistant | Devices report to Home Assistant, and Home Assistant drives them |
| IoT → Plex, **media port only** | TV apps |
| IoT → gaming PC, **Sunshine ports only** | Moonlight game streaming to the TV |

**Example in practice:** the Echo Show displays are on IoT. They can reach Home Assistant, but not the photo server, the media server's poster images or the AI agent. So every image they show is **proxied through Home Assistant**, instead of opening more holes.

---

## Host-Level Firewalls

| Host | Rule |
|------|------|
| mo-ai (Rocky) | A dedicated iptables chain allows the agent API and speech API **only** from loopback and the Home Assistant host |
| Proxmox nodes (SSH) | Automation keys are locked down with `from=` (automation-pi only), `command=` (one script) and `restrict`. See [Patching → SSH key design](../operations/patching.md#ssh-key-design) |
| automation-pi | n8n and the netboot.xyz admin UI listen on localhost only and are published through Tailscale Serve. TFTP is bound to the LAN IP |
| App containers | Vaultwarden, Fitness Hub and others bind to localhost or the tailnet. See [Remote Access](remote-access.md) |

---

## Planned

- Write the full UDM Pro rule set into this page, rule by rule.
- An internet-only guest network.
- Move toward zero-trust: per-service access through Tailscale ACLs.
