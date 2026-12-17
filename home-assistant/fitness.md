# Fitness

I compete in powerlifting and train Monday to Friday. Workouts are logged in Hevy and food in Cronometer. Neither app knows about the other, and neither one is built around squat, bench and deadlift totals. [Fitness Hub](../services/fitness-hub.md) is the app I built to connect them, and Home Assistant is how it reaches me during the day.

## What I needed

| Need | Why |
|------|-----|
| Training built around the competition lifts | Totals, DOTS score, meet planning and attempt selection, not just generic volume |
| Daily feedback on food without paying for Cronometer Gold or exporting by hand | Losing weight while keeping strength depends on daily protein and calories |
| One morning summary | Training, nutrition, weight and the day ahead in one notification |
| Nudges at the right time | Weigh in in the morning, eat enough protein by evening |
| Meal plans that match my targets | Recipes already in Mealie, scaled to my macros |

## How the pieces fit

| Source | What it provides | How |
|--------|------------------|-----|
| Hevy | Every workout | Fitness Hub syncs through the Hevy API |
| Cronometer (free tier) | Daily food diary | Fitness Hub pulls the free web export hourly (not between 00:30 and 05:00) and backs off when rate-limited |
| Apple Health | Backup food data | An iPhone Shortcut posts to Fitness Hub |
| Mealie | Recipes with nutrition | Weekly meal-plan drafts built from my targets. Nothing goes into Mealie until I accept it |
| Fitness Hub | Scores, coaching, reports | Publishes about 43 entities to Home Assistant over MQTT |
| Home Assistant | Notifications, dashboard, voice | Blueprints and automations built on those entities |

## What it looks like day to day

| Time | What happens |
|------|--------------|
| 06:30 | One morning briefing: weather, home, homelab, calendar, plus yesterday's training and nutrition and my weight trend. Tapping it opens the full text in the Inbox |
| 08:00 / 10:30 | Weigh-in reminder until I've logged a weight, which I can do from the dashboard |
| After a workout | A recap: lifts, volume and any PRs, compared with the last similar session |
| Evening | A protein check showing what's still left to eat today, with recipe ideas |
| Sunday 18:00 | Weekly training summary |
| Saturday | Next week's meal plan draft is ready to review |

Overnight notifications wait until 06:30.

## Fitness dashboard

- A powerlifting total card at the top: squat, bench, deadlift and DOTS.
- Training and nutrition views, styled in Hevy's black, white and blue so it feels like one product.
- The Echo Show 5 has a fitness panel with today's workout, rotating PRs and bodyweight vs goal ([Displays](displays.md)).
- Voice: questions like "what's my total?" go through Assist to Fitness Hub.

## What I learned

- Folding several notifications into one morning briefing worked better than sending each one as it came.
- Free-tier data sources have limits. Every test run that pulled from Cronometer counted against its rate limit, so the app now waits at least an hour after a refusal and doesn't count it as a failure.
- Building around my own sport made the app useful in a way generic apps weren't.
