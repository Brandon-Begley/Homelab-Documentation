# PXE Network Boot — netboot.xyz

> Machines on the Homelab VLAN can network-boot into [netboot.xyz](https://netboot.xyz) for OS installers and rescue tools, with no USB stick.

| | |
|---|---|
| **Server** | `netbootxyz` container on [automation-pi](../compute/automation-pi.md) (image and menu versions pinned) |
| **DHCP** | UDM Pro, options 66/67, Homelab VLAN only |
| **Status** | UEFI boot ✅ · Secure Boot chain ⚠️ partly verified |

---

## Architecture

```mermaid
sequenceDiagram
    participant C as Client (UEFI)
    participant U as UDM Pro (DHCP)
    participant P as automation-pi (TFTP)
    C->>U: DHCP discover
    U-->>C: IP + option 66 (TFTP server) + 67 (boot file)
    C->>P: TFTP fetch boot file
    P-->>C: iPXE (or signed shim for Secure Boot)
    C->>P: load netboot.xyz menu
```

Design rules:
- The UDM Pro stays the **only DHCP server**. The container's dnsmasq has DHCP and DNS turned off.
- TFTP is bound to the Pi's LAN IP only. The admin UI is on localhost and published through Tailscale Serve.
- No privileged containers and no host networking.
- PXE keeps working when n8n (on the same Pi) is stopped. They are separate Compose projects.

## Secure Boot Chain

- For Secure Boot clients, the DHCP filename is the **signed shim**: `secureboot-x86_64/ipxe-shim.efi`.
- **Gotcha:** the shim looks for `ipxe.efi` and `autoexec.ipxe` at the **TFTP root**. A small script on the Pi puts them there.

---

## Testing

The rollout was staged like a production change:
1. **Preflight (read-only):** TFTP is up and the boot files are present.
2. **Scoped change:** Network Boot on for one network only. The old values (off, blank) were recorded first for rollback.
3. **Acceptance:** network-boot a Proxmox VM.

| Test | Result |
|------|--------|
| UEFI network boot → netboot.xyz menu | ✅ Pass |
| Secure Boot chain | ⚠️ The fix is in place, but the Proxmox VM has no PXE entry with Secure Boot on. To verify on a physical PC |

**Decision:** Network Boot stays on for the Homelab VLAN.

## Lessons Learned

- In a Proxmox VM, put `net0` first in the boot order. The OVMF boot menu behaves differently from a physical PC's.
- UniFi requires a TFTP server value whenever Network Boot is on, so there's no "on but blank".
- Pin both the netboot.xyz image **and** the menu version.
