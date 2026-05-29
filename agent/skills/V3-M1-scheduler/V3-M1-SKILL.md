# V3-M1: Scheduling Engine

## What this milestone builds

The core scheduling logic for Tether V3. Given a deadline item, this engine calculates how many work sessions are needed, distributes them across available days before the due date, and writes those sessions as tasks into `tether_items` linked back to the deadline.

No UI changes in this milestone. Pure logic layer only.

---

## Context

- V2 is complete. All 7 milestones shipped.
- Data layer: everything lives in `tether_items` (localStorage). Universal Item shape is already defined.
- Deadlines already exist as Items in `tether_deadlines` with `dueDate`, `title`, `type` (single task vs project), and linked milestones.
- AI provider: Groq, `llama-3.3-70b-versatile`, key in `.env.local` as `VITE_GROQ_API_KEY`.
- Skill files live in `.agent/skills/`.

---

## Universal Item shape (reference)

```js
{
  id,           // unique string
  title,        // string
  type,         // 'goal' | 'milestone' | 'task' | 'project' | 'idea' | 'deadline'
  tier,         // 'monthly' | 'weekly' | 'daily' | null
  parentId,     // string | null
  childIds,     // string[]
  done,         // boolean
  progress,     // 0–100
  doneAt,       // ISO string | null
  date,         // ISO date string | null (scheduled date)
  dueDate,      // ISO date string | null
  tag,          // string | null
  rolledOver,   // boolean
  sourceId,     // string | null (links back to origin deadline)
  notes,        // string | null
  createdAt     // ISO string
}
```

---

## Tasks

### M1-T1: Write `schedulerUtils.js`

Create `.agent/skills/V3-M1-scheduler/schedulerUtils.js` as a reference implementation, then copy it into `src/utils/schedulerUtils.js`.

This file must export:

#### `estimateSessions(deadlineItem)`
- Input: a deadline Item from `tether_deadlines`
- Logic:
  - If `type === 'task'` → 1 session
  - If `type === 'project'` → count linked milestones (childIds.length), minimum 2
  - Cap at 7 sessions max
- Returns: number

#### `getAvailableDays(fromDate, toDate)`
- Input: two ISO date strings
- Logic: returns array of ISO date strings for every day between fromDate and toDate (exclusive of toDate, inclusive of fromDate)
- Does not filter weekends — user decides what days are available
- Returns: string[]

#### `distributeSessionsAcrossDays(sessions, availableDays)`
- Input: number of sessions, array of available day strings
- Logic:
  - If sessions > availableDays.length → place one session per day, stack extras on first days
  - Otherwise → spread sessions evenly, bias toward earlier days
- Returns: string[] of scheduled dates (length === sessions)

#### `buildSessionItems(deadlineItem, scheduledDates)`
- Input: deadline Item, array of scheduled date strings
- Logic: for each date, create a new Item:
  ```js
  {
    id: generateId(),
    title: `Work on: ${deadlineItem.title}`,
    type: 'task',
    tier: 'daily',
    parentId: deadlineItem.id,
    childIds: [],
    done: false,
    progress: 0,
    doneAt: null,
    date: scheduledDate,
    dueDate: deadlineItem.dueDate,
    tag: 'scheduled',
    rolledOver: false,
    sourceId: deadlineItem.id,
    notes: null,
    createdAt: new Date().toISOString()
  }
  ```
- Returns: Item[]

#### `scheduleDeadline(deadlineItem)`
- Orchestrator function — calls all of the above in sequence
- Calls `itemStorage.saveItems()` to persist the generated session tasks
- Returns: Item[] (the created session tasks)

---

### M1-T2: Write `schedulerUtils.test.js`

Create `src/utils/schedulerUtils.test.js`. Test each exported function with at least 2 cases each:

- `estimateSessions`: single task (expect 1), project with 3 milestones (expect 3)
- `getAvailableDays`: date range of 5 days (expect 5 items), same-day range (expect 1)
- `distributeSessionsAcrossDays`: 3 sessions / 7 days (spread), 5 sessions / 3 days (stack)
- `buildSessionItems`: check output shape matches Item schema, check `sourceId` set correctly
- `scheduleDeadline`: mock `itemStorage`, verify items saved

Run with: `npm test` or `npx vitest run`

---

### M1-T3: Wire `scheduleDeadline` into deadline creation flow

In `src/components/Deadlines.jsx` (or wherever deadline items are created after M7):

After a deadline is saved to `tether_deadlines`, immediately call:

```js
import { scheduleDeadline } from '../utils/schedulerUtils';

const sessions = scheduleDeadline(newDeadlineItem);
console.log(`Scheduled ${sessions.length} sessions for: ${newDeadlineItem.title}`);
```

No UI feedback yet — just wire it and verify via console + localStorage inspection.

---

### M1-T4: Verify in localStorage

After creating a test deadline:
1. Open DevTools → Application → localStorage
2. Check `tether_items` for new tasks with `tag: 'scheduled'` and `sourceId` matching the deadline id
3. Check dates are spread correctly before the `dueDate`

---

## Commit convention

```
[V3-M1-T1]: add schedulerUtils.js with core scheduling logic
[V3-M1-T2]: add schedulerUtils tests
[V3-M1-T3]: wire scheduleDeadline into deadline creation flow
[V3-M1-T4]: verified scheduling in localStorage — M1 complete
```

---

## Definition of done

- [ ] `schedulerUtils.js` exists in `src/utils/` with all 5 functions exported
- [ ] All tests pass
- [ ] Creating a deadline automatically generates session tasks in `tether_items`
- [ ] Session tasks have correct `sourceId`, `date`, `tag: 'scheduled'`
- [ ] Devlog updated: `DEVLOG.md` entry for V3-M1
