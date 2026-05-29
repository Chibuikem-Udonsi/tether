# V3-M4: Escalating Notifications

## What this milestone builds

Browser notifications that alert the user about upcoming deadlines. Notifications get more urgent as the deadline gets closer. Handles browser permission flow gracefully.

---

## Prerequisites

- V3-M1 complete: session tasks exist in `tether_items`
- V3-M2 complete: sessions appear in Today, deadline progress tracked
- V3-M3 complete: missed sessions get rescheduled on app load

---

## Core concept

Three urgency tiers, matching the badge system already in V2-M7:

| Days left | Tone | Notification text |
|---|---|---|
| 5+ days | Gentle | "Heads up — {title} is due in {N} days" |
| 2–4 days | Firm | "Don't forget — {title} is due in {N} days. Sessions scheduled." |
| 1 day | Urgent | "⚠️ {title} is due tomorrow. You have {N} session(s) left." |
| 0 days (due today) | Critical | "🚨 {title} is due today." |

Notifications fire once per day per deadline — not on every app load.

---

## Tasks

### M4-T1: Request notification permission

In `src/utils/notificationUtils.js` (create new file):

```js
export async function requestNotificationPermission() {
  if (!('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';

  const result = await Notification.requestPermission();
  return result;
}
```

Call this once on first app load, not on every load. Gate it behind a user action if possible (e.g. after they create their first deadline) — browsers block auto-permission requests.

---

### M4-T2: Write `shouldNotifyToday(deadlineId)`

To avoid re-notifying every time the app loads, track which deadlines were already notified today in localStorage.

```js
const NOTIFY_LOG_KEY = 'tether_notify_log';

export function shouldNotifyToday(deadlineId) {
  const today = new Date().toISOString().slice(0, 10);
  const log = JSON.parse(localStorage.getItem(NOTIFY_LOG_KEY) || '{}');
  return log[deadlineId] !== today;
}

export function markNotifiedToday(deadlineId) {
  const today = new Date().toISOString().slice(0, 10);
  const log = JSON.parse(localStorage.getItem(NOTIFY_LOG_KEY) || '{}');
  log[deadlineId] = today;
  localStorage.setItem(NOTIFY_LOG_KEY, JSON.stringify(log));
}
```

---

### M4-T3: Write `getNotificationForDeadline(deadline)`

```js
import { getDaysUntil } from './deadlineUtils';

export function getNotificationForDeadline(deadline) {
  const days = getDaysUntil(deadline.dueDate);

  if (days < 0) return null; // already passed
  if (days > 5) return null; // not urgent yet

  let title, body;

  if (days === 0) {
    title = '🚨 Due today';
    body = `${deadline.title} is due today.`;
  } else if (days === 1) {
    title = '⚠️ Due tomorrow';
    body = `${deadline.title} is due tomorrow.`;
  } else if (days <= 4) {
    title = "Don't forget";
    body = `${deadline.title} is due in ${days} days.`;
  } else {
    title = 'Heads up';
    body = `${deadline.title} is due in ${days} days.`;
  }

  return { title, body };
}
```

---

### M4-T4: Write `runNotifications()`

Orchestrator. Reads all deadlines, checks each one, fires notifications where needed.

```js
export function runNotifications() {
  if (!('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  const deadlines = JSON.parse(localStorage.getItem('tether_deadlines') || '[]');

  for (const deadline of deadlines) {
    if (deadline.done) continue;
    if (!shouldNotifyToday(deadline.id)) continue;

    const notification = getNotificationForDeadline(deadline);
    if (!notification) continue;

    new Notification(notification.title, {
      body: notification.body,
      icon: '/icons/icon-192x192.png', // use existing PWA icon
      tag: `deadline-${deadline.id}`, // prevents duplicate system notifications
    });

    markNotifiedToday(deadline.id);
  }
}
```

---

### M4-T5: Wire `runNotifications()` into app load

In `App.jsx`, extend the existing startup effect (from M3-T4):

```js
import { runRescheduler } from './utils/schedulerUtils';
import { runNotifications } from './utils/notificationUtils';

useEffect(() => {
  runRescheduler();
  runNotifications();
}, []);
```

---

### M4-T6: Permission prompt UI

In the Settings screen (or wherever appropriate in Tether), add a simple notification toggle:

```
🔔 Deadline reminders    [Enable]
```

On tap:
1. Call `requestNotificationPermission()`
2. If granted → show "Reminders enabled"
3. If denied → show "Enable in browser settings to get deadline reminders"

If no Settings screen exists yet, add this as a small banner that appears in the Deadlines screen the first time a deadline is created.

---

### M4-T7: Write tests for notification logic

In `src/utils/notificationUtils.test.js`:

- `shouldNotifyToday`: already notified today (expect false), not notified (expect true), notified yesterday (expect true)
- `getNotificationForDeadline`: 0 days (critical), 1 day (urgent), 3 days (firm), 6 days (expect null), already passed (expect null)
- `runNotifications`: mock `Notification`, verify fires for eligible deadlines only, verify `markNotifiedToday` called

---

## Commit convention

```
[V3-M4-T1]: add requestNotificationPermission util
[V3-M4-T2]: add shouldNotifyToday and markNotifiedToday utils
[V3-M4-T3]: add getNotificationForDeadline with urgency tiers
[V3-M4-T4]: add runNotifications orchestrator
[V3-M4-T5]: wire runNotifications into app load
[V3-M4-T6]: add notification permission prompt UI
[V3-M4-T7]: add notification tests — M4 complete
```

---

## Definition of done

- [ ] Browser asks for notification permission after first deadline is created
- [ ] Notifications fire once per day per deadline — not on every reload
- [ ] Three urgency tiers produce different notification text
- [ ] Deadlines already passed or more than 5 days away produce no notification
- [ ] Done deadlines are skipped
- [ ] All tests pass
- [ ] Devlog updated: `DEVLOG.md` entry for V3-M4
- [ ] `TETHER_V3_COMPLETE` flag added to `CLAUDE.md`
