# Mealie

> A self-hosted recipe manager and meal planner. It drives the family's dinner plans and shopping lists.

| | |
|---|---|
| **Runs on** | LXC `mealie` (CT 108) on [Hogwarts](../compute/hogwarts.md) |
| **Install** | **Native** (systemd service + local PostgreSQL), not Docker |
| **Version** | 3.9 |

---

## Integrations

- **Home Assistant:** each meal type becomes a calendar, and each shopping list a to-do list. Tonight's dinner shows on the family dashboards and in the morning briefing.
- **[Fitness Hub](fitness-hub.md):** reads recipes and nutrition with its own API token, to suggest meals and draft weekly plans.

## High-Protein Fitness Cookbook

A script imports a whole cookbook from JSON:
- 30 recipes, with batch quantities and full nutrition;
- 81 foods, with tags, categories and labels;
- a filtered cookbook view;
- a week's meal plan and a matching shopping list.

The import is **idempotent**. Recipes it creates are marked, so updates never touch hand-entered recipes. A `pg_dump` and a Mealie backup were taken before the first import.

## Lessons Learned

- API tokens only appear in the profile after **Advanced features** are turned on.
- When `pct exec` into the container hangs, read its files from the host via `/proc/<pid>/root`.
- Failed logins lock out temporarily, and the lockout resets on its own hourly.
