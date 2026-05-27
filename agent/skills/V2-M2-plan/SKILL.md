---
name: tether-v2-m2-plan-screen
description: >
  Rebuild the Tether Plan screen for V2. Use this skill when implementing M2
  of the V2 roadmap — migrating Plan.jsx from the flat V1 goal model to the
  unified Item hierarchy, wiring auto-calculated progress, adding nested
  milestone and task views, and removing the manual +/- progress buttons.
  Trigger whenever work on Plan.jsx, goal nesting, weekly/monthly tabs, or
  auto-progress in Tether is mentioned.
---

# Tether V2 — M2: Plan Screen Rebuild

## What This Milestone Does

M2 replaces the flat V1 goal list with a live, hierarchical view of Items.
Goals become Items. Progress is calculated automatically from children.
The +/- buttons are removed entirely. Goals expand to show milestones.
Milestones expand to show daily tasks.

The screen still has week/month tabs. It still lives in `src/screens/Plan.jsx`.
The visual structure (cards, progress bar, header) is preserved — the data
layer underneath it changes completely.

---

## Pre-flight: Read These First

Before writing any code:

1. Confirm M1 is complete — `src/data/itemStorage.js`, `itemModels.js`,
   `progressUtils.js`, and `migrateV1.js` all exist and the migration has run.
2. Open `src/data/itemStorage.js` and confirm the exact function names:
   `getAllItems`, `addItem`, `updateItem`, `deleteItem`, `saveAllItems`.
3. Open `src/data/progressUtils.js` and confirm: `calculateProgress`,
   `bubbleProgress`.
4. Open `src/data/itemModels.js` and confirm: `createItem`, `ITEM_TYPES`,
   `ITEM_TIERS`.
5. Check the CSS class names in `Plan.jsx` and global CSS — they are reused
   in V2. Do not rename or remove any existing classes. Add new ones only
   where needed.

---

## V1 → V2 Diff: What Exactly Changes

| Thing | V1 | V2 |
|---|---|---|
| Storage import | `getPlan, savePlan` from `storage.js` | `getAllItems, addItem, updateItem, deleteItem` from `itemStorage.js` |
| Model import | `createGoal` from `models.js` | `createItem, ITEM_TYPES, ITEM_TIERS` from `itemModels.js` |
| Goal field: title | `goal.text` | `item.title` |
| Progress field | `goal.progress` (manual, stored) | computed live from `calculateProgress(item, allItems)` |
| Manual +/- buttons | exist | **deleted** |
| "done" button | toggles `done`, sets `progress: 100` or `0` | toggles `done`, calls `bubbleProgress(item.id)` |
| Adding a goal | `createGoal({ text, tier })` | `createItem({ title, type: 'goal', tier, parentId: null })` |
| Children | none | goals show milestones; milestones show tasks |
| useEffect save | saves entire goals array on every change | not needed — `addItem`/`updateItem`/`deleteItem` each persist immediately |

---

## Data: How Plan Screen Reads Items

The Plan screen is a filtered view into `tether_items`. Three levels are
relevant here:

```
Monthly Goal  (type: "goal", tier: "month", parentId: null)
  └── Weekly Milestone  (type: "milestone", tier: "week", parentId: goalId)
        └── Daily Task  (type: "task", tier: "day", parentId: milestoneId, date: "YYYY-MM-DD")
```

Weekly goals at the top level:
```js
allItems.filter(i => i.type === 'goal' && i.tier === 'week' && i.parentId === null)
```

Monthly goals at the top level:
```js
allItems.filter(i => i.type === 'goal' && i.tier === 'month' && i.parentId === null)
```

Children of any item:
```js
allItems.filter(i => i.parentId === parentId)
```

---

## State Shape for Plan.jsx

```js
const [allItems, setAllItems]       = useState(() => getAllItems())
const [activeTab, setActiveTab]     = useState('week')
const [expandedIds, setExpandedIds] = useState(new Set())
const [showInput, setShowInput]     = useState(false)
const [inputText, setInputText]     = useState('')

// Input state for adding a child to a specific parent
const [addingChildTo, setAddingChildTo] = useState(null) // item id or null
const [childInputText, setChildInputText] = useState('')
```

`allItems` is the full `tether_items` array. Every filter is derived from it.
`expandedIds` tracks which goal/milestone cards are open. A `Set` is correct
here — toggling is O(1) and there's no ordering concern.

**No `useEffect` save.** V2 storage functions persist immediately on every
call. Reading `allItems` from state is just the local mirror for rendering.
After any mutation, call `setAllItems(getAllItems())` to sync the mirror.

---

## Handler Logic

### Sync helper (call after every mutation)
```js
function syncItems() {
  setAllItems(getAllItems())
}
```

### Toggle expand/collapse
```js
function toggleExpand(id) {
  setExpandedIds(prev => {
    const next = new Set(prev)
    next.has(id) ? next.delete(id) : next.add(id)
    return next
  })
}
```

### Add a top-level goal
```js
function handleAddGoal() {
  if (!inputText.trim()) return
  addItem(createItem({
    title: inputText.trim(),
    type: ITEM_TYPES.GOAL,
    tier: activeTab === 'week' ? ITEM_TIERS.WEEK : ITEM_TIERS.MONTH,
    parentId: null,
  }))
  setInputText('')
  setShowInput(false)
  syncItems()
}
```

### Add a child milestone under a goal
```js
function handleAddMilestone(parentGoalId) {
  if (!childInputText.trim()) return
  const milestone = createItem({
    title: childInputText.trim(),
    type: ITEM_TYPES.MILESTONE,
    tier: ITEM_TIERS.WEEK,
    parentId: parentGoalId,
  })
  addItem(milestone)
  // Also push milestone's id into parent's childIds
  const parent = allItems.find(i => i.id === parentGoalId)
  if (parent) {
    updateItem(parentGoalId, {
      childIds: [...parent.childIds, milestone.id]
    })
  }
  setAddingChildTo(null)
  setChildInputText('')
  syncItems()
}
```

### Tick/untick an item (replaces handleToggleDone + handleAdjustProgress)
```js
function handleToggleDone(item) {
  const now = new Date()
  const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase()
  updateItem(item.id, {
    done: !item.done,
    doneAt: !item.done ? timeStr : null,
  })
  bubbleProgress(item.id)
  syncItems()
}
```

### Delete an item (and orphan its children — V2 cleans orphans in M3)
```js
function handleDelete(item) {
  // Remove from parent's childIds first
  if (item.parentId) {
    const parent = allItems.find(i => i.id === item.parentId)
    if (parent) {
      updateItem(item.parentId, {
        childIds: parent.childIds.filter(id => id !== item.id)
      })
    }
  }
  deleteItem(item.id)
  bubbleProgress(item.parentId) // recalculate parent after removal
  syncItems()
}
```

---

## JSX Structure

The rendered output has three levels of nesting. Keep it readable by
extracting components or rendering helpers for each level.

```
<Plan>
  screen-header
  tab-container (week | month)

  {topLevelGoals.map(goal =>
    <GoalCard>
      goal-card-header  (title + progress%)
      <ProgressBar value={calculateProgress(goal, allItems)} />
      control-bar  (done button | delete — NO +/-)

      {expandedIds.has(goal.id) && (
        <div className="children-list">
          {getChildren(goal.id).map(milestone =>
            <MilestoneRow>
              milestone title + progress%
              {expandedIds.has(milestone.id) && (
                <div className="task-list">
                  {getChildren(milestone.id).map(task => <TaskRow />)}
                  add task input
                </div>
              )}
              add milestone child button
            </MilestoneRow>
          )}
          add milestone input
        </div>
      )}

      expand/collapse toggle
    </GoalCard>
  )}

  add goal input / AddButton
```

**Rendering progress:** do not store `progress` in state. Compute it inline
at render time:

```jsx
const progress = calculateProgress(goal, allItems)
// pass to ProgressBar and display as {progress}%
```

This ensures the bar always reflects the current state of children, even if
`bubbleProgress` hasn't been called yet (defensive rendering).

---

## Helper: getChildren (local, not from storage)

Use the in-memory `allItems` array rather than calling `localStorage` during
render:

```js
function getChildren(parentId) {
  return allItems.filter(i => i.parentId === parentId)
}
```

Define this inside the component so it closes over `allItems`.

---

## CSS: New Classes Needed

Add these to your global CSS. They extend existing patterns — do not change
existing class definitions.

```css
/* Indent level for children */
.children-list {
  margin-left: var(--space-md);
  margin-top: var(--space-sm);
  border-left: 1px solid var(--border-default);
  padding-left: var(--space-sm);
}

/* Milestone row — lighter than goal-card */
.milestone-row {
  padding: var(--space-xs) 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.milestone-row-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.milestone-title {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

/* Task row — minimal, no card */
.task-row {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: 4px 0;
  font-size: var(--font-size-sm);
  color: var(--text-muted);
}

.task-row input[type="checkbox"] {
  accent-color: var(--accent);
}

/* Expand toggle */
.expand-btn {
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: var(--font-size-xs);
  cursor: pointer;
  padding: 2px 6px;
}
```

---

## Things to Remove

These V1 patterns must be deleted from `Plan.jsx`:

- `handleAdjustProgress` function — entirely removed
- The `−` and `+` `<button>` elements in the control bar
- The `useEffect` that calls `savePlan(goals)` — storage is now immediate
- The `getPlan` and `savePlan` imports
- The `createGoal` import
- The `goals` state — replaced by `allItems` + filter

Do not remove:
- `ProgressBar` component import and usage
- `AddButton` component import and usage
- CSS class names (`goal-card`, `goal-card-header`, `goal-card-title`,
  `goal-card-pct`, `tab-container`, `tab-btn`, `confirm-btn`, `delete-btn`)
- The tab switcher JSX (extended, not replaced)
- The empty state rendering pattern

---

## M2 Completion Checklist

- [ ] `Plan.jsx` imports from `itemStorage.js`, `itemModels.js`,
      `progressUtils.js` — no longer imports from `storage.js` for goals
- [ ] `getPlan` / `savePlan` / `createGoal` imports are removed
- [ ] `goal.text` references replaced with `item.title` everywhere
- [ ] `handleAdjustProgress` function is deleted
- [ ] The `−` and `+` buttons are gone from the JSX
- [ ] `useEffect` save is removed
- [ ] Adding a goal calls `createItem()` and `addItem()`
- [ ] Ticking a goal calls `updateItem()` then `bubbleProgress()`
- [ ] Progress bar receives a computed value, not `goal.progress` from state
- [ ] Goals can be expanded to show child milestones
- [ ] Milestones can be expanded to show child tasks
- [ ] Adding a milestone correctly sets `parentId` and updates parent's
      `childIds`
- [ ] `npm run build` passes with no errors
- [ ] V1 screens (Today, Projects, Ideas, Deadlines) are unaffected

**Manual smoke test:**
1. Open Plan screen — week tab loads, existing goals show
2. Progress bars display without errors
3. +/- buttons are gone
4. Add a new weekly goal — appears in list, persists on refresh
5. Tick a goal → bar goes to 100%, "done" styling applies
6. Add a milestone to a goal → goal expands, milestone appears indented
7. Tick the milestone → goal's progress bar updates automatically
8. Delete a goal → removed from list, parent cleaned up

---

## What M2 Does NOT Do

- Does not touch `Today.jsx`, `Projects.jsx`, `Ideas.jsx`, or `Deadlines.jsx`
- Does not remove V1 storage keys — those still exist for other screens
- Does not add drag-and-drop (V3)
- Does not add AI milestone suggestions (V4)
- Does not add "yearly" tier — that is noted in architecture as optional for V2

---

## Next: M3 — Projects Screen Rebuild

After M2 is verified, M3 converts Projects to Items with full nesting and
the "convert project to goal" flow.
Resume by reading: `.agent/skills/V2-M3-projects/SKILL.md`
