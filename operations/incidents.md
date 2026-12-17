# Incidents

> Post-incident reviews, written up the way they would be at work: impact, timeline, root cause, fix and follow-ups. Each one is blameless and specific.

| Date | Incident | Impact | Status |
|------|----------|--------|--------|
| [2026-12-10](#2026-12-10--death-star-drops-out-of-the-cluster) | Death-Star drops out of the cluster | Immich, Rocky, dev env down | Root cause open |
| [2026-12-10](#2026-12-10--govee-lights-unavailable) | Govee lights unavailable | All Govee lights in HA | Resolved |
| [2026-12-03](#2026-12-03--moserver-out-of-memory) | MoServer out of memory | HA hung, TrueNAS killed | Resolved, follow-ups open |
| [2026-12-03](#2026-12-03--proxmox-repository-audit) | Proxmox repository audit | None (found before an upgrade) | Fix pending |
| [2026-12-03](#2026-12-03--ips-intrusion-alerts) | IPS "intrusion" alerts | None (false alarm) | Closed |
| [2026-11-28](#2026-11-28--dns-pointing-at-a-dead-server) | DNS pointing at a dead server | Slow or failed DNS on 4 VLANs | Resolved |

---

### 2026-12-10 — Death-Star drops out of the cluster

| | |
|---|---|
| **Impact** | Death-Star and its guests (Immich, mo-ai/Rocky, RemoteCodeServer) went down. Quorum held at 2 of 3 |
| **Detected by** | Corosync lost the node at 05:10. Uptime Kuma and Rocky alerted |
| **Cause** | Most likely the dock's USB NIC hung: link lights stayed on, but ARP to the host failed. **Unconfirmed** until the host's kernel journal is checked |

**Timeline:** 12-04 through 12-09, a few 1–2 s corosync blips → 12-10 05:10, node lost → physical replug/reboot needed.

**What made it confusing:** UniFi showed about 95 "wired disconnects" in a week, which looked alarming. Most of them land on **17-minute multiples**: idle-timeout artifacts, not real drops. node_exporter showed the host idle and healthy right up to the last scrape.

**Follow-ups:**
- [ ] Read the kernel journal around 05:10.
- [ ] Turn off USB autosuspend and EEE, or replace the NIC.
- [x] Keep core services on MoServer ([DD-04](../architecture/design-decisions.md#dd-04-core-home-services-on-moserver)).

---

### 2026-12-10 — Govee lights unavailable

| | |
|---|---|
| **Impact** | Every Govee light unavailable in Home Assistant from the evening of 12-09 |
| **Cause** | The Govee2MQTT add-on crashed **on startup**, because Govee's cloud returned `null` scene data for two "DreamView" group devices. It's an upstream bug, and fixes existed but weren't merged |
| **Fix** | Moved to the maintained **govee2mqtt-revived** fork. The old add-on is stopped and kept as a fallback |

While in there, two WLED controllers still pointed at pre-VLAN IPs. Re-running the config flow with the new host fixed them in place.

---

### 2026-12-03 — MoServer out of memory

| | |
|---|---|
| **Impact** | Home Assistant's Supervisor hung. The kernel OOM killer then killed the **TrueNAS VM** |
| **Cause** | The 16 GB host was overcommitted: Windows DC (8 GB), Home Assistant (4 GB), TrueNAS (8 GB, fixed, ballooning off) and several LXCs |

**Timeline:** ~23:00, HA Supervisor starts shutting down and hangs → 23:03, OOM kills TrueNAS → HA recovered with a clean VM reboot.

**Recovery:**
- modysseus and PegaProx moved to Hogwarts.
- DC02 was retired the next day ([DD-10](../architecture/design-decisions.md#dd-10-one-domain-controller)).
- TrueNAS stayed off while memory was freed. Its passthrough disks pin it to MoServer, so it couldn't move.

**Side effect:** Hogwarts' load average climbed while its CPU sat idle. That was a **hard NFS mount** to TrueNAS hanging.

**Lessons:**
- Add up *fixed* RAM before adding a guest.
- A ZFS VM with ballooning off is the OOM killer's first target.
- Hard NFS mounts hang their clients when the NAS disappears.

---

### 2026-12-03 — Proxmox repository audit

A read-only audit of every node and container, done before any upgrade, found:
- the **Ceph enterprise** repo enabled with no subscription (401 errors);
- a stray `pve-no-subscription.list` pointing at **bookworm** on trixie (PVE 9) hosts;
- one node with the PVE enterprise repo on and **no** trixie no-subscription repo. PVE packages were invisible, and apt would have replaced `zfsutils-linux` with Debian's build.

**Outcome:** don't upgrade until the repos are fixed. The check is now part of the [runbook](patching.md#before-the-window).

---

### 2026-12-03 — IPS "intrusion" alerts

78 IPS blocks in 7 days looked alarming. Reviewing every one showed them all benign:
- internet scanners on known-bad reputation lists, hitting published services;
- "403 Forbidden" signatures, which were the media server **refusing** those scanners;
- two game-client false positives.

**Lesson:** read the signatures before you panic. Also, keep internet-facing apps patched.

A follow-up access review on 12-10 found no sign of an outsider. Every admin login came from known devices over Tailscale.

---

### 2026-11-28 — DNS pointing at a dead server

| | |
|---|---|
| **Impact** | DHCP on 4 VLANs handed out the address of a Pi-hole that no longer ran, so clients fell back slowly or failed |
| **Fix** | AdGuard Home deployed. DHCP set to AdGuard + the gateway. Hard-coded `resolv.conf` fixed in containers. Pi-hole removed after a final backup |

Found during the [UniFi audit](../networking/unifi.md#audit-2026-11-28).
