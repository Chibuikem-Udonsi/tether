---
name: tether-v2-m7-deadlines
description: >
  Upgrade the Tether Deadlines screen for V2. Use this skill when implementing
  M7 — replacing the manual title/date/tag form with AI-parsed natural language
  input, adding the single-task vs project classification flow, AI milestone
  suggestions, deadline-to-Item linking, and escalating urgency logic. Trigger
  whenever work on Deadlines.jsx, AI parsing, natural language input, or
  deadline notifications in Tether is mentioned. Use Claude Opus for this
  milestone.
---

# Tether V2 — M7: Deadlines Upgrade

## Recommended Model
**Use Claude Opus.** The AI parsing prompt and milestone suggestion flow
require careful UX judgment and precise prompt engineering.

---

## What This Milestone Does

M7 replaces the manual three-field deadline form (title + date picker + tag)
with a single plain text input. The user types naturally — "submit HAPS report
by June 10" — and the Anthropic API parses it. The AI then asks whether it's
a simple task or a project, and optionally breaks it into milestones.

This is the first real AI feature in Tether. It runs entirely in the client
via the Anthropic API — no backend needed.

---

## Pre-flight: Read These First

1. Confirm M1–M6 are complete and committed.
2. Open `src/data/storage.js` — confirm `getDeadlines`, `saveDeadlines` exist.
3. Open `src/components/DeadlineRow.jsx` — confirm props: `title`, `dueDate`,
   `daysLeft`, `tag`, `done`, `onToggle`, `onDelete`. **Not changed in M7.**
4. Open `src/data/itemStorage.js` — confirm `addItem`, `getAllItems`.
5. Open `src/data/itemModels.js` — confirm `createItem`, `ITEM_TYPES`,
   `ITEM_TIERS`.
6. The Anthropic API is available via fetch at `https://api.anthropic.com/v1/messages`.
   No API key handling needed in the component — the environment handles it.

---

## What Does NOT Change

- `tether_deadlines` storage key — deadlines keep their own storage
- `getDeadlines` / `saveDeadlines` imports — still used
- `useEffect` save block — still correct for deadlines
- `DeadlineRow.jsx` — not touched
- `computeDaysLeft` helper — kept as-is
- Active/completed sort logic — kept as-is
- Urgent styling (`daysLeft <= 3`) — kept, extended in M7

---

## Updated Deadline Shape

Add two new fields to the deadline object. Update `createDeadline` in
`src/data/models.js`:

```js
export function createDeadline({ title, dueDate, tag, itemId }) {
  return {
    id: uid(),
    title,
    dueDate,                    // "YYYY-MM-DD"
    tag: tag || null,
    done: false,
    itemId: itemId || null,     // NEW — ID of linked Item (if broken into project)
    createdAt: new Date().toISOString(),
  }
}
```

`itemId` links the deadline to a project Item in `tether_items`. When set,
the deadline and the project are connected — ticking the project done can
optionally mark the deadline done (V3 automation; for M7 just store the link).

---

## The AI Parsing Flow

### Overview
```
User types: "submit HAPS report by June 10"
         ↓
AI extracts: { title: "Submit HAPS report", dueDate: "2026-06-10" }
         ↓
AI asks: "Is this a single task or a project with steps?"
         ↓
  Single task → create deadline directly
  Project     → AI suggests milestones → user confirms → create deadline + Items
```

### State shape for Deadlines.jsx

```js
const [deadlines, setDeadlines]         = useState(() => getDeadlines())
const [showInput, setShowInput]         = useState(false)
const [naturalInput, setNaturalInput]   = useState('')
const [isParsing, setIsParsing]         = useState(false)
const [parsed, setParsed]              = useState(null)
  // parsed = { title, dueDate, tag } once AI has extracted it

const [classifyStep, setClassifyStep]   = useState(false)
  // true = show "task or project?" prompt

const [milestones, setMilestones]       = useState([])
  // AI-suggested milestones, shown for confirmation

const [isSuggesting, setIsSuggesting]   = useState(false)
  // true while AI is generating milestone suggestions
```

---

## Step 1 — Parse Natural Language Input

When user submits the natural text input, call the Anthropic API to extract
title and date.

### The parsing prompt

```js
async function parseDeadlineInput(text) {
  const today = new Date().toISOString().split('T')[0] // "YYYY-MM-DD"

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 200,
      messages: [{
        role: 'user',
        content: `Today is ${today}. Extract the deadline title and due date from this text.
Return ONLY a JSON object with no extra text, no markdown, no explanation:
{ "title": string, "dueDate": "YYYY-MM-DD" }

If no date is mentioned, set dueDate to null.
Capitalise the title properly.

Text: "${text}"`
      }]
    })
  })

  const data = await response.json()
  const raw = data.content?.[0]?.text || ''

  try {
    return JSON.parse(raw.trim())
  } catch {
    // Fallback — use the raw text as title, no date
    return { title: text.trim(), dueDate: null }
  }
}
```

### Handler

```js
async function handleParseSubmit() {
  if (!naturalInput.trim()) return
  setIsParsing(true)
  try {
    const result = await parseDeadlineInput(naturalInput)
    setParsed(result)
    setClassifyStep(true)
  } catch (e) {
    console.error('Parse failed:', e)
    // Fallback — treat raw input as title
    setParsed({ title: naturalInput.trim(), dueDate: null })
    setClassifyStep(true)
  } finally {
    setIsParsing(false)
  }
}
```

---

## Step 2 — Classify: Task or Project?

After parsing, show a classification prompt. This replaces the old input form
with a small decision UI:

```jsx
{classifyStep && parsed && (
  <div className="classify-sheet">
    <div className="classify-parsed">
      <span className="classify-title">"{parsed.title}"</span>
      {parsed.dueDate && (
        <span className="classify-date">
          due {formatDisplayDate(parsed.dueDate)}
        </span>
      )}
    </div>

    <p className="classify-question">Is this a single task or a project?</p>

    <div className="classify-options">
      <button
        className="classify-btn"
        onClick={() => handleCreateSingleTask()}
      >
        <span className="classify-btn-title">Single task</span>
        <span className="classify-btn-sub">Just add the deadline</span>
      </button>
      <button
        className="classify-btn"
        onClick={() => handleSuggestMilestones()}
      >
        <span className="classify-btn-title">Project with steps</span>
        <span className="classify-btn-sub">Break it into milestones</span>
      </button>
    </div>

    <button
      className="classify-cancel"
      onClick={() => {
        setClassifyStep(false)
        setParsed(null)
        setNaturalInput('')
      }}
    >
      Cancel
    </button>
  </div>
)}
```

---

## Step 3a — Single Task Path

```js
function handleCreateSingleTask() {
  if (!parsed) return
  const newDeadline = createDeadline({
    title: parsed.title,
    dueDate: parsed.dueDate,
    tag: null,
    itemId: null,
  })
  setDeadlines(prev => [...prev, newDeadline])
  resetFlow()
}
```

---

## Step 3b — Project Path: AI Milestone Suggestions

```js
async function handleSuggestMilestones() {
  if (!parsed) return
  setIsSuggesting(true)

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 400,
        messages: [{
          role: 'user',
          content: `Suggest 3-5 milestones for this project deadline.
Return ONLY a JSON array of strings with no extra text, no markdown:
["Milestone 1", "Milestone 2", "Milestone 3"]

Keep each milestone short (under 8 words), actionable, and ordered logically.

Project: "${parsed.title}"
Due: ${parsed.dueDate || 'no date set'}`
        }]
      })
    })

    const data = await response.json()
    const raw = data.content?.[0]?.text || '[]'

    try {
      const suggestions = JSON.parse(raw.trim())
      setMilestones(suggestions.map((text, i) => ({
        id: i,
        text,
        selected: true  // pre-selected by default
      })))
    } catch {
      setMilestones([])
    }
  } catch (e) {
    console.error('Milestone suggestion failed:', e)
    setMilestones([])
  } finally {
    setIsSuggesting(false)
  }
}
```

### Milestone confirmation UI

```jsx
{milestones.length > 0 && (
  <div className="milestone-confirm-sheet">
    <p className="milestone-confirm-label">Suggested milestones</p>
    <p className="milestone-confirm-sub">
      Deselect any you don't want
    </p>

    <div className="milestone-confirm-list">
      {milestones.map(m => (
        <div key={m.id} className="milestone-confirm-row">
          <input
            type="checkbox"
            checked={m.selected}
            onChange={() => setMilestones(prev =>
              prev.map(x => x.id === m.id ? { ...x, selected: !x.selected } : x)
            )}
          />
          <span>{m.text}</span>
        </div>
      ))}
    </div>

    <div className="classify-options">
      <button
        className="sheet-submit-btn"
        onClick={handleCreateProject}
      >
        Create project + deadline
      </button>
      <button
        className="classify-cancel"
        onClick={() => setMilestones([])}
      >
        Back
      </button>
    </div>
  </div>
)}
```

### Create project + deadline

```js
function handleCreateProject() {
  if (!parsed) return

  // Create project Item in tether_items
  const project = createItem({
    title: parsed.title,
    type: ITEM_TYPES.PROJECT,
    tier: null,
    dueDate: parsed.dueDate,
    parentId: null,
  })
  addItem(project)

  // Create selected milestones as child Items
  const selectedMilestones = milestones.filter(m => m.selected)
  selectedMilestones.forEach(m => {
    const milestone = createItem({
      title: m.text,
      type: ITEM_TYPES.MILESTONE,
      tier: null,
      parentId: project.id,
    })
    addItem(milestone)
    // Update project's childIds
    project.childIds.push(milestone.id)
  })
  // Save the updated project with childIds
  updateItem(project.id, { childIds: project.childIds })

  // Create deadline linked to the project
  const newDeadline = createDeadline({
    title: parsed.title,
    dueDate: parsed.dueDate,
    tag: null,
    itemId: project.id,
  })
  setDeadlines(prev => [...prev, newDeadline])

  resetFlow()
}
```

### Reset helper
```js
function resetFlow() {
  setNaturalInput('')
  setParsed(null)
  setClassifyStep(false)
  setMilestones([])
  setIsSuggesting(false)
  setShowInput(false)
}
```

---

## The New Input UI

Replace the old three-field form with a single text input. Use `InputSheet`
from M6 with no tags — just a plain text field. The AI handles the rest.

```jsx
<InputSheet
  open={showInput && !classifyStep && milestones.length === 0}
  onClose={() => {
    setShowInput(false)
    setNaturalInput('')
  }}
  onSubmit={(text) => {
    setNaturalInput(text)
    setShowInput(false)
    handleParseSubmit()  // kicks off AI parsing
  }}
  label="NEW DEADLINE"
  placeholder={'Submit report by June 10" or "finish project before Friday...'}
  submitLabel={isParsing ? 'Parsing...' : 'Parse'}
  showTags={false}
  showVoice={true}
/>
```

**Important:** `handleParseSubmit` needs the input value. Since `InputSheet`
calls `onSubmit(text)`, capture the text there:

```js
async function handleNaturalSubmit(text) {
  if (!text.trim()) return
  setIsParsing(true)
  setShowInput(false)
  try {
    const result = await parseDeadlineInput(text)
    setParsed(result)
    setClassifyStep(true)
  } catch {
    setParsed({ title: text.trim(), dueDate: null })
    setClassifyStep(true)
  } finally {
    setIsParsing(false)
  }
}
```

Wire `onSubmit={handleNaturalSubmit}` to `InputSheet`.

---

## Escalating Urgency Logic

The urgency system already exists partially — `isUrgent` fires at `daysLeft <= 3`.
M7 expands this to three tiers rendered in `DeadlineRow` via the `daysLeft`
value (no component changes needed — just pass the right badge class):

M7 adds a visual urgency tier system via CSS. Add to `index.css`:

```css
/* Tier 1 — approaching (≤ 7 days) */
.days-left-badge {
  font-size: var(--font-size-xs);
  padding: 2px 8px;
  border-radius: var(--radius-full);
  background: var(--surface-default);
  color: var(--text-muted);
  white-space: nowrap;
}

/* Tier 2 — urgent (≤ 3 days) */
.days-left-badge.urgent {
  background: #2e1a0e;
  color: #e09050;
}

/* Tier 3 — critical (≤ 1 day or overdue) */
.days-left-badge.critical {
  background: #2e0e0e;
  color: #f07070;
  animation: pulse-badge 2s infinite;
}

@keyframes pulse-badge {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.6; }
}
```

Update `computeDaysLeft` usage in `Deadlines.jsx` to pass the right class:

```jsx
// In the DeadlineRow render, compute urgency tier
function getUrgencyClass(daysLeft, done) {
  if (done || daysLeft === null) return ''
  if (daysLeft <= 1) return 'critical'
  if (daysLeft <= 3) return 'urgent'
  return ''
}
```

Pass `urgencyClass={getUrgencyClass(computeDaysLeft(deadline.dueDate), deadline.done)}`
as a prop to `DeadlineRow`, and update `DeadlineRow` to apply it:

```jsx
// In DeadlineRow — update days-left-badge className
<span className={`days-left-badge ${urgencyClass}`}>
  ...
</span>
```

This is the only change to `DeadlineRow` in M7.

---

## Loading States

The AI calls take 1-3 seconds. Show clear loading states so the user knows
something is happening:

```jsx
{isParsing && (
  <div className="ai-loading">
    <span className="ai-loading-dot" />
    <span className="ai-loading-dot" />
    <span className="ai-loading-dot" />
    <span className="ai-loading-text">Reading your deadline...</span>
  </div>
)}

{isSuggesting && (
  <div className="ai-loading">
    <span className="ai-loading-dot" />
    <span className="ai-loading-dot" />
    <span className="ai-loading-dot" />
    <span className="ai-loading-text">Suggesting milestones...</span>
  </div>
)}
```

```css
.ai-loading {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-md);
  color: var(--text-muted);
}

.ai-loading-text {
  font-size: var(--font-size-sm);
  color: var(--text-muted);
}

.ai-loading-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent);
  animation: dot-bounce 1.2s infinite;
}

.ai-loading-dot:nth-child(2) { animation-delay: 0.2s; }
.ai-loading-dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes dot-bounce {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
  40%           { transform: scale(1);   opacity: 1; }
}
```

---

## CSS: New Classes for Classify + Milestone UI

```css
.classify-sheet {
  background: var(--surface-raised);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: var(--space-md);
  margin-top: var(--space-md);
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.classify-parsed {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.classify-title {
  font-size: var(--font-size-md);
  color: var(--text-primary);
  font-style: italic;
}

.classify-date {
  font-size: var(--font-size-xs);
  color: var(--accent-text);
}

.classify-question {
  font-size: var(--font-size-sm);
  color: var(--text-muted);
  margin: 0;
}

.classify-options {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.classify-btn {
  background: var(--surface-default);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  padding: var(--space-sm) var(--space-md);
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 2px;
  transition: border-color var(--dur-fast);
  font-family: inherit;
}

.classify-btn:hover { border-color: var(--accent); }

.classify-btn-title {
  font-size: var(--font-size-sm);
  color: var(--text-primary);
  font-weight: 500;
}

.classify-btn-sub {
  font-size: var(--font-size-xs);
  color: var(--text-muted);
}

.classify-cancel {
  background: none;
  border: none;
  color: var(--text-ghost);
  font-size: var(--font-size-sm);
  cursor: pointer;
  font-family: inherit;
  padding: 0;
  text-align: center;
}

.milestone-confirm-sheet {
  background: var(--surface-raised);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: var(--space-md);
  margin-top: var(--space-md);
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.milestone-confirm-label {
  font-size: var(--font-size-sm);
  color: var(--text-primary);
  font-weight: 500;
  margin: 0;
}

.milestone-confirm-sub {
  font-size: var(--font-size-xs);
  color: var(--text-muted);
  margin: -8px 0 0;
}

.milestone-confirm-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.milestone-confirm-row {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.milestone-confirm-row input[type="checkbox"] {
  accent-color: var(--accent);
}
```

---

## M7 Completion Checklist

- [ ] `createDeadline` in `models.js` includes `itemId: null` default
- [ ] Old three-field form (title input + date picker + tag select) removed
- [ ] `InputSheet` wired with `showTags={false}`, `showVoice={true}`,
      `placeholder` hints at natural language
- [ ] Submitting text triggers AI parse — loading dots appear
- [ ] Parsed result shows title + date in classify sheet
- [ ] "Single task" path creates deadline directly, appears in list
- [ ] "Project with steps" path triggers milestone suggestion — loading dots
- [ ] Milestone suggestions appear as pre-selected checkboxes
- [ ] User can deselect milestones before confirming
- [ ] Confirming creates: project Item + milestone Items + linked deadline
- [ ] New project appears in Projects screen
- [ ] Linked deadline shows in Deadlines screen
- [ ] Three urgency tiers work: default / urgent (≤3 days) / critical (≤1 day)
- [ ] Critical badge pulses
- [ ] `DeadlineRow` receives and applies `urgencyClass` prop
- [ ] `npm run build` passes with no errors

**Manual smoke test:**
1. Tap "add deadline" → InputSheet opens
2. Type "finish Heimdal prototype by June 15" → tap Parse
3. Loading dots appear briefly
4. Classify sheet shows: "Finish Heimdal Prototype" · due Jun 15
5. Tap "Single task" → deadline appears in list with correct date
6. Add another: "build spider-man edit by next Friday"
7. Tap "Project with steps" → loading → 3-5 milestones appear
8. Deselect one → tap "Create project + deadline"
9. Deadline appears in Deadlines screen
10. Open Projects screen → new project is there with milestones
11. Set a deadline date within 1 day → badge pulses red
12. Set within 3 days → badge is amber

---

## What M7 Does NOT Do

- Does not auto-schedule work sessions before deadlines (V3)
- Does not send push notifications (V3 — requires service worker upgrade)
- Does not link deadline completion to project completion automatically (V3)
- Does not add AI re-scheduling when a session is missed (V3)

---

## V2 Is Complete After M7

After M7 is verified and committed, V2 is done.

The full V2 summary:
- M1: Unified Item data layer
- M2: Plan screen with auto-progress and nesting
- M3: Projects screen with convert-to-goal flow
- M4: Today screen with press-and-hold, from tag, rollover
- M5: Ideas conversion flow and voice input
- M6: Full UI overhaul and universal InputSheet
- M7: AI-powered deadline parsing and milestone suggestions

Next version is V3 — Smart Scheduling.
When ready, read: `TETHER_ROADMAP.md` V3 section and begin planning.
