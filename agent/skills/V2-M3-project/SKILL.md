---
name: tether-v2-m3-projects-screen
description: >
  Rebuild the Tether Projects screen for V2. Use this skill when implementing
  M3 of the V2 roadmap — migrating Projects.jsx from the V1 embedded-milestones
  model to the unified Item hierarchy, wiring auto-calculated progress, adding
  the convert-project-to-goal flow, and fully nesting milestones and tasks as
  child Items. Trigger whenever work on Projects.jsx, project-to-goal
  conversion, or project nesting in Tether is mentioned.
---

# Tether V2 — M3: Projects Screen Rebuild

## What This Milestone Does

M3 migrates the Projects screen from V1's flat project model (projects with
an embedded `milestones[]` array) to V2's unified Item hierarchy (projects
as Items, milestones as child Items, tasks as grandchild Items).

It also introduces the "convert project to goal" flow — a project can be
promoted to a monthly or weekly goal, after which it appears in both the
Projects screen and the Plan screen simultaneously.

`ProjectCard.jsx` does **not change**. Only `Projects.jsx` changes.

---

## Pre-flight: Read These First

Before writing any code:

1. Confirm M1 and M2 are complete and committed.
2. Open `src/data/itemStorage.js` — confirm function names:
   `getAllItems`, `addItem`, `updateItem`, `deleteItem`.
3. Open `src/data/itemModels.js` — confirm: `createItem`, `ITEM_TYPES`,
   `ITEM_TIERS`.
4. Open `src/data/progressUtils.js` — confirm: `calculateProgress`,
   `bubbleProgress`.
5. Open `src/components/ProjectCard.jsx` — confirm prop names:
   `name`, `color`, `nextMilestone`, `onClick`. These do not change.

---

## V1 → V2 Diff: What Exactly Changes

| Thing | V1 | V2 |
|---|---|---|
| Storage import | `getProjects, saveProjects` from `storage.js` | `getAllItems, addItem, updateItem, deleteItem` from `itemStorage.js` |
| Model import | `createProject` from `models.js` | `createItem, ITEM_TYPES, ITEM_TIERS` from `itemModels.js` |
| Project field: title | `project.name` | `item.title` |
| Project field: colour | `project.color` | `item.tag` |
| Milestones | embedded `project.milestones[]` array | separate Items with `parentId: projectId` |
| `getNextMilestoneText` | reads `project.milestones[]` for `m.current && !m.done` | filters `allItems` for undone milestone children |
| Progress | not shown on project cards | computed from children via `calculateProgress` |
| `useEffect` save | saves full projects array on change | deleted — storage writes are immediate |
| Convert to goal | does not exist | new flow: promotes project `tier` to `"month"` or `"week"` |
| `onSelectProject` prop | passes whole V1 project object | passes Item object — confirm detail screen handles `item.title` not `project.name` |

---

## Data: How Projects Screen Reads Items

```js
// All projects — regardless of tier
allItems.filter(i => i.type === 'project')

// Undone milestone children of a project
allItems.filter(i => i.parentId === projectId && i.type === 'milestone' && !i.done)

// All children of any item
allItems.filter(i => i.parentId === parentId)
```

A project that has been converted to a goal has `tier: "month"` or
`tier: "week"` set on it. It still has `type: "project"`. This means it
appears in the Projects filter above AND in Plan's goal filter
(`type === "goal"` — wait, see note below).

**Important:** The architecture doc says a converted project appears in both
screens. The way to implement this without changing the type is to filter
Plan for `(type === "goal" || type === "project") && tier !== null`. Confirm
this against how M2's Plan screen currently filters — you may need a small
adjustment to Plan's filter after M3 is complete.

---

## State Shape for Projects.jsx

```js
const [allItems, setAllItems]         = useState(() => getAllItems())
const [showInput, setShowInput]       = useState(false)
const [inputName, setInputName]       = useState('')
const [inputTag, setInputTag]         = useState('project')
const [convertingId, setConvertingId] = useState(null) // project id being converted, or null
const [convertTier, setConvertTier]   = useState('month')
```

`convertingId` drives the convert-to-goal modal/sheet. When set, a small
inline prompt appears asking "Make this a monthly or weekly goal?"

---

## Helper Functions

### Sync helper
```js
function syncItems() {
  setAllItems(getAllItems())
}
```

### Get next milestone text (replaces V1's getNextMilestoneText)
```js
function getNextMilestoneText(projectId) {
  const milestones = allItems.filter(
    i => i.parentId === projectId && i.type === 'milestone' && !i.done
  )
  if (milestones.length === 0) return ''
  // Order by childIds array of the parent to preserve insertion order
  const parent = allItems.find(i => i.id === projectId)
  if (parent && parent.childIds.length > 0) {
    const ordered = parent.childIds
      .map(id => milestones.find(m => m.id === id))
      .filter(Boolean)
    return ordered[0]?.title || milestones[0].title
  }
  return milestones[0].title
}
```

### Add a project
```js
function handleAdd() {
  if (!inputName.trim()) return
  addItem(createItem({
    title: inputName.trim(),
    type: ITEM_TYPES.PROJECT,
    tier: null,
    tag: inputTag,
    parentId: null,
  }))
  setInputName('')
  setInputTag('project')
  setShowInput(false)
  syncItems()
}
```

### Add a milestone to a project
```js
function handleAddMilestone(projectId, milestoneTitle) {
  if (!milestoneTitle.trim()) return
  const milestone = createItem({
    title: milestoneTitle.trim(),
    type: ITEM_TYPES.MILESTONE,
    tier: null,
    parentId: projectId,
  })
  addItem(milestone)
  const parent = allItems.find(i => i.id === projectId)
  if (parent) {
    updateItem(projectId, {
      childIds: [...parent.childIds, milestone.id]
    })
  }
  syncItems()
}
```

### Convert project to goal
```js
function handleConvert(projectId, tier) {
  updateItem(projectId, { tier })
  setConvertingId(null)
  syncItems()
}
```

This is the entire conversion. Setting `tier` to `"month"` or `"week"` on a
project is what makes it appear in Plan screen. No type change needed.

### Delete a project
```js
function handleDelete(projectId) {
  // Note: child milestones become orphans — they remain in tether_items
  // but have no visible parent. Full orphan cleanup is deferred to M3 Phase 3
  // per the migration strategy. For now, just delete the project item.
  deleteItem(projectId)
  syncItems()
}
```

---

## JSX Structure

```
<Projects>
  screen-header  (title "Projects" + "{n} active" subtitle)

  {projects.map(project =>
    <div>
      <ProjectCard
        name={project.title}           ← was project.name
        color={project.tag}            ← was project.color
        nextMilestone={getNextMilestoneText(project.id)}
        onClick={() => onSelectProject(project)}
      />

      {/* Convert to goal prompt — shown when convertingId === project.id */}
      {convertingId === project.id && (
        <div className="convert-row">
          <span>Make this a goal?</span>
          <button onClick={() => handleConvert(project.id, 'month')}>Monthly</button>
          <button onClick={() => handleConvert(project.id, 'week')}>Weekly</button>
          <button onClick={() => setConvertingId(null)}>Cancel</button>
        </div>
      )}

      {/* "Convert" trigger — small muted button below card */}
      {!project.tier && (
        <button
          className="convert-trigger"
          onClick={() => setConvertingId(project.id)}
        >
          + set as goal
        </button>
      )}

      {/* Already a goal — show badge */}
      {project.tier && (
        <span className="goal-badge">{project.tier} goal</span>
      )}
    </div>
  )}

  add project input / AddButton
```

Keep the existing `showInput` / `inputName` / `inputTag` pattern from V1 —
the input UI is unchanged, only the handler changes.

---

## `onSelectProject` Prop — Detail Screen Warning

V1 passed the whole project object to `onSelectProject`. That object had
`project.name`, `project.color`, `project.milestones[]`.

V2 now passes an Item object with `item.title`, `item.tag`, no embedded
milestones.

**Before finishing M3, check the project detail screen** (likely
`ProjectDetail.jsx` or similar). If it reads `project.name` or
`project.milestones`, it will break. Two options:

1. Update the detail screen to use `item.title` and fetch children from
   `getAllItems()` by `parentId` — correct V2 approach, but may be out of
   M3 scope.
2. For now, pass a compatibility shim:
   ```js
   onClick={() => onSelectProject({
     ...project,
     name: project.title,         // shim for detail screen
     color: project.tag,          // shim for detail screen
     milestones: getAllItems()
       .filter(i => i.parentId === project.id && i.type === 'milestone')
       .map(i => ({ title: i.title, done: i.done, current: false }))
   })}
   ```
   This keeps the detail screen working without changing it in M3.
   Clean it up when the detail screen is rebuilt.

Choose option 2 if the detail screen is complex. Choose option 1 if it's
simple. Read `ProjectDetail.jsx` before deciding.

---

## CSS: New Classes Needed

```css
/* Convert trigger — subtle, below project card */
.convert-trigger {
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: var(--font-size-xs);
  cursor: pointer;
  padding: 2px 0 var(--space-sm) var(--space-xs);
  display: block;
}

.convert-trigger:hover {
  color: var(--accent);
}

/* Inline convert prompt row */
.convert-row {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-xs) var(--space-sm);
  background: var(--surface-raised);
  border-radius: var(--radius-sm);
  margin-bottom: var(--space-sm);
  font-size: var(--font-size-sm);
}

/* Goal badge — shown when project has been converted */
.goal-badge {
  display: inline-block;
  font-size: var(--font-size-xs);
  color: var(--accent);
  padding: 1px 6px;
  border: 1px solid var(--accent);
  border-radius: var(--radius-sm);
  margin-bottom: var(--space-sm);
  margin-left: var(--space-xs);
}
```

---

## Things to Remove

From `Projects.jsx`:

- `getProjects` and `saveProjects` imports
- `createProject` import
- `getNextMilestoneText` function body — replace with new version above
- The `useEffect` save block
- The `projects` state — replaced by `allItems` filtered to `type: "project"`
- `project.name` references — replace with `item.title`
- `project.color` references — replace with `item.tag`

Do not remove:
- `ProjectCard` import and usage
- `AddButton` import and usage
- `onSelectProject` prop
- The tag/color `<select>` in the input form — it now sets `tag` instead of
  `color`, but the options and values are identical
- Existing CSS class names on JSX elements

---

## M3 Completion Checklist

- [ ] `Projects.jsx` imports from `itemStorage.js`, `itemModels.js`,
      `progressUtils.js` — no longer imports from `storage.js` or `models.js`
- [ ] `project.name` → `item.title` everywhere (including `ProjectCard` prop)
- [ ] `project.color` → `item.tag` everywhere (including `ProjectCard` prop)
- [ ] `getNextMilestoneText` reads child Items, not `project.milestones[]`
- [ ] `useEffect` save is removed
- [ ] Adding a project calls `createItem()` with `type: "project"`, `tier: null`
- [ ] Convert-to-goal flow works: clicking "set as goal" shows the
      monthly/weekly prompt, confirming sets `tier` on the item
- [ ] Converted projects show the goal badge
- [ ] `onSelectProject` passes the Item (or shim) to the detail screen without
      breaking it
- [ ] `npm run build` passes with no errors
- [ ] V1 screens (Plan from M2, Today, Ideas, Deadlines) are unaffected

**Manual smoke test:**
1. Projects screen loads — existing projects show with correct names
2. Add a new project — appears in list, persists on refresh
3. "next" milestone label shows correctly under a project that has milestones
4. Click "set as goal" → prompt appears → select "Monthly" → badge shows
5. Open Plan screen → converted project appears in month tab
6. Click a project → detail screen loads without errors
7. Delete a project → removed from list

---

## What M3 Does NOT Do

- Does not rebuild `ProjectDetail.jsx` — that is separate
- Does not add full orphan cleanup for deleted projects' children — deferred
- Does not add drag-and-drop reordering of milestones (V3)
- Does not add AI milestone suggestions (V4)

---

## Next: M4 — Today Screen Upgrade

After M3 is verified, M4 upgrades the Today screen to pull tasks from
`tether_items`, adds the "from" parent tag, implements press-and-hold to
reopen, and adds the end-of-day rollover prompt.
Resume by reading: `.agent/skills/V2-M4-today/SKILL.md`
