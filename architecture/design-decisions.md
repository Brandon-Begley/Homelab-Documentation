# Design Decisions

> Short decision records: the choice, the reasons for it, and what it costs. Each one gives the context so it can be revisited when that context changes.

| # | Decision | Status |
|---|----------|--------|
| [DD-01](#dd-01-proxmox-as-the-hypervisor) | Proxmox VE as the hypervisor | Active |
| [DD-02](#dd-02-lxc-first-vms-only-when-needed) | LXC first, VMs only when needed | Active |
| [DD-03](#dd-03-truenas-as-a-vm-with-disk-passthrough) | TrueNAS as a VM with disk passthrough | Active |
| [DD-04](#dd-04-core-home-services-on-moserver) | Core home services on MoServer | Active |
| [DD-05](#dd-05-adguard-home-replaces-pi-hole) | AdGuard Home replaces Pi-hole | Active |
| [DD-06](#dd-06-tailscale-instead-of-port-forwards-or-a-udm-vpn) | Tailscale instead of port forwards or a UDM VPN | Active |
| [DD-07](#dd-07-read-only-credentials-for-all-automation) | Read-only credentials for all automation | Active |
| [DD-08](#dd-08-two-alert-paths-on-purpose) | Two alert paths, on purpose | Active |
| [DD-09](#dd-09-a-fully-self-hosted-voice-assistant) | A fully self-hosted voice assistant | Active |
| [DD-10](#dd-10-one-domain-controller) | One domain controller | Active |
| [DD-11](#dd-11-detect-image-updates-never-auto-pull) | Detect image updates, never auto-pull | Active |

---

### DD-01 Proxmox as the hypervisor
- **Why:** it runs both VMs and LXC containers, supports clustering and snapshots, and has a full REST API with fine-grained roles. That last point lets automation run on audit-only tokens. It is widely used in homelabs and small businesses.
- **Cost:** with no subscription, the enterprise repos have to be swapped for `pve-no-subscription`. Getting this wrong breaks `apt`. See [Incidents → repository audit](../operations/incidents.md#2026-12-03--proxmox-repository-audit).

### DD-02 LXC first, VMs only when needed
| Use case | Choice | Reason |
|----------|--------|--------|
| Lightweight Linux service | LXC (native install) | Low overhead, fast, easy to snapshot |
| Multi-container app | Docker inside LXC, managed by Dockge | The project ships Compose files |
| Appliance OS (HA OS, TrueNAS, OMV) | VM | They ship as full OS images |
| Windows (AD/DNS, desktop) | VM | Needs full OS isolation |

### DD-03 TrueNAS as a VM with disk passthrough
- **Why:** ZFS needs direct control of the disks (SMART data, write cache). Running it as a VM keeps the box useful for other guests.
- **Cost:** TrueNAS is pinned to MoServer, because its disks are attached there by ID. It can't move to another node, and its RAM is fixed. It was the first guest the OOM killer chose in the [2026-12-03 incident](../operations/incidents.md#2026-12-03--moserver-out-of-memory).

### DD-04 Core home services on MoServer
- **Why:** DNS, remote access, uptime checks and Home Assistant must survive problems elsewhere. Death-Star's network runs through a docked laptop's USB NIC, which has dropped out before.
- **Cost:** MoServer has the least RAM (16 GB), so what runs there has to be watched.

### DD-05 AdGuard Home replaces Pi-hole
- **Why:** the old Pi-hole had died, and DHCP was still handing out its address. AdGuard gives DNS-over-HTTPS upstreams, DNSSEC, per-client names, and Home Assistant/Homepage integrations in one small LXC.
- **Fallback:** DHCP hands out each VLAN's gateway as DNS 2, so name resolution keeps working if AdGuard goes down.

### DD-06 Tailscale instead of port forwards or a UDM VPN
- **Why:** it works from restrictive networks, sets up split tunneling by default, gives real HTTPS certificates through Serve, and uses identity-based access. Subnet routing uses SNAT, so no firewall rules were needed.
- **Rejected:** a WireGuard server on the UDM (inbound port, blocked on some networks); a commercial VPN client on the gateway (removed in the 2026-11-28 audit).

### DD-07 Read-only credentials for all automation
- n8n uses a view-only UniFi key, a `PVEAuditor` Proxmox token and SSH keys that can run only one command.
- Rocky has **its own** audit-only Proxmox role and a separate UniFi key, used by a script that only sends GET requests.
- **Why:** if any of these credentials leaks, nobody can use it to change the infrastructure.

### DD-08 Two alert paths, on purpose
- Uptime Kuma alerts directly. Rocky sends summarized alerts that include Kuma's status-page monitors.
- **Accepted cost:** infrastructure outages produce duplicate alerts. The upside is that if one path breaks, the other still gets through.

### DD-09 A fully self-hosted voice assistant
- **Why:** Home Assistant Cloud speech needs a subscription, and the OpenAI API is billed separately from ChatGPT plans. So the wake word runs on the device, and speech-to-text, the conversation agent and text-to-speech all run on [Rocky](../services/rocky-ai-agent.md). There is no per-use cost.

### DD-10 One domain controller
- DC02 was retired on 2026-12-04. The lab needs only one DC, and the RAM went back to MoServer. A second DC is still a "planned topic" for practicing redundancy.

### DD-11 Detect image updates, never auto-pull
- A weekly report compares each running image's digest with its registry using HEAD requests: no pulls, and nothing counts against rate limits. Updates happen only in the patch window, after a snapshot. See [Patching](../operations/patching.md).
