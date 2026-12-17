# Architecture

> How the homelab fits together: the physical and network layout, where each service runs, and how data and alerts move through it.

**On this page:** [Layers](#layers) · [Service Placement](#service-placement) · [Monitoring and Alert Flow](#monitoring-and-alert-flow) · [Remote Access Flow](#remote-access-flow) · [Smart Home Flow](#smart-home-flow)

---

## Layers

| Layer | Built with | Details |
|-------|-----------|---------|
| Internet edge | AT&T fiber → UniFi Dream Machine Pro (IPS, Smart Queues) | [UniFi](../networking/unifi.md) |
| Network | 4 VLANs, IoT firewall zone, one SSID with per-client VLAN overrides | [VLANs](../networking/vlans.md) · [Firewall](../networking/firewall.md) |
| Name resolution | AdGuard Home (DoH upstreams, DNSSEC), used by every VLAN and the tailnet | [DNS](../networking/dns.md) |
| Compute | Proxmox VE 9.1 cluster (3 nodes) + Raspberry Pi 4 | [Compute](../compute/README.md) |
| Storage | TrueNAS (ZFS mirrors, disk passthrough) + OpenMediaVault | [TrueNAS](../compute/truenas.md) |
| Apps | LXCs (native installs or Docker via Dockge), VMs for appliance OSes and Windows | [Services](../services/README.md) |
| Observability | Prometheus/Grafana, Uptime Kuma, n8n reports, Rocky health watch | [Monitoring](../monitoring/README.md) |
| Access | Tailscale subnet router, exit node and Serve | [Remote Access](../networking/remote-access.md) |

---

## Service Placement

```mermaid
flowchart TB
    subgraph HOG["Hogwarts — media, metrics, apps"]
        direction TB
        plex["Plex + *arr<br/>(Docker)"]
        taut["Tautulli"]
        prom["Prometheus"]
        graf["Grafana"]
        dockge["Dockge: UnPoller,<br/>SNMP exporter, Ryot"]
        mealie["Mealie"]
        vw["Vaultwarden"]
        pega["PegaProx"]
    end
    subgraph DS["Death-Star — AI, dev, Windows"]
        direction TB
        immich["Immich"]
        moai["mo-ai<br/>(Rocky / Hermes)"]
        rcs["RemoteCodeServer"]
        amp["AMP game servers"]
        dc["DC01 · Win11"]
        omv["Jedi-Archives OMV"]
    end
    subgraph MO["MoServer — storage + core home"]
        direction TB
        nas["TrueNAS"]
        ha["Home Assistant OS"]
        adg["AdGuard Home"]
        tsr["Tailscale router"]
        kuma["Uptime Kuma"]
        home["Homepage"]
        fh["Fitness Hub"]
        fam["family-apps"]
    end
    subgraph PI["automation-pi"]
        direction TB
        n8n["n8n"]
        pxe["netboot.xyz"]
    end
```

**Placement rules:**
- **Always-on home services** (DNS, remote access, uptime checks, Home Assistant) live on **MoServer**. It is the most reliable node, and it is patched last.
- **Heavy or experimental workloads** (AI agent, dev, Windows, photo processing) go on **Death-Star**, the node with the most CPU.
- **Media and metrics** stay together on **Hogwarts**.
- **Automation** runs on a separate Pi, so reporting keeps working when a Proxmox node is down.

The full guest list (ID, type, node) is in the [Proxmox guest inventory](../compute/README.md#guest-inventory).

---

## Monitoring and Alert Flow

```mermaid
flowchart LR
    subgraph sources["Sources"]
        unifi["UniFi API"]
        snmp["UDM / AP via SNMPv3"]
        nodes["node_exporter"]
        pve["Proxmox API<br/>(read-only)"]
        svc["Every service<br/>(HTTP/ping/port)"]
    end
    unifi --> up["UnPoller"] --> prom["Prometheus"]
    snmp --> se["SNMP exporter"] --> prom
    nodes --> prom
    prom --> graf["Grafana"]
    prom --> homep["Homepage"]
    svc --> kuma["Uptime Kuma"]
    unifi --> n8n["n8n"]
    pve --> n8n
    pve --> rocky["Rocky health watch"]
    unifi --> rocky
    prom --> rocky
    kuma --> rocky
    kuma --> ha["Home Assistant"]
    rocky --> ha
    n8n --> discord["Discord"]
    kuma --> discord
    ha --> phone["📱 Phone"]
```

Details: [Monitoring](../monitoring/README.md) · [Automation](../automation/README.md) · [Rocky](../services/rocky-ai-agent.md)

---

## Remote Access Flow

```mermaid
flowchart LR
    phone["Phone / laptop<br/>(anywhere)"] -- WireGuard --> tn(("tailnet"))
    tn --> router["Tailscale subnet router<br/>(MoServer LXC)"] --> vlans["All 4 VLANs"]
    tn --> serve["Tailscale Serve<br/>inside app containers"] --> apps["Vaultwarden · Fitness Hub<br/>n8n · dev apps"]
    tn -. tailnet DNS .-> adg["AdGuard Home"]
```

- No admin interface is port-forwarded.
- Apps that need HTTPS get a real certificate through Tailscale Serve.

Details: [Remote Access](../networking/remote-access.md)

---

## Smart Home Flow

```mermaid
flowchart LR
    subgraph iot["IoT VLAN"]
        echo5["Echo Show 5<br/>(LineageOS + VACA)"]
        echo8["Echo Show 8<br/>(kiosk dashboard)"]
        lights["Govee · WLED · Wyze plugs"]
        cams["Wyze cameras"]
        btp["ESP32-C3 BT proxy"]
    end
    ha["Home Assistant"]
    echo5 -- wake word + audio --> ha
    ha -- STT / chat / TTS --> rocky["Rocky (Hermes)<br/>Death-Star"]
    lights <--> ha
    cams --> ha
    btp -- BLE sensors --> ha
    ha -- proxied images --> echo8
    immich["Immich"] --> ha
    taut["Tautulli / Plex"] --> ha
    fh["Fitness Hub"] -- MQTT --> ha
    bb["Baby Buddy"] --> ha
    ha --> phones["📱 Phones"]
```

The IoT VLAN can reach Home Assistant, but not the other servers. So every image a display shows (photos, camera stills, posters) is **proxied through Home Assistant**.

Details: [Home Assistant](../services/home-assistant.md) · [Firewall](../networking/firewall.md)
