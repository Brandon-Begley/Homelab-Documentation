# Hardware

This section documents the physical hardware in the homelab.

## Servers

| Hostname | Model | Role |
|----------|-------|------|
| Hogwarts | (primary node) | Proxmox node: media, metrics, Docker apps |
| Death-Star | Laptop, Intel Core i7-13700H, 32 GB, docked (USB Ethernet) | Proxmox node: compute, AI, dev, game servers, Windows |
| MoServer | [HP ProLiant MicroServer Gen10](hp-microserver-gen10.md) | Proxmox node: TrueNAS storage + core home services |
| automation-pi | Raspberry Pi 4 (4 GB), Raspberry Pi OS Lite 64-bit, wired Ethernet | Docker host for n8n and netboot.xyz |

## Network

| Device | Role |
|--------|------|
| UniFi Dream Machine Pro | Gateway, firewall, inter-VLAN routing, DHCP, UniFi Network controller |
| UniFi Switch Flex Mini | Access switch |
| UniFi U7 Lite | Wi-Fi 7 access point |

The WAN is AT&T fiber, terminated on the UDM Pro.

## Edge / Smart Home Devices

| Device | Role |
|--------|------|
| ESP32-C3 (ESPHome) | Bluetooth proxy for Home Assistant (BLE thermometers) |
| Govee H5075 | BLE temperature/humidity sensor (server area) |
| Amazon Echo Show 5 (1st gen) | Unlocked; runs LineageOS 18.1 as a Home Assistant voice + display satellite. See [Home Assistant](../home-assistant/README.md#echo-show-5--lineageos--view-assist) |
| Amazon Echo Show 8 (1st gen) | Stock firmware; used as a full-screen Home Assistant family dashboard. See [Home Assistant](../home-assistant/README.md#echo-show-8--family-hub-dashboard) |
