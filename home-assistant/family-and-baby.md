# Family and Baby

When our son was born, we tracked feeds, diapers and sleep in a phone baby-tracker app. It worked, but the data lived with someone else, and it couldn't connect to anything else in the house. This page explains what we replaced it with and why each part works the way it does.

## What we needed

| Need | Why |
|------|-----|
| Faster than the old app on my wife's phone | She logs most of the feeds, often in the middle of the night. Anything slower than one tap would not get used |
| Both of us see everything | Whoever isn't feeding still wants to know when the baby last ate, which side, and whether there was a diaper |
| Track which side was last | Nursing alternates sides, and nobody remembers at 3 a.m. |
| Quiet at night | Notifications can't wake the person who's asleep |
| Keep our history | Months of data from the old app had to come along |
| Reminders for the daily things | Vitamin D and baths are easy to forget |
| Meals, calendar and lists in the same place | One family view instead of four apps |

## What we chose

| Job | Tool | Why |
|-----|------|-----|
| Baby records | [Baby Buddy](https://github.com/babybuddy/babybuddy), self-hosted | Mature, has an API and a Home Assistant integration, and our data stays at home |
| Meals and shopping | [Mealie](../services/mealie.md) | Already running. Meal plans show as calendars and shopping lists as to-do lists in HA |
| Family calendar | Google Calendar | The only HA calendar that can both create and delete events, and it's already on both phones |
| Chores | HA local to-do list | Simple, no extra app |
| Dashboard and notifications | Home Assistant | Already on both phones, and it can tie everything together |

Considered and dropped: an all-in-one family hub app (young project, one maintainer, iPhone support only as a web app).

Baby Buddy runs in Docker in its own container (`family-apps`, CT 124 on MoServer) rather than as an HA add-on. The add-on had open bugs with its embedded web page, and Baby Buddy's iPhone app can't log in through that page.

## How it works day to day

**Feeding.** On the Family dashboard (or from the phone's Home screen), tap Start Left or Start Right. A live mm:ss timer runs on the card. Switch Side keeps one session going across both sides, and Stop saves it to Baby Buddy and notifies the other parent. The dashboard always shows when the baby last fed and which side is next.

**Diapers and sleep.** One tap each: Wet, Dirty, Both, and a sleep toggle that starts and stops a sleep record.

**Notifications.** Any new record in Baby Buddy notifies both phones, including ones logged in Baby Buddy's own app. Each record only notifies once. During quiet hours the notifications arrive silently.

**Care reminders.** Vitamin D reminders start at 9:00 and repeat every 30 minutes until it's logged. They go only to my wife, who gives it. The notification has Given (logs it) and Snooze 1 hour buttons. Baths are tracked the same way, so the dashboard shows when the last one was. Both are stored as Baby Buddy notes, because the server version has no medication records.

**Morning briefing.** At 07:00 my wife gets one notification with:
- the weather;
- yesterday's feeds, nursing minutes and diapers, plus overnight counts;
- when the baby last fed and which side is next;
- whether he's asleep;
- the last bath and today's vitamin D status;
- today's family events;
- tonight's dinner from Mealie.

My personal calendar is left out on purpose.

Both the reminders and the briefing were tested on her phone, and she approved them before they went live.

## The Family dashboard

| View | Contents |
|------|----------|
| Home | Greeting, clock, weather, who's home, a baby summary, the next few events, list counts |
| Baby | Last feed, diaper and sleep, today's totals, care status, nursery camera |
| Feeding | Start/switch/stop with the live timer |
| Meals | Tonight's dinner and the week's plan from Mealie |
| Calendar | Family, birthdays and holidays |
| Lists | Groceries (Mealie) and chores |
| Settings | Notification toggles, quiet hours, reminder times |

It has a warm light theme and a dark theme that follows the phone. The Echo Show 8 shows the same status at a glance, but with no logging buttons, because we log from our phones ([Displays](displays.md)).

## Moving our history over

The old app exported CSV files. An import script turned them into Baby Buddy records: about 1,500 feeds, 1,300 diaper changes, plus sleep, pumping and notes. The script is safe to run again, since it skips records that already exist. A container snapshot was taken first.

One re-run did create duplicates. PowerShell quietly converted the dates to local time, so the duplicate check missed them. A dedupe script cleaned them up, and the importer now reads dates as plain text.

## What we learned

- The person who logs most of the feeds decides whether it gets used. Her phone set the design, not mine.
- Fewer buttons beat more features. Logging buttons came off the Echo Show 8 because nobody used them there.
- Sending a reminder to only the person who acts on it keeps notifications from being ignored.
- Sparse logging makes daily totals look low. That shows a habit to work on, not a bug to fix.
