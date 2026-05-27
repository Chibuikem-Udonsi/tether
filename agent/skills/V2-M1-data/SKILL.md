---
name: tether-v2-m1-data-layer
description: >
  Build the V2 data layer for the Tether productivity PWA. Use this skill
  when implementing M1 of the V2 roadmap — specifically: creating
  itemModels.js, itemStorage.js, progressUtils.js, and migrateV1.js inside
  src/utils/. Trigger this skill whenever work on the Tether V2 unified Item
  system, progress calculation, storage abstraction, or V1-to-V2 migration
  is mentioned.
---

# Tether V2 — M1: New Data Layer

## What This Milestone Does

M1 builds the invisible foundation that every V2 screen will stand on.
No UI changes. No screen rebuilds. Just four new files in `src/utils/` that
establish the unified Item model, the persistence layer, the recursive progress
calculator, and a one-time migration from V1 data.

After M1 is complete, V2 screens can be built milestone by milestone against
a stable, well-defined data contract.

---

## Pre-flight: Read These First

Before writing any code, confirm:

1. The current V1 storage keys (check `src/utils/storage.js` or equivalent):
   - What keys exist in localStorage? (`tether_tasks`, `tether_goals`, etc.)
   - What shape is each V1 object?
2. The current project structure — run `ls src/utils/` and `ls src/` to
   understand where storage and model utilities already live.
3. CLAUDE.md in the project root — it may contain naming or path conventions
   that override defaults in this skill.

Do not assume V1 key names. Read the actual code first.

---

## File Map

```
src/
└── utils/
    ├── itemModels.js      ← NEW: Item factory and type constants
    ├── itemStorage.js     ← NEW: localStorage read/write for tether_items
    ├── progressUtils.js   ← NEW: recursive progress calculator
    └── migrateV1.js       ← NEW: one-time V1 → V2 migration
```

Existing files in `src/utils/` are **not touched** in M1.

---

## The Item Shape (source of truth)

Every item in the V2 system — a goal, a project, a milestone, a task — is
this same object. The difference is in `type` and `tier`.

```js
{
  id: string,              // uid() — unique
  title: string,
  type: string,            // "goal" | "project" | "milestone" | "task"
  tier: string | null,     // "month" | "week" | "day" | null
  parentId: string | null, // null = top-level
  childIds: string[],      // direct children only
  done: boolean,
  progress: number,        // 0–100, always computed — never stored manually
  doneAt: string | null,   // "2:34 pm"
  date: string | null,     // "YYYY-MM-DD", only for tier: "day" tasks
  dueDate: string | null,  // "YYYY-MM-DD"
  tag: string | null,      // "project" | "study" | "errand" | "family" | "media"
  rolledOver: boolean,
  sourceId: string | null, // ID of Idea this was converted from
  notes: string | null,
  createdAt: string,       // ISO timestamp
}
```

**Tier rules:**
- `goal` always has a tier: `"month"` or `"week"` (yearly goals: `"year"` if
  implemented in V2, else deferred to V3)
- `project` has `tier: null` until converted to a goal
- `milestone` inherits tier context from its parent; tier may be null if
  inside a project
- `task` always has `tier: "day"` and a `date` field

---

## File 1 — `itemModels.js`

Purpose: single source of truth for the Item shape. Every place that creates
an Item calls `createItem()`. No one else knows the shape.

```js
import { uid } from './uid'  // or however the project generates IDs

export const ITEM_TYPES = {
  GOAL: 'goal',
  PROJECT: 'project',
  MILESTONE: 'milestone',
  TASK: 'task',
}

export const ITEM_TIERS = {
  YEAR: 'year',
  MONTH: 'month',
  WEEK: 'week',
  DAY: 'day',
}

export const ITEM_TAGS = ['project', 'study', 'errand', 'family', 'media']

/**
 * Factory — call this to create any Item.
 * Only pass what you know; everything else gets a safe default.
 */
export function createItem(overrides = {}) {
  return {
    id: uid(),
    title: '',
    type: ITEM_TYPES.TASK,
    tier: ITEM_TIERS.DAY,
    parentId: null,
    childIds: [],
    done: false,
    progress: 0,
    doneAt: null,
    date: null,
    dueDate: null,
    tag: null,
    rolledOver: false,
    sourceId: null,
    notes: null,
    createdAt: new Date().toISOString(),
    ...overrides,
  }
}
```

**Implementation notes:**
- Check how V1 generates IDs (`uid`, `nanoid`, `crypto.randomUUID`, etc.) and
  import the same utility. Do not introduce a second ID library.
- If no ID utility exists, add `uid.js` alongside:
  `export const uid = () => crypto.randomUUID()`
- `ITEM_TAGS` is an array for iteration; use `ITEM_TYPES` and `ITEM_TIERS` as
  string constants for comparisons.

---

## File 2 — `itemStorage.js`

Purpose: all reads and writes to `tether_items` go through here. Screens
never call `localStorage` directly for items.

```js
const KEY = 'tether_items'

/** Read all Items from storage. Returns Item[]. */
export function getAllItems() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]')
  } catch {
    return []
  }
}

/** Overwrite the entire items array. */
export function saveAllItems(items) {
  localStorage.setItem(KEY, JSON.stringify(items))
}

/** Add a new Item. Returns the new Item. */
export function addItem(item) {
  const items = getAllItems()
  items.push(item)
  saveAllItems(items)
  return item
}

/** Update a single Item by id. Returns updated Item or null. */
export function updateItem(id, changes) {
  const items = getAllItems()
  const idx = items.findIndex(i => i.id === id)
  if (idx === -1) return null
  items[idx] = { ...items[idx], ...changes }
  saveAllItems(items)
  return items[idx]
}

/** Delete an Item by id (does not remove from parent's childIds — caller
 *  must handle tree cleanup). Returns boolean. */
export function deleteItem(id) {
  const items = getAllItems()
  const next = items.filter(i => i.id !== id)
  if (next.length === items.length) return false
  saveAllItems(next)
  return true
}

/** Get a single Item by id. Returns Item or null. */
export function getItemById(id) {
  return getAllItems().find(i => i.id === id) || null
}

/** Get all direct children of an Item. */
export function getChildren(parentId) {
  return getAllItems().filter(i => i.parentId === parentId)
}
```

**Implementation notes:**
- The try/catch in `getAllItems` handles corrupt or missing data gracefully —
  always return an empty array rather than throw.
- `deleteItem` intentionally does NOT walk the tree. The calling code (e.g.
  a Projects screen action) is responsible for also removing the id from
  `parent.childIds`. This keeps the function simple and testable.
- Do not add any React/component imports here. Pure JS only.

---

## File 3 — `progressUtils.js`

Purpose: compute an Item's progress from its children, recursively. This
replaces the manual +/- buttons that existed in V1.

```js
import { getAllItems } from './itemStorage'

/**
 * Recursively calculate progress for one Item.
 *
 * Leaf node (no children): 100 if done, 0 if not.
 * Branch node: average of all direct children's progress.
 *
 * @param {object} item   - The Item to calculate for
 * @param {object[]} allItems - Full items array (pass in to avoid re-fetching)
 * @returns {number} 0–100
 */
export function calculateProgress(item, allItems) {
  if (!item.childIds || item.childIds.length === 0) {
    return item.done ? 100 : 0
  }

  const children = item.childIds
    .map(id => allItems.find(i => i.id === id))
    .filter(Boolean)

  if (children.length === 0) return 0

  const total = children.reduce((sum, child) => {
    return sum + calculateProgress(child, allItems)
  }, 0)

  return Math.round(total / children.length)
}

/**
 * After ticking an Item, walk up its ancestor chain and recalculate progress
 * on every ancestor. Saves each update to storage.
 *
 * @param {string} itemId - The item that was just ticked
 */
export function bubbleProgress(itemId) {
  const allItems = getAllItems()

  // Build a fresh snapshot with this item's done state already saved
  let item = allItems.find(i => i.id === itemId)
  if (!item) return

  // Walk up the parentId chain
  let currentId = item.parentId
  while (currentId) {
    const parent = allItems.find(i => i.id === currentId)
    if (!parent) break

    const newProgress = calculateProgress(parent, allItems)

    // Mutate the snapshot and persist
    const idx = allItems.findIndex(i => i.id === currentId)
    allItems[idx] = { ...parent, progress: newProgress }

    currentId = parent.parentId
  }

  // One write for the whole chain
  localStorage.setItem('tether_items', JSON.stringify(allItems))
}
```

**Implementation notes:**
- `bubbleProgress` does one `localStorage.setItem` at the end, not one per
  ancestor. This avoids multiple writes for deep trees.
- Pass `allItems` into `calculateProgress` as a parameter so it can be called
  in a loop without repeatedly hitting storage.
- The recursion depth is bounded by the hierarchy depth (max ~5 levels), so
  stack overflow is not a concern.

---

## File 4 — `migrateV1.js`

Purpose: run once on app startup. Reads V1 localStorage data, converts it to
Items, writes to `tether_items`, sets a migration flag, and never runs again.

```js
import { createItem } from './itemModels'
import { saveAllItems, getAllItems } from './itemStorage'

const MIGRATION_FLAG = 'tether_v2_migrated'

/** Returns true if migration has already run. */
export function isMigrated() {
  return localStorage.getItem(MIGRATION_FLAG) === 'true'
}

/**
 * Run the V1 → V2 migration.
 * Call this once on app boot, gated by isMigrated().
 */
export function runMigration() {
  if (isMigrated()) return

  const existingItems = getAllItems()
  const migrated = [...existingItems]

  // ── Migrate V1 goals ────────────────────────────────────────────────────
  // IMPORTANT: read the actual V1 key and shape before finalising this block.
  // The key and field names below are illustrative — confirm against src/utils/storage.js.
  try {
    const rawGoals = JSON.parse(localStorage.getItem('tether_goals') || '[]')
    rawGoals.forEach(g => {
      migrated.push(createItem({
        id: g.id,
        title: g.title || g.name || '',
        type: 'goal',
        tier: g.period === 'monthly' ? 'month' : 'week',
        done: g.completed ?? false,
        progress: 0,          // will be recalculated once children exist
        createdAt: g.createdAt || new Date().toISOString(),
        notes: g.description || null,
      }))
    })
  } catch (e) {
    console.warn('[Tether migration] Could not migrate goals:', e)
  }

  // ── Migrate V1 tasks ────────────────────────────────────────────────────
  try {
    const rawTasks = JSON.parse(localStorage.getItem('tether_tasks') || '[]')
    rawTasks.forEach(t => {
      migrated.push(createItem({
        id: t.id,
        title: t.title || t.text || '',
        type: 'task',
        tier: 'day',
        date: t.date || null,
        done: t.completed ?? t.done ?? false,
        doneAt: t.completedAt || null,
        rolledOver: t.rolledOver ?? false,
        createdAt: t.createdAt || new Date().toISOString(),
      }))
    })
  } catch (e) {
    console.warn('[Tether migration] Could not migrate tasks:', e)
  }

  // ── Migrate V1 projects ─────────────────────────────────────────────────
  try {
    const rawProjects = JSON.parse(localStorage.getItem('tether_projects') || '[]')
    rawProjects.forEach(p => {
      migrated.push(createItem({
        id: p.id,
        title: p.title || p.name || '',
        type: 'project',
        tier: null,
        done: p.completed ?? false,
        dueDate: p.deadline || p.dueDate || null,
        createdAt: p.createdAt || new Date().toISOString(),
        notes: p.description || null,
      }))
    })
  } catch (e) {
    console.warn('[Tether migration] Could not migrate projects:', e)
  }

  // Deduplicate by id before saving (in case tether_items already had some)
  const seen = new Set()
  const deduped = migrated.filter(item => {
    if (seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })

  saveAllItems(deduped)
  localStorage.setItem(MIGRATION_FLAG, 'true')

  console.info(`[Tether migration] Complete. ${deduped.length} items saved.`)
}
```

**Implementation notes:**
- Each `try/catch` block is isolated. If goals fail to migrate, tasks still
  run. Never let one failure abort the whole migration.
- The field mappings (`g.period`, `t.completed`, etc.) are guesses based on
  common V1 patterns. **Confirm against the actual V1 storage files before
  finalising.** The migration is only run once, so correctness matters more
  than speed.
- V1 ideas and deadlines are untouched — their storage keys (`tether_ideas`,
  `tether_deadlines`) are unchanged in V2 per the architecture doc.
- `parentId` and `childIds` are left at defaults (`null` / `[]`) for all
  migrated items. V1 had no hierarchy, so there are no parent-child
  relationships to reconstruct. Screens will treat all migrated items as
  top-level.

---

## Wiring Migration Into the App

In the app entry point (likely `src/main.jsx` or `src/App.jsx`), add this
before any screen renders:

```js
import { isMigrated, runMigration } from './utils/migrateV1'

// Run once on boot
if (!isMigrated()) {
  runMigration()
}
```

Do not put this inside a component. It should run synchronously before React
renders, so screens always see migrated data.

---

## M1 Completion Checklist

M1 is done when all of the following are true:

- [ ] `src/utils/itemModels.js` exists with `createItem()` and exported constants
- [ ] `src/utils/itemStorage.js` exists with all six functions (getAllItems,
      saveAllItems, addItem, updateItem, deleteItem, getItemById)
- [ ] `src/utils/progressUtils.js` exists with `calculateProgress()` and
      `bubbleProgress()`
- [ ] `src/utils/migrateV1.js` exists with `isMigrated()` and `runMigration()`
- [ ] Migration is wired into app boot
- [ ] Open app in browser — check localStorage in DevTools: `tether_items`
      should exist and contain migrated data, `tether_v2_migrated` should be
      `"true"`
- [ ] No V1 screens are broken — they still read their own V1 keys
- [ ] No console errors on load

**Manual smoke test:**
1. Open DevTools → Application → Local Storage
2. Confirm `tether_items` key exists
3. Confirm `tether_v2_migrated` = `"true"`
4. Refresh page — confirm migration does not run a second time (check console
   for the migration log line — it should not appear on second load)
5. Call `window.__tetherDebug = { getAllItems }` in the console to manually
   inspect items if needed

---

## What M1 Does NOT Do

- It does not change any existing screen UI
- It does not remove V1 storage keys (that happens in M3 Phase 3 after all
  screens are migrated)
- It does not wire progress calculation into any screen (that happens in M2)
- It does not handle the Ideas or Deadlines screens (they keep their V1 format)

---

## Next: M2 — Plan Screen Rebuild

After M1 is verified, M2 rebuilds the Plan screen to use Items.
Resume by reading: `.agent/skills/V2-M2-plan/SKILL.md`
