#!/usr/bin/env node
// Publishes a sanitized homelab status snapshot from Uptime Kuma to a GitHub Gist.
// Reads kuma.db read-only. Only monitors in ALLOW are published, under the names given here,
// so a new Kuma monitor never appears publicly by accident. No hostnames, IPs or error
// messages leave the lab.
//
// Env (from /etc/homelab-status.env): GITHUB_TOKEN (fine-grained, Gists: read/write), GIST_ID
// Usage: status-push.js            build and push
//        status-push.js --print    build and print, no push

const path = require("path");
const KUMA_DIR = process.env.KUMA_DIR || "/opt/uptime-kuma";
const sqlite3 = require(path.join(KUMA_DIR, "node_modules", "@louislam/sqlite3"));

const GROUPS = [
  {
    name: "Network",
    monitors: [
      { id: 20, name: "Internet uplink", role: "WAN reachability" },
      { id: 17, name: "UDM Pro", role: "Gateway and firewall" },
      { id: 19, name: "USW Flex Mini", role: "Managed switch" },
      { id: 18, name: "U7 Lite", role: "Wi-Fi 7 access point" },
      { id: 21, name: "AdGuard Home", role: "DNS for every VLAN" },
    ],
  },
  {
    name: "Servers",
    monitors: [
      { id: 1, name: "Hogwarts", role: "Proxmox VE node" },
      { id: 3, name: "Death-Star", role: "Proxmox VE node" },
      { id: 23, name: "MoServer", role: "Proxmox VE node" },
      { id: 24, name: "TrueNAS", role: "Storage" },
      { id: 11, name: "Jedi-Archives", role: "OpenMediaVault storage" },
    ],
  },
];

const DAYS = 90;
const STATUS = { 0: "down", 1: "up", 2: "pending", 3: "maintenance" };

const db = new sqlite3.Database(path.join(KUMA_DIR, "data", "kuma.db"), sqlite3.OPEN_READONLY);
const all = (sql, args = []) =>
  new Promise((res, rej) => db.all(sql, args, (e, rows) => (e ? rej(e) : res(rows))));

const ratio = (up, down) => (up + down > 0 ? up / (up + down) : null);
const round = (x, d = 5) => (x == null ? null : Math.round(x * 10 ** d) / 10 ** d);

function sumRatio(rows) {
  let up = 0, down = 0;
  for (const r of rows) { up += r.up; down += r.down; }
  return round(ratio(up, down));
}

async function monitorSnapshot(m, now) {
  const dayStart = Math.floor(now / 86400) * 86400;
  const firstDay = dayStart - (DAYS - 1) * 86400;
  const daily = await all(
    "SELECT timestamp, up, down FROM stat_daily WHERE monitor_id = ? AND timestamp >= ? ORDER BY timestamp",
    [m.id, firstDay]
  );
  const hourly = await all(
    "SELECT timestamp, up, down, ping FROM stat_hourly WHERE monitor_id = ? AND timestamp > ? ORDER BY timestamp",
    [m.id, now - 24 * 3600]
  );
  const [last] = await all(
    "SELECT status, ping, time FROM heartbeat WHERE monitor_id = ? ORDER BY id DESC LIMIT 1",
    [m.id]
  );
  const byDay = new Map(daily.map((r) => [r.timestamp, r]));
  const days = [];
  for (let t = firstDay; t <= dayStart; t += 86400) {
    const r = byDay.get(t);
    days.push(r ? round(ratio(r.up, r.down), 4) : null);
  }
  const since = (n) => daily.filter((r) => r.timestamp > dayStart - n * 86400);
  return {
    name: m.name,
    role: m.role,
    status: last ? STATUS[last.status] || "unknown" : "unknown",
    ping_ms: last && last.ping != null ? Math.round(last.ping * 10) / 10 : null,
    last_check: last ? new Date(last.time.replace(" ", "T") + "Z").toISOString() : null,
    uptime: { h24: sumRatio(hourly), d30: sumRatio(since(30)), d90: sumRatio(daily) },
    days, // oldest first, one entry per UTC day, null = no data
  };
}

async function build() {
  const now = Math.floor(Date.now() / 1000);
  const groups = [];
  for (const g of GROUPS) {
    const monitors = [];
    for (const m of g.monitors) monitors.push(await monitorSnapshot(m, now));
    groups.push({ name: g.name, monitors });
  }
  const flat = groups.flatMap((g) => g.monitors);
  return {
    generated: new Date(now * 1000).toISOString(),
    interval_seconds: 300,
    first_day: new Date((Math.floor(now / 86400) - (DAYS - 1)) * 86400 * 1000).toISOString().slice(0, 10),
    summary: { up: flat.filter((m) => m.status === "up").length, total: flat.length },
    groups,
  };
}

async function push(snapshot) {
  const { GITHUB_TOKEN, GIST_ID } = process.env;
  if (!GITHUB_TOKEN || !GIST_ID) throw new Error("GITHUB_TOKEN and GIST_ID must be set");
  const res = await fetch(`https://api.github.com/gists/${GIST_ID}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "homelab-status-push",
    },
    body: JSON.stringify({ files: { "status.json": { content: JSON.stringify(snapshot) } } }),
  });
  if (!res.ok) throw new Error(`Gist update failed: HTTP ${res.status} ${await res.text()}`);
}

build()
  .then(async (snap) => {
    db.close();
    if (process.argv.includes("--print")) return console.log(JSON.stringify(snap, null, 2));
    await push(snap);
    console.log(`pushed ${snap.summary.up}/${snap.summary.total} up at ${snap.generated}`);
  })
  .catch((e) => { console.error(e.message); process.exit(1); });
