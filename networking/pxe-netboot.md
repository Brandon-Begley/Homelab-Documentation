# PXE Network Boot — netboot.xyz

Machines on the Homelab VLAN can network-boot into [netboot.xyz](https://netboot.xyz). It gives a menu of OS installers and rescue tools, with no USB stick needed.

---

## Architecture

| Component | Role |
|-----------|------|
| UDM Pro | DHCP for the VLAN. **Network Boot** options 66/67 point clients to the TFTP server and boot file |
| automation-pi | Runs the `netbootxyz` container (pinned image version, pinned menu version). Serves TFTP and the boot files |
| Client PC/VM | UEFI network boot → iPXE → netboot.xyz menu |

Design rules:
- The UDM Pro stays the **only DHCP server**. The container's dnsmasq has DHCP and DNS turned off.
- TFTP is bound to the Pi's LAN IP only. The admin UI is on localhost and published through Tailscale Serve.
- No privileged containers and no host networking.
- PXE keeps working when n8n (on the same Pi) is stopped. They are independent Compose projects.

---

## Secure Boot Chain

For Secure Boot clients, the DHCP filename is the **signed shim**: `secureboot-x86_64/ipxe-shim.efi`.

Gotcha found in testing: the shim looks for `ipxe.efi` and `autoexec.ipxe` at the **TFTP root**. A small script on the Pi places them there.

---

## Testing

The test was staged like a production change:

1. **Preflight (read-only):** check the TFTP service and that the boot files are present.
2. **Scoped change:** enable Network Boot on one network only. Record the previous values first (off, blank) for rollback.
3. **Acceptance:** boot a Proxmox VM over the network.

| Test | Result |
|------|--------|
| UEFI network boot via UDM Pro → netboot.xyz menu | Pass |
| Secure Boot chain | Partial. The fix is in place, but the Proxmox VM has no PXE entry with Secure Boot on. To be verified on a physical PC |

**Decision:** Network Boot was **left on** for the Homelab VLAN.

---

## Lessons Learned

- In a Proxmox VM, put `net0` first in the boot order, and expect the OVMF firmware boot menu to behave differently from a physical PC.
- UniFi requires a TFTP server value whenever Network Boot is turned on, so there's no "on but blank".
- Keep the netboot.xyz image **and** menu version pinned, so the menu doesn't change under you.
