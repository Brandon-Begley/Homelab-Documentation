# Fitness Hub

A **self-built** powerlifting and nutrition app that works alongside the Hevy workout app. Designed, built and deployed from a 25-section spec.

| Item | Detail |
|---|---|
| Runs on | LXC `fitnesshub` (CT 126, Docker) on [MoServer](../compute/moserver.md) |
| Stack | FastAPI (API + worker) · React PWA · Postgres 16 · Grafana 13 (Compose profile) |
| Access | HTTPS via Tailscale Serve (tailnet only) |
| Version | v0.12 (December 2026), 110+ automated tests |

## Features

| Area | Highlights |
|------|-----------|
| Training | Hevy sync engine, history, PRs, exercise analytics, workout comparison, training load |
| Powerlifting | Squat/bench/deadlift totals with DOTS, meet planner with attempt selection, plate/%/RPE tools, weight-class pacing |
| Planning | Goals and milestones, training blocks, weekly plan and adherence |
| Nutrition | Cronometer auto-pull (free tier), Apple Health Shortcut as a backup, daily/weekly reviews, coaching targets, habits |
| Meals | Weekly meal-plan drafts and recipe suggestions from [Mealie](mealie.md). Nothing is written back until a draft is accepted |
| Reports | Week/month/year/block reports and comparisons, data export, Grafana dashboards on a read-only DB role |

## Home Assistant Integration

How this fits into the day is on [Home Assistant: Fitness](../home-assistant/fitness.md). The technical side:

- About 43+ entities through **MQTT discovery**: PRs, total, bodyweight, weekly volume, next meet, nutrition.
- Notification blueprints: workout recap, weigh-in reminder, protein check, weekly reports.
- Feeds a **morning-briefing** sensor used in the 06:30 phone briefing.
- **Assist** custom sentences ("what's my total?").
- A number entity to log a weigh-in from a notification.
- A dedicated Fitness dashboard in a Hevy-style black/white/blue theme.

## Operations

- **Backups:** an app DB dump every night at 02:45, plus the `ha-nightly` Proxmox job with its off-node copy. See [Backups](../operations/backups.md).
- **Migrations:** numbered SQL migrations run on deploy.
- Postgres stays on `postgres:16-alpine`. Dump before any image update.

## Lessons Learned

- Every test run that hits **Cronometer** counts against its rate limit. After an HTTP 429, the worker now waits at least an hour (or `Retry-After`), and a 429 doesn't count as a failure.
- Run long remote builds with `nohup` and a log file. SSH sessions drop mid-build, but the command keeps running.
- Use `docker compose exec -T` when piping over SSH, or it eats stdin.
- A worker that caches state can publish stale values after DB changes made by hand. Restart it, or go through the API.
