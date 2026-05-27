---
name: tether-v2-m4-today-screen
description: >
  Upgrade the Tether Today screen for V2. Use this skill when implementing M4
  of the V2 roadmap — migrating Today.jsx from tether_tasks to unified Items,
  adding the "from" parent tag, implementing press-and-hold to reopen completed
  tasks, and adding the end-of-day rollover prompt. Trigger whenever work on
  Today.jsx, task rollover, press-and-hold behaviour, or the "from" tag in
  Tether is mentioned.
---

# Tether V2 — M4: Today Screen Upgrade

## What This Milestone Does

M4 upgrades Today from a flat task list to a live view into `tether_items`.
Tasks come from multiple sources — directly added, or linked from goals,
projects, and milestones. Completed tasks can no longer be accidentally
unticked. The end-of-day prompt lets you roll unfinished tasks forward.

---

## Pre-flight: Read These First

1. Confirm M1–M3 are complete and committed.
2. Open `src/data/itemStorage.js` — confirm:
   `getAllItems`, `addItem`, `updateItem`, `deleteItem`.
3. Open `src/data/itemModels.js` — confirm: `createItem`, `ITEM_TYPES`,
   `ITEM_TIERS`.
4. Open `src/data/progressUtils.js` — confirm: `bubbleProgress`.
5. Open `src/components/TaskCard.jsx` — confirm it reads: `text`, `done`,
   `tag`, `doneAt`, `rolledOver`. **`TaskCard` is not changed in M4.**

---

## V1 → V2 Diff: What Exactly Changes

| Thing | V1 | V2 |
|---|---|---|
| Storage import | `getTasks, saveTasks` from `storage.js` | `getAllItems, addItem, updateItem, deleteItem` from `itemStorage.js` |
| Model import | `createTask` from `models.js` | `createItem, ITEM_TYPES, ITEM_TIERS` from `itemModels.js` |
| Task field: title | `task.text` | `item.title` — but `TaskCard` still reads `text`, so pass `text={item.title}` explicitly |
| Task source | `tether_tasks` filtered by `date` | `tether_items` filtered by `tier: 'day'` and `date === todayStr()` |
| Ticking a task | sets `done`, `doneAt` | same + calls `bubbleProgress(item.id)` |
| Unticking | single tap on checkbox | **disabled** for done tasks — press-and-hold only |
| From tag | does not exist | shown when `item.parentId !== null` |
| `useEffect` save | saves full tasks array | deleted |
| Rollover | does not exist | end-of-day prompt: move undone tasks to tomorrow |

---

## Data: How Today Screen Reads Items

```js
// Tasks for today
allItems.filter(i =>
  i.tier === 'day' &&
  i.date === todayStr()
)
```

This catches both:
- Impromptu tasks added directly in Today (`parentId: null`)
- Tasks linked from goals/milestones/projects (`parentId: someId`) — these
  were added in M2/M3 with `date: todayStr()` at creation time

---

## TaskCard Props — Critical Note

`TaskCard` reads `text` but Items use `title`. Do **not** spread `{...task}`.
Pass props explicitly:

```jsx
<TaskCard
  key={item.id}
  text={item.title}        // ← explicit rename at call site
  done={item.done}
  tag={item.tag}
  doneAt={item.doneAt}
  rolledOver={item.rolledOver}
  onToggle={() => handleToggle(item)}
  onDelete={() => handleDelete(item)}
/>
```

This keeps `TaskCard.jsx` unchanged and makes the rename visible.

---

## State Shape for Today.jsx

```js
const [allItems, setAllItems]       = useState(() => getAllItems())
const [inputText, setInputText]     = useState('')
const [inputTag, setInputTag]       = useState('')
const [showInput, setShowInput]     = useState(false)
const [showRollover, setShowRollover] = useState(false)
const [rolloverIds, setRolloverIds]   = useState(new Set())
```

`showRollover` drives the end-of-day prompt overlay.
`rolloverIds` tracks which undone tasks the user has selected to roll forward.

---

## Helper Functions

### Sync helper
```js
function syncItems() {
  setAllItems(getAllItems())
}
```

### Add an impromptu task
```js
function handleAdd() {
  if (!inputText.trim()) return
  addItem(createItem({
    title: inputText.trim(),
    type: ITEM_TYPES.TASK,
    tier: ITEM_TIERS.DAY,
    date: todayStr(),
    tag: inputTag || null,
    parentId: null,
  }))
  setInputText('')
  setInputTag('')
  setShowInput(false)
  syncItems()
}
```

### Toggle done — for UNDONE tasks only
```js
function handleToggle(item) {
  if (item.done) return  // done tasks are locked — press-and-hold handles them
  const timeStr = formatTime()
  updateItem(item.id, { done: true, doneAt: timeStr })
  bubbleProgress(item.id)
  syncItems()
}
```

### Delete a task
```js
function handleDelete(item) {
  if (item.parentId) {
    const parent = allItems.find(i => i.id === item.parentId)
    if (parent) {
      updateItem(item.parentId, {
        childIds: parent.childIds.filter(id => id !== item.id)
      })
    }
  }
  deleteItem(item.id)
  if (item.parentId) bubbleProgress(item.parentId)
  syncItems()
}
```

---

## Press-and-Hold to Reopen

Completed tasks (`done: true`) do not respond to a normal checkbox tap.
Press and hold (500ms) opens a context menu.

```jsx
// On the TaskCard wrapper div — or pass these as props to TaskCard
// Option A: wrap TaskCard in a div with hold handlers (preferred — no TaskCard changes)

const holdTimers = useRef({})

function handlePressStart(item) {
  if (!item.done) return
  holdTimers.current[item.id] = setTimeout(() => {
    setContextItem(item)  // see state below
  }, 500)
}

function handlePressEnd(item) {
  clearTimeout(holdTimers.current[item.id])
}
```

Add to state:
```js
const [contextItem, setContextItem] = useState(null) // item for context menu, or null
```

Context menu JSX — rendered as an overlay when `contextItem` is set:
```jsx
{contextItem && (
  <div className="context-overlay" onClick={() => setContextItem(null)}>
    <div className="context-menu" onClick={e => e.stopPropagation()}>
      <button onClick={() => handleReopen(contextItem)}>Reopen task</button>
      <button onClick={() => handleMoveToTomorrow(contextItem)}>Move to tomorrow</button>
      <button onClick={() => { handleDelete(contextItem); setContextItem(null) }}>Delete</button>
      <button onClick={() => setContextItem(null)}>Cancel</button>
    </div>
  </div>
)}
```

### Reopen handler
```js
function handleReopen(item) {
  updateItem(item.id, { done: false, doneAt: null })
  bubbleProgress(item.id)
  setContextItem(null)
  syncItems()
}
```

### Move to tomorrow handler
```js
function handleMoveToTomorrow(item) {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const tomorrowStr = tomorrow.toISOString().split('T')[0]
  updateItem(item.id, {
    date: tomorrowStr,
    rolledOver: true,
    done: false,
    doneAt: null,
  })
  bubbleProgress(item.id)
  setContextItem(null)
  syncItems()
}
```

---

## The "From" Tag

When a task has a `parentId`, show a small muted label above or below the
task text indicating where it came from.

```jsx
// Helper — get parent title from allItems
function getParentTitle(parentId) {
  const parent = allItems.find(i => i.id === parentId)
  return parent?.title || null
}
```

Pass `fromLabel` as a new prop to `TaskCard`, OR render it as a wrapper
outside `TaskCard`. The wrapper approach requires no `TaskCard` changes:

```jsx
<div key={item.id} className="task-card-wrapper">
  {item.parentId && (
    <span className="task-from">
      from → {getParentTitle(item.parentId)}
    </span>
  )}
  <TaskCard
    text={item.title}
    done={item.done}
    tag={item.tag}
    doneAt={item.doneAt}
    rolledOver={item.rolledOver}
    onToggle={() => handleToggle(item)}
    onDelete={() => handleDelete(item)}
  />
</div>
```

---

## End-of-Day Rollover Prompt

This is the most complex piece in M4. It is a modal/overlay that appears
when the user taps an "end of day" button, or can be triggered automatically
(V3 will add notification-based triggering — for M4, manual trigger only).

Add a small "end of day →" button in the screen header or at the bottom of
the task list. It only appears if there are undone tasks today.

```jsx
{undoneTasks.length > 0 && (
  <button
    className="end-of-day-btn"
    onClick={() => setShowRollover(true)}
  >
    end of day →
  </button>
)}
```

### Rollover overlay JSX
```jsx
{showRollover && (
  <div className="rollover-overlay">
    <div className="rollover-sheet">
      <div className="rollover-header">
        <span className="rollover-title">End of day</span>
        <span className="rollover-sub">
          {undoneTasks.length} task{undoneTasks.length !== 1 ? 's' : ''} unfinished.
          Select what to roll to tomorrow.
        </span>
      </div>

      <div className="rollover-list">
        {undoneTasks.map(task => (
          <div key={task.id} className="rollover-row">
            <input
              type="checkbox"
              checked={rolloverIds.has(task.id)}
              onChange={() => toggleRolloverSelection(task.id)}
            />
            <span>{task.title}</span>
          </div>
        ))}
      </div>

      <div className="rollover-actions">
        <button
          className="confirm-btn"
          onClick={handleRollover}
        >
          Roll selected to tomorrow
        </button>
        <button
          className="delete-btn"
          onClick={() => setShowRollover(false)}
        >
          Dismiss
        </button>
      </div>
    </div>
  </div>
)}
```

### Rollover selection toggle
```js
function toggleRolloverSelection(id) {
  setRolloverIds(prev => {
    const next = new Set(prev)
    next.has(id) ? next.delete(id) : next.add(id)
    return next
  })
}
```

### Execute rollover
```js
function handleRollover() {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const tomorrowStr = tomorrow.toISOString().split('T')[0]

  rolloverIds.forEach(id => {
    updateItem(id, {
      date: tomorrowStr,
      rolledOver: true,
    })
  })

  setShowRollover(false)
  setRolloverIds(new Set())
  syncItems()
}
```

---

## Derived Values (computed from allItems, not stored in state)

```js
const todayTasks = allItems.filter(i =>
  i.tier === 'day' && i.date === todayStr()
)

const undoneTasks = todayTasks.filter(i => !i.done)
const doneTasks   = todayTasks.filter(i => i.done)
```

Compute these inside the component body on every render. Do not store in
state.

---

## CSS: New Classes Needed

```css
/* From tag above task card */
.task-from {
  display: block;
  font-size: var(--font-size-xs);
  color: var(--text-muted);
  margin-bottom: 2px;
  padding-left: var(--space-xs);
}

/* End of day button */
.end-of-day-btn {
  background: none;
  border: 1px solid var(--border-default);
  color: var(--text-muted);
  font-size: var(--font-size-xs);
  border-radius: var(--radius-sm);
  padding: 4px 10px;
  cursor: pointer;
  margin-top: var(--space-md);
  display: block;
  width: 100%;
}

.end-of-day-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

/* Rollover overlay */
.rollover-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: flex-end;
  z-index: 100;
}

.rollover-sheet {
  background: var(--surface-raised);
  width: 100%;
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  padding: var(--space-lg);
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.rollover-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.rollover-title {
  font-size: var(--font-size-md);
  font-weight: 600;
  color: var(--text-primary);
}

.rollover-sub {
  font-size: var(--font-size-sm);
  color: var(--text-muted);
}

.rollover-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.rollover-row {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.rollover-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

/* Press-and-hold context overlay */
.context-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.context-menu {
  background: var(--surface-raised);
  border-radius: var(--radius-md);
  padding: var(--space-sm);
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  min-width: 200px;
}

.context-menu button {
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
  padding: var(--space-sm) var(--space-md);
  text-align: left;
  cursor: pointer;
  border-radius: var(--radius-sm);
}

.context-menu button:hover {
  background: var(--surface-hover);
  color: var(--text-primary);
}
```

---

## Things to Remove

From `Today.jsx`:

- `getTasks` and `saveTasks` imports
- `createTask` import
- `tasks` state — replaced by `allItems` + filter
- The `useEffect` save block
- `{...task}` spread on `TaskCard` — replace with explicit props
- `task.text` references — use `item.title` (passed as `text` prop to TaskCard)

Do not remove:
- `TaskCard` import and usage
- `AddButton` import and usage
- `todayHeaderStr`, `todayStr()`, `formatTime()` helpers — all still used
- The tag `<select>` in the input form
- Existing CSS class names

---

## M4 Completion Checklist

- [ ] `Today.jsx` imports from `itemStorage.js`, `itemModels.js`,
      `progressUtils.js` — no longer imports from `storage.js` or `models.js`
- [ ] `getTasks` / `saveTasks` / `createTask` imports removed
- [ ] `{...task}` spread replaced with explicit props including `text={item.title}`
- [ ] `useEffect` save removed
- [ ] Ticking an undone task calls `updateItem` + `bubbleProgress`
- [ ] Ticking a DONE task does nothing (locked)
- [ ] Press-and-hold on done task opens context menu after 500ms
- [ ] Context menu: Reopen / Move to tomorrow / Delete / Cancel — all work
- [ ] Tasks with `parentId` show "from → [parent title]" label
- [ ] "End of day →" button appears when undone tasks exist
- [ ] Rollover sheet opens, tasks can be selected, "Roll selected" moves them
      to tomorrow with `rolledOver: true`
- [ ] Rolled tasks appear with "rolled" badge (already in `TaskCard` via
      `rolledOver` prop)
- [ ] Impromptu tasks added directly still work
- [ ] `npm run build` passes with no errors
- [ ] M2 Plan screen and M3 Projects screen unaffected

**Manual smoke test:**
1. Today screen loads — tasks for today show correctly
2. Tasks created in Plan (M2) appear here with "from →" label
3. Tick an undone task → done, timestamp shows, progress bubbles
4. Tap a done task → nothing happens
5. Press and hold a done task → context menu appears after ~500ms
6. Reopen → task becomes undone again
7. Move to tomorrow → task disappears from today, appears tomorrow
8. Add an impromptu task → appears, persists on refresh
9. Click "end of day →" → rollover sheet opens
10. Select tasks → roll → they disappear from today, show "rolled" badge tomorrow

---

## What M4 Does NOT Do

- Does not add notification-based end-of-day trigger (V3)
- Does not add "add from goal" flow — pulling any milestone into Today
  manually (noted in V2 roadmap but deferred; tasks auto-appear when
  created with today's date in M2/M3)
- Does not change `TaskCard.jsx`

---

## Next: M5 — Ideas Conversion Flow

After M4 is verified, M5 adds the idea-to-item conversion flow, conversion
animation, and basic voice input.
Resume by reading: `.agent/skills/V2-M5-ideas/SKILL.md`
