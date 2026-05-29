# V3-M3: Miss Detection + Rescheduling

## What this milestone builds

End-of-day logic that detects missed scheduled sessions and reschedules them onto the next available days before the deadline. Sessions compress and stack as the deadline gets closer.

---

## Prerequisites

- V3-M1 complete: session tasks exist in `tether_items` with `tag: 'scheduled'`, `sourceId`, `date`
- V3-M2 complete: sessions appear in Today, ticking updates deadline progress

---

## Core concept

A "miss" is a scheduled session task where:
- `item.date` is in the past (before today)
- `item.done === false`
- `item.tag === 'scheduled'`

When a miss is detected, the session needs to be rescheduled — its `date` updated to the next available day before the `dueDate`.

---

## Tasks

### M3-T1: Write `detectMissedSessions()`

In `src/utils/schedulerUtils.js`, add:

```js
export function detectMissedSessions() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const allItems = getItems();
  return allItems.filter(item => {
    if (item.tag !== 'scheduled' || item.done) return false;
    const sessionDate = new Date(item.date);
    sessionDate.setHours(0, 0, 0, 0);
    return sessionDate < today;
  });
}
```

Returns: Item[] of missed sessions.

---

### M3-T2: Write `rescheduleMissedSession(missedItem)`

In `src/utils/schedulerUtils.js`, add:

```js
export function rescheduleMissedSession(missedItem) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().slice(0, 10);

  const dueDate = missedItem.dueDate;
  if (!dueDate) return null; // can't reschedule without a due date

  const daysLeft = getDaysUntil(dueDate);
  if (daysLeft <= 0) return null; // deadline already passed, don't reschedule

  // Find next available day: today or later, before dueDate
  // Check if any session already scheduled on that day for this deadline
  const allItems = getItems();
  const existingDates = new Set(
    allItems
      .filter(i => i.sourceId === missedItem.sourceId && !i.done && i.id !== missedItem.id)
      .map(i => i.date?.slice(0, 10))
  );

  const available = getAvailableDays(todayStr, dueDate);
  const nextDate = available.find(d => !existingDates.has(d)) || todayStr;

  // Update the missed item's date
  const updated = { ...missedItem, date: nextDate, rolledOver: true };
  saveItem(updated); // update in tether_items
  return updated;
}
```

---

### M3-T3: Write `runRescheduler()`

Orchestrator. Call this once on app load (in `App.jsx` or equivalent entry point).

```js
export function runRescheduler() {
  const missed = detectMissedSessions();
  if (missed.length === 0) return;

  const rescheduled = missed
    .map(rescheduleMissedSession)
    .filter(Boolean);

  console.log(`Rescheduled ${rescheduled.length} missed sessions`);
  return rescheduled;
}
```

---

### M3-T4: Call `runRescheduler()` on app load

In `App.jsx` (or root component), add to the startup effect:

```js
import { runRescheduler } from './utils/schedulerUtils';

useEffect(() => {
  runRescheduler();
}, []);
```

This runs once per session. Missed sessions from yesterday get quietly moved to today or the next available slot before the deadline.

---

### M3-T5: Visual indicator for rescheduled sessions

Sessions with `rolledOver: true` already have a pattern from V2-M4 (rolled over tasks in Today show a "rolled" indicator). Apply the same pattern to rescheduled sessions.

In the Today item renderer, check:
```js
const isRescheduled = item.tag === 'scheduled' && item.rolledOver;
```

Show a small indicator — same style as the existing rolled-over task indicator, or a subtle "rescheduled" label. Keep it quiet — don't alarm the user.

---

### M3-T6: Write tests for miss detection + rescheduling

In `src/utils/schedulerUtils.test.js`, add:

- `detectMissedSessions`: mock items with past dates (expect them returned), future dates (expect not returned), done items (expect excluded)
- `rescheduleMissedSession`: past-due deadline (expect null), valid reschedule (expect date updated to today or later), conflict avoidance (expect next free day)
- `runRescheduler`: mock 2 missed sessions, verify both rescheduled

---

## Commit convention

```
[V3-M3-T1]: add detectMissedSessions util
[V3-M3-T2]: add rescheduleMissedSession util
[V3-M3-T3]: add runRescheduler orchestrator
[V3-M3-T4]: wire runRescheduler to app load
[V3-M3-T5]: rescheduled session indicator in Today
[V3-M3-T6]: add miss detection and rescheduling tests — M3 complete
```

---

## Definition of done

- [ ] `detectMissedSessions()` correctly identifies unticked past sessions
- [ ] `rescheduleMissedSession()` moves session to next available day before deadline
- [ ] `runRescheduler()` runs silently on every app load
- [ ] Rescheduled sessions show a subtle visual indicator in Today
- [ ] All new tests pass
- [ ] Devlog updated: `DEVLOG.md` entry for V3-M3
