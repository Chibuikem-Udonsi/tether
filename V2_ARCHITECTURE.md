# Tether V2 — Architecture & Data Model

## Core Philosophy

Everything in the hierarchy is one unified type — an `Item`.
A monthly goal, a weekly milestone, a project, a daily task — all the same shape.
The difference is `type`, `tier`, and `parentId`.

Ideas stay separate — they are unstructured thoughts with no place in the hierarchy until consciously converted.
Deadlines stay separate — they are constraints (due dates) attached to Items, not Items themselves.

---

## The Item Type

```js
{
  id: string,              // uid() — unique identifier
  title: string,           // the name of the item
  type: string,            // "goal" | "project" | "milestone" | "task"
  tier: string | null,     // "month" | "week" | "day" | null
                           // goals always have a tier
                           // projects have null tier until converted to a goal
                           // milestones inherit tier from parent
                           // tasks always have tier: "day"
  parentId: string | null, // ID of parent Item — null if top level
  childIds: string[],      // IDs of direct children
  done: boolean,           // completion state
  progress: number,        // 0-100 — auto-calculated from children, never manual
  doneAt: string | null,   // "2:34 pm" — set when done: true
  date: string | null,     // "YYYY-MM-DD" — only for tasks (tier: "day")
  dueDate: string | null,  // "YYYY-MM-DD" — deadline attached to this item
  tag: string | null,      // "project" | "study" | "errand" | "family" | "media"
  rolledOver: boolean,     // true if task was rolled from a previous day
  sourceId: string | null, // ID of the Idea this item was converted from
  notes: string | null,    // optional description or context
  createdAt: string,       // ISO timestamp
}
```

---

## Item Hierarchy Rules

```
Monthly Goal (type: "goal", tier: "month")
  └── Weekly Milestone (type: "milestone", tier: "week")
        └── Daily Task (type: "task", tier: "day", date: "YYYY-MM-DD")
              └── Subtask (type: "task", tier: "day") — V3

Project (type: "project", tier: null)
  └── Milestone (type: "milestone", tier: null)
        └── Task (type: "task", tier: "day", date: "YYYY-MM-DD")
```

**Rules:**
- A Project has `tier: null` until converted to a goal — then it gets `tier: "month"` or `tier: "week"`
- Once a Project is converted to a Goal, it appears in BOTH Projects screen and Plan screen
- A daily task (tier: "day") always has a `date` field — this is how Today screen finds it
- `childIds` stores direct children only — not grandchildren
- `progress` is always computed, never stored manually

---

## Progress Calculation

Progress bubbles up automatically. One function handles all levels:

```js
function calculateProgress(item, allItems) {
  if (item.childIds.length === 0) {
    // Leaf node — either done or not
    return item.done ? 100 : 0;
  }
  
  const children = item.childIds
    .map(id => allItems.find(i => i.id === id))
    .filter(Boolean);
  
  if (children.length === 0) return 0;
  
  const total = children.reduce((sum, child) => {
    return sum + calculateProgress(child, allItems);
  }, 0);
  
  return Math.round(total / children.length);
}
```

When any item is ticked:
1. Set `done: true` and `doneAt` on that item
2. Walk up the tree via `parentId` chain
3. Recalculate `progress` on every ancestor
4. Save

---

## Storage Keys

```js
tether_items      // Item[] — everything in the hierarchy
tether_ideas      // Idea[] — unstructured captures (unchanged from V1)
tether_deadlines  // Deadline[] — constraints with due dates (unchanged from V1)
```

Three keys total. Down from five in V1.

---

## Screen Views (lenses into tether_items)

Each screen is just a filtered view of the same Item array:

**Today**
```js
items.filter(item => 
  item.tier === 'day' && 
  item.date === todayStr()
)
```
Shows tasks for today. Each task optionally displays its parent title as a "from" tag.

**Plan — Week tab**
```js
items.filter(item => 
  item.tier === 'week' && 
  item.parentId === null  // top-level weekly goals only
)
```

**Plan — Month tab**
```js
items.filter(item => 
  item.tier === 'month' && 
  item.parentId === null  // top-level monthly goals only
)
```

**Projects**
```js
items.filter(item => item.type === 'project')
```
Shows all projects regardless of tier. If a project has been converted to a goal it shows in both Projects and Plan.

**Ideas** — separate, uses `tether_ideas`

**Deadlines** — separate, uses `tether_deadlines`, but can reference an Item via `itemId`

---

## The "From" Tag on Today Tasks

When a task has a `parentId`, Today screen shows a small muted label:

```jsx
{task.parentId && (
  <span className="task-from">
    from → {getItemTitle(task.parentId, allItems)}
  </span>
)}
```

```css
.task-from {
  font-size: var(--font-size-xs);
  color: var(--text-muted);
  display: block;
  margin-top: 2px;
}
```

---

## Idea Conversion Flow

When an Idea is converted to an Item:

1. User taps idea → taps "Convert" button
2. Modal/sheet slides up asking: "What is this?"
   - Monthly Goal
   - Weekly Goal  
   - Project
3. User selects type → Item is created with `sourceId: idea.id`
4. Idea is marked as `converted: true` (not deleted — keeps history)
5. Animation: idea card morphs and slides into the appropriate screen
6. If converted to Project or Goal — AI (V4) suggests milestones

**Updated Idea type:**
```js
{
  id: string,
  text: string,
  createdAt: string,
  converted: boolean,     // true once converted
  convertedTo: string,    // ID of the Item it became
}
```

---

## Press and Hold to Reopen

Completed tasks (done: true) do not respond to a single tap.
Press and hold (500ms) triggers a context menu:

```
┌─────────────────────┐
│  Reopen task        │
│  Move to later date │
│  Delete             │
│  Cancel             │
└─────────────────────┘
```

Implementation:
```jsx
// On task card
const holdTimer = useRef(null);

function handlePressStart() {
  if (!task.done) return; // only for completed tasks
  holdTimer.current = setTimeout(() => {
    setShowContextMenu(true);
  }, 500);
}

function handlePressEnd() {
  clearTimeout(holdTimer.current);
}
```

---

## V2 Migration Strategy

V2 does not break V1. Migration happens gradually:

**Phase 1 — New data layer alongside old**
- Write new `itemStorage.js` for `tether_items`
- Write new `itemModels.js` with `createItem()` factory
- Write `progressUtils.js` with `calculateProgress()`
- Old storage.js stays untouched

**Phase 2 — Migrate screens one by one**
1. Plan screen first — goals become Items
2. Projects screen — projects become Items
3. Today screen — tasks become Items, "from" tag added
4. Ideas screen — conversion flow added
5. Deadlines screen — linked to Items

**Phase 3 — Remove old storage**
- Once all screens use tether_items, remove old keys
- Write migration script that converts old V1 data to new Item format

---

## V2 Milestone Breakdown

**M1 — New data layer**
- itemStorage.js, itemModels.js, progressUtils.js
- Migration script for V1 data

**M2 — Plan screen rebuild**
- Goals as Items with auto progress
- Weekly/monthly tabs with real nesting
- Remove manual +/- buttons

**M3 — Projects screen rebuild**
- Projects as Items
- Convert project to goal flow
- Milestones and tasks fully nested

**M4 — Today screen upgrade**
- Tasks from Items
- "From" tag showing parent
- Press and hold to reopen
- End of day rollover prompt

**M5 — Ideas conversion flow**
- Convert idea to goal/project/milestone
- Conversion animation
- Voice input (basic)

**M6 — UI overhaul**
- Modern AI app aesthetic across all screens
- Micro-animations on all interactions
- Richer screen headers
- Adding anything feels satisfying

**M7 — Deadlines upgrade**
- Plain text input with AI parsing
- Link deadlines to Items
- Escalating notification logic

---

## What Does NOT Change in V2

- Dark theme and CSS variable system
- Bottom navigation
- PWA setup
- Vercel deployment
- Component names and file structure (extended, not replaced)
