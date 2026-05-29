# V3-M2: Today Integration

## What this milestone builds

Scheduled work sessions from V3-M1 now appear in the Today screen automatically. Each session shows a tag indicating the linked deadline and days remaining. Ticking a session in Today marks it done and updates the deadline's progress.

---

## Prerequisites

- V3-M1 complete: `schedulerUtils.js` exists, deadline creation generates session tasks in `tether_items` with `tag: 'scheduled'` and `sourceId` set.

---

## Context

- Today screen is in `src/screens/Today.jsx` (or equivalent)
- Today already renders tasks from `tether_items` where `date === today`
- Item shape: `sourceId` links a session task back to its parent deadline
- Deadline items live in `tether_deadlines`
- Design tokens: 72 CSS variables defined in V2-M6 — use existing tokens, introduce no new ones unless necessary
- InputSheet bottom sheet pattern established in V2-M6 — follow same interaction patterns

---

## Tasks

### M2-T1: Scheduled sessions appear in Today

Scheduled session tasks already have `date` set to a specific day. The Today screen already filters `tether_items` by `date === today`. Verify this works — scheduled sessions should already appear.

If they don't:
- Check date format consistency (ISO date string vs full ISO timestamp)
- Normalize in `getTodayItems()` or equivalent filter function: compare `item.date.slice(0, 10)` against `today.slice(0, 10)`

No new component needed — just confirm the existing filter picks them up.

---

### M2-T2: Deadline tag chip on scheduled sessions

Scheduled sessions (items with `tag: 'scheduled'` and `sourceId` set) should display a tag chip showing:

```
📅 {deadline title} · {N} days left
```

Implementation:

```js
// In Today item renderer
const isScheduled = item.tag === 'scheduled' && item.sourceId;

if (isScheduled) {
  const deadline = getDeadlineById(item.sourceId); // read from tether_deadlines
  const daysLeft = getDaysUntil(deadline.dueDate);  // util function
  // render chip: `📅 ${deadline.title} · ${daysLeft}d left`
}
```

Chip styling: use existing tag chip styles from V2-M6. Color: use amber token (`--color-amber` or equivalent) when daysLeft ≤ 3, default surface otherwise.

---

### M2-T3: Add `getDeadlineById` and `getDaysUntil` utilities

In `src/utils/deadlineUtils.js` (create if it doesn't exist, otherwise append):

```js
export function getDeadlineById(id) {
  const deadlines = JSON.parse(localStorage.getItem('tether_deadlines') || '[]');
  return deadlines.find(d => d.id === id) || null;
}

export function getDaysUntil(dueDateString) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDateString);
  due.setHours(0, 0, 0, 0);
  return Math.ceil((due - today) / (1000 * 60 * 60 * 24));
}
```

---

### M2-T4: Ticking a session updates deadline progress

When a scheduled session task is ticked done in Today:

1. Mark the item done in `tether_items` (already handled by existing tick logic)
2. After saving, recalculate the parent deadline's progress:

```js
function updateDeadlineProgress(deadlineId) {
  const allItems = getItems(); // from itemStorage
  const sessions = allItems.filter(i => i.sourceId === deadlineId);
  const doneSessions = sessions.filter(i => i.done);
  const progress = sessions.length > 0
    ? Math.round((doneSessions.length / sessions.length) * 100)
    : 0;

  // Update deadline item's progress field in tether_deadlines
  const deadlines = JSON.parse(localStorage.getItem('tether_deadlines') || '[]');
  const updated = deadlines.map(d =>
    d.id === deadlineId ? { ...d, progress } : d
  );
  localStorage.setItem('tether_deadlines', JSON.stringify(updated));
}
```

Call this after any tick on an item with `sourceId` set.

---

### M2-T5: Deadline progress visible in Deadlines screen

In the Deadlines screen, deadline items with `progress > 0` should show a progress indicator.

Use the existing progress bar pattern from V2 Plan screen — same component or same CSS pattern. No new design work needed.

Display: thin progress bar under the deadline title, fills based on `deadline.progress`.

---

## Commit convention

```
[V3-M2-T1]: verify scheduled sessions appear in Today filter
[V3-M2-T2]: add deadline tag chip to scheduled session items
[V3-M2-T3]: add getDeadlineById and getDaysUntil utils
[V3-M2-T4]: ticking session updates deadline progress
[V3-M2-T5]: deadline progress bar in Deadlines screen — M2 complete
```

---

## Definition of done

- [ ] Scheduled sessions appear in Today on their scheduled date automatically
- [ ] Each session shows a chip: deadline title + days remaining
- [ ] Chip turns amber when ≤ 3 days left
- [ ] Ticking a session in Today updates the linked deadline's progress %
- [ ] Deadlines screen shows a progress bar reflecting sessions completed
- [ ] Devlog updated: `DEVLOG.md` entry for V3-M2
