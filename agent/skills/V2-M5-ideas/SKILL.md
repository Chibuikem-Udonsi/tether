---
name: tether-v2-m5-ideas-screen
description: >
  Upgrade the Tether Ideas screen for V2. Use this skill when implementing M5
  of the V2 roadmap — adding the idea-to-item conversion flow, converted idea
  state, conversion animation, and basic voice input via the Web Speech API.
  Trigger whenever work on Ideas.jsx, idea conversion, voice capture, or the
  IdeaItem component in Tether is mentioned.
---

# Tether V2 — M5: Ideas Conversion Flow

## What This Milestone Does

M5 is the only milestone where `tether_ideas` stays unchanged — ideas keep
their own storage key. What M5 adds is a conversion layer on top: each idea
can be promoted into a real Item (`tether_items`) with one tap. Converted
ideas show a distinct state so the history is preserved but the idea is
clearly "done". Voice input is also added — speak an idea instead of typing.

---

## Pre-flight: Read These First

1. Confirm M1–M4 are complete and committed.
2. Open `src/data/itemStorage.js` — confirm: `addItem`.
3. Open `src/data/itemModels.js` — confirm: `createItem`, `ITEM_TYPES`,
   `ITEM_TIERS`.
4. Open `src/components/IdeaItem.jsx` — confirm props: `text`, `createdAt`,
   `onDelete`. This component is extended in M5 (new props added) but its
   existing props and JSX are not removed.
5. Open `src/data/storage.js` — confirm `getIdeas` and `saveIdeas` still
   exist. Ideas keep their V1 storage key (`tether_ideas`) in V2.

---

## What Does NOT Change

- `tether_ideas` storage key — ideas are NOT migrated to `tether_items`
- `idea.text` field — no rename (unlike tasks/goals/projects)
- `getIdeas` / `saveIdeas` imports — still used in `Ideas.jsx`
- The `useEffect` save block — still correct for ideas (ideas don't use the
  new itemStorage pattern)
- `IdeaItem` existing props (`text`, `createdAt`, `onDelete`) — kept as-is

---

## V2 Idea Type (updated shape)

The Idea object gains two new fields. Existing ideas without them are treated
as `converted: false`:

```js
{
  id: string,
  text: string,
  createdAt: string,       // unchanged
  converted: boolean,      // NEW — true once converted to an Item
  convertedTo: string,     // NEW — id of the Item it became
}
```

Update `createIdea` in `src/data/models.js` to include these defaults:
```js
export function createIdea({ text }) {
  return {
    id: uid(),
    text,
    createdAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    }),
    converted: false,
    convertedTo: null,
  }
}
```

Check the existing `createIdea` — if it already sets `createdAt` differently,
preserve the existing format.

---

## Conversion Flow

When the user taps "Convert" on an idea:

1. A bottom sheet slides up with three options:
   - Monthly Goal
   - Weekly Goal
   - Project
2. User selects one
3. A new Item is created via `createItem()` with `sourceId: idea.id`
4. The idea is updated: `converted: true`, `convertedTo: item.id`
5. The idea card transitions to a "converted" visual state
6. The bottom sheet closes

### Conversion handler
```js
function handleConvert(idea, type) {
  // Create the Item
  const tier = type === 'monthly' ? ITEM_TIERS.MONTH
             : type === 'weekly'  ? ITEM_TIERS.WEEK
             : null  // project

  const itemType = type === 'project' ? ITEM_TYPES.PROJECT : ITEM_TYPES.GOAL

  const newItem = createItem({
    title: idea.text,
    type: itemType,
    tier,
    parentId: null,
    sourceId: idea.id,
  })

  addItem(newItem)

  // Mark idea as converted
  setIdeas(prev =>
    prev.map(i =>
      i.id === idea.id
        ? { ...i, converted: true, convertedTo: newItem.id }
        : i
    )
  )

  setConvertingIdea(null)
}
```

---

## State Shape for Ideas.jsx

```js
const [ideas, setIdeas]               = useState(() => getIdeas())
const [showInput, setShowInput]       = useState(false)
const [inputText, setInputText]       = useState('')
const [convertingIdea, setConvertingIdea] = useState(null) // idea object or null
const [isListening, setIsListening]   = useState(false)    // voice input active
```

`convertingIdea` drives the conversion sheet. When set, the sheet renders
with that idea's text shown as context.

---

## Conversion Sheet JSX

Rendered as a fixed bottom sheet when `convertingIdea` is set:

```jsx
{convertingIdea && (
  <div className="convert-overlay" onClick={() => setConvertingIdea(null)}>
    <div className="convert-sheet" onClick={e => e.stopPropagation()}>
      <div className="convert-sheet-header">
        <span className="convert-sheet-label">Convert idea to</span>
        <p className="convert-sheet-idea">"{convertingIdea.text}"</p>
      </div>
      <div className="convert-options">
        <button
          className="convert-option-btn"
          onClick={() => handleConvert(convertingIdea, 'monthly')}
        >
          <span className="convert-option-title">Monthly Goal</span>
          <span className="convert-option-sub">Appears in Plan → month tab</span>
        </button>
        <button
          className="convert-option-btn"
          onClick={() => handleConvert(convertingIdea, 'weekly')}
        >
          <span className="convert-option-title">Weekly Goal</span>
          <span className="convert-option-sub">Appears in Plan → week tab</span>
        </button>
        <button
          className="convert-option-btn"
          onClick={() => handleConvert(convertingIdea, 'project')}
        >
          <span className="convert-option-title">Project</span>
          <span className="convert-option-sub">Appears in Projects screen</span>
        </button>
      </div>
      <button
        className="convert-cancel"
        onClick={() => setConvertingIdea(null)}
      >
        Cancel
      </button>
    </div>
  </div>
)}
```

---

## IdeaItem — New Props

`IdeaItem` gains two new optional props. Existing props are untouched:

```jsx
// Updated signature
export default function IdeaItem({
  text,
  createdAt,
  onDelete,
  converted,       // NEW — boolean
  onConvert,       // NEW — callback to open conversion sheet
}) {
```

When `converted` is true:
- Hide the delete button
- Show a muted "→ converted" badge instead
- Disable the convert button (or hide it)

When `converted` is false:
- Show a small "convert →" button alongside the delete button

```jsx
<div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', flexShrink: 0 }}>
  {createdAt && <span className="idea-date">{createdAt}</span>}

  {converted ? (
    <span className="idea-converted-badge">→ converted</span>
  ) : (
    <>
      {onConvert && (
        <button
          className="idea-convert-btn"
          onClick={(e) => { e.stopPropagation(); onConvert(); }}
          title="Convert to goal or project"
        >
          convert →
        </button>
      )}
      {onDelete && (
        <button
          className="delete-btn"
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          title="Delete idea"
        >
          &times;
        </button>
      )}
    </>
  )}
</div>
```

### Updated call site in Ideas.jsx
```jsx
<IdeaItem
  key={idea.id}
  text={idea.text}
  createdAt={idea.createdAt}
  converted={idea.converted ?? false}
  onConvert={() => setConvertingIdea(idea)}
  onDelete={() => handleDelete(idea.id)}
/>
```

---

## Voice Input

Uses the Web Speech API — no library needed. Works on Chrome and most mobile
browsers. Degrades gracefully on unsupported browsers (button simply hidden).

### Feature detection
```js
const speechSupported = 'SpeechRecognition' in window ||
                        'webkitSpeechRecognition' in window
```

### Voice handler
```js
function handleVoiceInput() {
  const SpeechRecognition = window.SpeechRecognition ||
                            window.webkitSpeechRecognition
  if (!SpeechRecognition) return

  const recognition = new SpeechRecognition()
  recognition.lang = 'en-US'
  recognition.interimResults = false
  recognition.maxAlternatives = 1

  recognition.onstart = () => setIsListening(true)

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript
    setIsListening(false)
    // Auto-submit the transcribed idea directly
    if (transcript.trim()) {
      const newIdea = createIdea({ text: transcript.trim() })
      setIdeas(prev => [newIdea, ...prev])
    }
  }

  recognition.onerror = () => setIsListening(false)
  recognition.onend   = () => setIsListening(false)

  recognition.start()
}
```

### Voice button in JSX

Place alongside the `AddButton`, only rendered when `speechSupported` is true:

```jsx
<div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-md)' }}>
  <AddButton label="capture idea" onClick={() => setShowInput(true)} />
  {speechSupported && (
    <button
      className={`voice-btn ${isListening ? 'listening' : ''}`}
      onClick={handleVoiceInput}
      title="Speak an idea"
    >
      {isListening ? '● listening...' : '🎙'}
    </button>
  )}
</div>
```

---

## CSS: New Classes Needed

```css
/* Conversion overlay and sheet */
.convert-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: flex-end;
  z-index: 100;
}

.convert-sheet {
  background: var(--surface-raised);
  width: 100%;
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  padding: var(--space-lg);
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.convert-sheet-header {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.convert-sheet-label {
  font-size: var(--font-size-xs);
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.convert-sheet-idea {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  font-style: italic;
  margin: 0;
}

.convert-options {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.convert-option-btn {
  background: var(--surface-default);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  padding: var(--space-sm) var(--space-md);
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 2px;
  transition: border-color 0.15s;
}

.convert-option-btn:hover {
  border-color: var(--accent);
}

.convert-option-title {
  font-size: var(--font-size-sm);
  color: var(--text-primary);
  font-weight: 500;
}

.convert-option-sub {
  font-size: var(--font-size-xs);
  color: var(--text-muted);
}

.convert-cancel {
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: var(--font-size-sm);
  cursor: pointer;
  padding: var(--space-xs) 0;
  text-align: center;
}

/* IdeaItem — convert button */
.idea-convert-btn {
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: var(--font-size-xs);
  cursor: pointer;
  padding: 2px 6px;
  border-radius: var(--radius-sm);
  white-space: nowrap;
}

.idea-convert-btn:hover {
  color: var(--accent);
}

/* IdeaItem — converted badge */
.idea-converted-badge {
  font-size: var(--font-size-xs);
  color: var(--accent);
  opacity: 0.7;
  white-space: nowrap;
}

/* Voice input button */
.voice-btn {
  background: none;
  border: 1px solid var(--border-default);
  border-radius: var(--radius-sm);
  color: var(--text-muted);
  font-size: var(--font-size-sm);
  padding: 6px 10px;
  cursor: pointer;
  transition: border-color 0.15s, color 0.15s;
  white-space: nowrap;
}

.voice-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.voice-btn.listening {
  border-color: var(--accent);
  color: var(--accent);
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.5; }
}
```

---

## M5 Completion Checklist

- [ ] `createIdea` in `models.js` includes `converted: false` and
      `convertedTo: null` defaults
- [ ] `IdeaItem.jsx` accepts `converted` and `onConvert` props
- [ ] Unconverted ideas show "convert →" button
- [ ] Converted ideas show "→ converted" badge, no delete button
- [ ] Tapping "convert →" opens the conversion sheet
- [ ] Selecting Monthly Goal creates an Item with `type: "goal"`,
      `tier: "month"` and appears in Plan month tab
- [ ] Selecting Weekly Goal creates an Item with `type: "goal"`,
      `tier: "week"` and appears in Plan week tab
- [ ] Selecting Project creates an Item with `type: "project"`, `tier: null`
      and appears in Projects screen
- [ ] Converted idea has `converted: true` and `convertedTo: item.id`
- [ ] `sourceId` on the created Item matches the idea's id
- [ ] Voice button appears (on supported browsers)
- [ ] Speaking an idea transcribes and adds it to the list
- [ ] Voice button shows "listening" animation while active
- [ ] `npm run build` passes with no errors
- [ ] Existing ideas (without `converted` field) render correctly —
      `idea.converted ?? false` guards against undefined

**Manual smoke test:**
1. Ideas screen loads — existing ideas show correctly
2. Add a new idea via text — appears at top, persists on refresh
3. Tap "convert →" on an idea — sheet slides up with three options
4. Select "Monthly Goal" — sheet closes, idea shows "→ converted" badge
5. Open Plan → month tab — converted idea appears as a goal
6. Tap "convert →" on another idea → select "Project" → appears in Projects
7. Voice button visible → tap → speak an idea → transcribed and added
8. Converted ideas cannot be deleted

---

## What M5 Does NOT Do

- Does not add conversion animation (the architecture doc mentions this as
  a nice-to-have; defer to M6 UI overhaul where animations are added globally)
- Does not add AI milestone suggestions on conversion (V4)
- Does not migrate `tether_ideas` to `tether_items`

---

## Next: M6 — UI Overhaul

After M5 is verified, M6 applies the modern AI app aesthetic across all
screens — micro-animations, richer headers, satisfying add interactions.
Resume by reading: `.agent/skills/V2-M6-ui/SKILL.md`
