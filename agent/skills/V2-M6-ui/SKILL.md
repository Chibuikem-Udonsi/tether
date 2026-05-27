---
name: tether-v2-m6-ui-overhaul
description: >
  UI overhaul for Tether V2. Use this skill when implementing M6 — applying
  the modern AI app aesthetic across all screens, building the universal
  InputSheet bottom sheet component with tag chips and voice input, upgrading
  cards, headers, tabs, progress bars, nav bar, and adding micro-animations.
  Trigger whenever work on Tether's visual design, InputSheet, animations,
  or CSS overhaul is mentioned. Use Claude Opus for this milestone.
---

# Tether V2 — M6: UI Overhaul

## Recommended Model
**Use Claude Opus.** This milestone is almost entirely aesthetic judgment —
spacing, timing curves, color layering, animation feel. Opus makes better
design decisions at the micro level than Sonnet.

---

## What This Milestone Does

M6 applies a cohesive visual upgrade across every screen and component.
No data layer changes. No new features. Pure UI.

The target aesthetic: Linear meets Notion AI. Minimal but alive. Dark,
layered surfaces. Satisfying interactions. Nothing feels like a wireframe.

---

## Pre-flight: Read These First

1. Confirm M1–M5 are complete and committed.
2. Read `src/index.css` in full — understand every existing CSS variable
   before adding or changing anything.
3. Note every existing class name in use across all screen and component
   files. M6 extends — it does not rename or remove existing classes unless
   explicitly stated.
4. Check which screens currently import and use the old `showInput` inline
   input row pattern — these all get replaced by `InputSheet`.

---

## Design Tokens — CSS Variable Updates

Update these in `:root` in `index.css`. Add new ones, adjust existing ones.
Do not remove variables that existing components reference.

```css
:root {
  /* Surfaces — layered dark */
  --bg-primary:       #0e0e0f;   /* page background */
  --surface-default:  #16161a;   /* cards */
  --surface-raised:   #18181c;   /* sheets, modals */
  --surface-hover:    #1e1e24;   /* hover state on interactive surfaces */

  /* Borders */
  --border-subtle:    #1c1c20;   /* dividers */
  --border-default:   #22222a;   /* card borders */
  --border-active:    #2a2a34;   /* focused/active borders */

  /* Text */
  --text-primary:     #f0eeea;   /* headings, active labels */
  --text-secondary:   #ccc9c2;   /* body, card text */
  --text-muted:       #5a5a62;   /* subtitles, placeholders */
  --text-ghost:       #3a3a42;   /* inactive nav, empty states */

  /* Accent */
  --accent:           #4a7c3f;   /* green — primary action */
  --accent-dim:       #1f2e1e;   /* green background tint */
  --accent-border:    #2a4a2a;   /* green border tint */
  --accent-text:      #6ab06a;   /* green text on dark */

  /* Tag colors */
  --tag-project-bg:   #1a2e1a;  --tag-project-text: #6ab06a;
  --tag-study-bg:     #1a1e2e;  --tag-study-text:   #6a8ae0;
  --tag-errand-bg:    #2e1a1a;  --tag-errand-text:  #e07a6a;
  --tag-family-bg:    #2e2818;  --tag-family-text:  #c09050;
  --tag-media-bg:     #1a1a2e;  --tag-media-text:   #7a6ae0;

  /* Radii */
  --radius-sm:   6px;
  --radius-md:   10px;
  --radius-lg:   16px;
  --radius-xl:   20px;
  --radius-full: 9999px;

  /* Spacing */
  --space-xs:  4px;
  --space-sm:  8px;
  --space-md:  16px;
  --space-lg:  24px;

  /* Typography */
  --font-size-xs:  11px;
  --font-size-sm:  13px;
  --font-size-md:  15px;
  --font-size-lg:  24px;

  /* Motion */
  --ease-out:    cubic-bezier(0.16, 1, 0.3, 1);
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --dur-fast:    120ms;
  --dur-mid:     220ms;
  --dur-slow:    350ms;
}
```

---

## Screen Headers

Every screen header gets this treatment:

```css
.screen-header {
  padding: 28px var(--space-md) 14px;
}

.screen-title {
  font-size: var(--font-size-lg);
  font-weight: 500;
  color: var(--text-primary);
  letter-spacing: -0.5px;
  margin: 0 0 2px;
  line-height: 1.2;
}

.screen-subtitle {
  font-size: var(--font-size-xs);
  color: var(--text-muted);
  letter-spacing: 0.02em;
  margin: 0;
}

/* Thin divider below every header */
.screen-header::after {
  content: '';
  display: block;
  height: 1px;
  background: var(--border-subtle);
  margin: 14px calc(-1 * var(--space-md)) 0;
}
```

---

## Cards

### Task card
```css
.task-card {
  background: var(--surface-default);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  padding: 12px 14px;
  margin-bottom: var(--space-sm);
  display: flex;
  align-items: center;
  gap: 10px;
  transition: border-color var(--dur-fast) var(--ease-out);
}

.task-card:active {
  border-color: var(--border-active);
}

.task-card.done {
  opacity: 0.5;
}
```

### Checkbox — replace native input with custom circle
```css
.task-checkbox-container {
  position: relative;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.task-checkbox {
  position: absolute;
  opacity: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
  margin: 0;
}

.custom-checkbox {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 1.5px solid var(--border-active);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background var(--dur-fast) var(--ease-out),
              border-color var(--dur-fast) var(--ease-out);
  pointer-events: none;
}

.custom-checkbox.checked {
  background: var(--accent);
  border-color: var(--accent);
}
```

### Goal card
```css
.goal-card {
  background: var(--surface-default);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  padding: 14px var(--space-md);
  margin-bottom: var(--space-sm);
}

.goal-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-sm);
}

.goal-card-title {
  font-size: 14px;
  color: var(--text-secondary);
}

.goal-card-pct {
  font-size: var(--font-size-xs);
  color: var(--accent-text);
  font-variant-numeric: tabular-nums;
}
```

### Progress bar — thinner, cleaner
```css
.progress-bar-track {
  height: 3px;
  background: var(--border-subtle);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.progress-bar-fill {
  height: 100%;
  background: var(--accent);
  border-radius: var(--radius-full);
  transition: width var(--dur-mid) var(--ease-out);
}
```

Update `ProgressBar.jsx` to use these class names if it currently uses
inline styles for the track/fill.

### Project card
```css
.project-card {
  background: var(--surface-default);
  border: 1px solid var(--border-default);
  border-left-width: 2.5px;  /* coloured accent stripe — colour set inline */
  border-radius: var(--radius-md);
  padding: 12px var(--space-md);
  margin-bottom: var(--space-sm);
  cursor: pointer;
  transition: border-color var(--dur-fast) var(--ease-out);
}
```

---

## Tab Switcher — Pill Style

Replace the underline tab with a pill tab:

```css
.tab-container {
  display: flex;
  gap: 4px;
  padding: var(--space-md) var(--space-md) 0;
}

.tab-btn {
  font-size: var(--font-size-sm);
  padding: 6px 16px;
  border-radius: var(--radius-full);
  border: none;
  cursor: pointer;
  font-family: inherit;
  transition: background var(--dur-fast) var(--ease-out),
              color var(--dur-fast) var(--ease-out);
}

.tab-btn.active {
  background: var(--text-primary);
  color: var(--bg-primary);
  font-weight: 500;
}

.tab-btn:not(.active) {
  background: transparent;
  color: var(--text-ghost);
}
```

---

## Bottom Navigation

```css
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 430px;   /* matches phone bezel width */
  background: var(--bg-primary);
  border-top: 1px solid var(--border-subtle);
  display: flex;
  height: 64px;
  z-index: 50;
}

.nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  cursor: pointer;
}

.nav-icon {
  font-size: 20px;
  color: var(--text-ghost);
  transition: color var(--dur-fast) var(--ease-out);
}

.nav-icon.active { color: var(--text-primary); }

.nav-label {
  font-size: 10px;
  color: var(--text-ghost);
  transition: color var(--dur-fast) var(--ease-out);
}

.nav-label.active { color: var(--text-primary); }
```

---

## Empty States

Replace the plain "Nothing here yet" text with something that has presence:

```css
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px var(--space-md);
  gap: var(--space-sm);
}

.empty-state-icon {
  font-size: 28px;
  opacity: 0.15;
  margin-bottom: 4px;
}

.empty-state-text {
  font-size: var(--font-size-sm);
  color: var(--text-ghost);
  text-align: center;
  line-height: 1.5;
}
```

Each screen gets a contextual icon and message:
- Today: `☀️` · "Nothing scheduled. Add a task or pull from a goal."
- Plan: `◎` · "No goals set for this week."
- Projects: `⬡` · "No projects yet."
- Ideas: `·` · "No ideas captured yet."
- Deadlines: `⧗` · "Nothing coming up."

---

## The Universal InputSheet Component

This is the centrepiece of M6. Build it as a reusable component at
`src/components/InputSheet.jsx`.

Every screen that currently has an inline `showInput` row gets this instead.
The old `input-row` divs are removed from all screens.

### Props
```jsx
<InputSheet
  open={boolean}             // controlled visibility
  onClose={() => void}       // called on cancel or backdrop tap
  onSubmit={(value, tag) => void}  // called with text + selected tag
  label={string}             // e.g. "NEW TASK", "CAPTURE IDEA"
  placeholder={string}       // e.g. "What needs doing..."
  submitLabel={string}       // e.g. "Add task", "Capture"
  showTags={boolean}         // whether to show tag chips (default false)
  multiline={boolean}        // taller input for ideas (default false)
  showVoice={boolean}        // show voice input button (default true)
/>
```

### Component structure
```jsx
import { useState, useRef, useEffect } from 'react'

const TAGS = ['project', 'study', 'errand', 'family', 'media']

const TAG_COLORS = {
  project: 'chip-green',
  study:   'chip-blue',
  errand:  'chip-red',
  family:  'chip-amber',
  media:   'chip-purple',
}

export default function InputSheet({
  open, onClose, onSubmit,
  label, placeholder, submitLabel,
  showTags = false,
  multiline = false,
  showVoice = true,
}) {
  const [value, setValue]       = useState('')
  const [selectedTag, setSelectedTag] = useState(null)
  const [isListening, setIsListening] = useState(false)
  const inputRef = useRef(null)

  // Auto-focus when sheet opens
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100)
      setValue('')
      setSelectedTag(null)
    }
  }, [open])

  function handleSubmit() {
    if (!value.trim()) return
    onSubmit(value.trim(), selectedTag)
    setValue('')
    setSelectedTag(null)
    onClose()
  }

  function handleVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return
    const r = new SR()
    r.lang = 'en-US'
    r.interimResults = false
    r.onstart  = () => setIsListening(true)
    r.onend    = () => setIsListening(false)
    r.onerror  = () => setIsListening(false)
    r.onresult = (e) => {
      const transcript = e.results[0][0].transcript
      setValue(prev => prev ? prev + ' ' + transcript : transcript)
    }
    r.start()
  }

  const speechSupported = typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)

  if (!open) return null

  return (
    <div
      className="sheet-backdrop"
      onClick={onClose}
    >
      <div
        className="input-sheet"
        onClick={e => e.stopPropagation()}
      >
        <div className="sheet-handle" />

        {label && <p className="sheet-label">{label}</p>}

        {multiline ? (
          <textarea
            ref={inputRef}
            className="sheet-textarea"
            placeholder={placeholder}
            value={value}
            onChange={e => setValue(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Escape') onClose()
            }}
            rows={3}
          />
        ) : (
          <input
            ref={inputRef}
            className="sheet-input-field"
            placeholder={placeholder}
            value={value}
            onChange={e => setValue(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleSubmit()
              if (e.key === 'Escape') onClose()
            }}
          />
        )}

        {showTags && (
          <div className="chips-row">
            {TAGS.map(tag => (
              <button
                key={tag}
                className={`chip ${selectedTag === tag ? TAG_COLORS[tag] + ' selected' : ''}`}
                onClick={() => setSelectedTag(prev => prev === tag ? null : tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {showVoice && speechSupported && (
          <div className="sheet-voice-row">
            <button
              className={`voice-btn ${isListening ? 'listening' : ''}`}
              onClick={handleVoice}
            >
              <span className="voice-dot" />
              {isListening ? 'listening...' : 'speak instead'}
            </button>
            {multiline && (
              <span className="char-count">{value.length} / 280</span>
            )}
          </div>
        )}

        <div className="sheet-actions">
          <button className="sheet-cancel-btn" onClick={onClose}>✕</button>
          <button
            className="sheet-submit-btn"
            onClick={handleSubmit}
            disabled={!value.trim()}
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
```

### InputSheet CSS
```css
.sheet-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: flex-end;
  z-index: 80;
  animation: fade-in var(--dur-fast) var(--ease-out);
}

.input-sheet {
  width: 100%;
  background: var(--surface-raised);
  border-radius: var(--radius-xl) var(--radius-xl) 0 0;
  border-top: 1px solid var(--border-default);
  padding: 0 var(--space-md) max(var(--space-md), env(safe-area-inset-bottom));
  animation: slide-up var(--dur-slow) var(--ease-out);
}

@keyframes slide-up {
  from { transform: translateY(100%); }
  to   { transform: translateY(0); }
}

@keyframes fade-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}

.sheet-handle {
  width: 32px;
  height: 3px;
  background: var(--border-active);
  border-radius: var(--radius-full);
  margin: 10px auto 16px;
}

.sheet-label {
  font-size: 10px;
  color: var(--text-ghost);
  letter-spacing: 0.08em;
  margin: 0 0 8px;
}

.sheet-input-field {
  width: 100%;
  background: var(--bg-primary);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  padding: 12px 14px;
  font-size: var(--font-size-md);
  color: var(--text-primary);
  font-family: inherit;
  box-sizing: border-box;
  outline: none;
  transition: border-color var(--dur-fast) var(--ease-out);
}

.sheet-input-field:focus {
  border-color: var(--accent);
}

.sheet-input-field::placeholder {
  color: var(--text-ghost);
}

.sheet-textarea {
  width: 100%;
  background: var(--bg-primary);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  padding: 12px 14px;
  font-size: var(--font-size-md);
  color: var(--text-primary);
  font-family: inherit;
  box-sizing: border-box;
  outline: none;
  resize: none;
  transition: border-color var(--dur-fast) var(--ease-out);
  line-height: 1.5;
}

.sheet-textarea:focus {
  border-color: var(--accent);
}

.sheet-textarea::placeholder {
  color: var(--text-ghost);
}

/* Tag chips */
.chips-row {
  display: flex;
  gap: 6px;
  margin-top: var(--space-sm);
  flex-wrap: wrap;
}

.chip {
  font-size: var(--font-size-xs);
  padding: 5px 12px;
  border-radius: var(--radius-full);
  border: 1px solid var(--border-default);
  color: var(--text-ghost);
  background: transparent;
  cursor: pointer;
  font-family: inherit;
  transition: background var(--dur-fast), border-color var(--dur-fast),
              color var(--dur-fast);
}

.chip.chip-green.selected  { background: var(--tag-project-bg); border-color: var(--accent-border); color: var(--tag-project-text); }
.chip.chip-blue.selected   { background: var(--tag-study-bg);   border-color: #2a2a4a; color: var(--tag-study-text); }
.chip.chip-red.selected    { background: var(--tag-errand-bg);  border-color: #4a2a2a; color: var(--tag-errand-text); }
.chip.chip-amber.selected  { background: var(--tag-family-bg);  border-color: #4a3820; color: var(--tag-family-text); }
.chip.chip-purple.selected { background: var(--tag-media-bg);   border-color: #2a2a4a; color: var(--tag-media-text); }

/* Voice row */
.sheet-voice-row {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-top: var(--space-sm);
}

.voice-btn {
  background: var(--surface-default);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-sm);
  padding: 7px 12px;
  font-size: var(--font-size-xs);
  color: var(--text-muted);
  font-family: inherit;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: border-color var(--dur-fast), color var(--dur-fast);
}

.voice-btn:hover { border-color: var(--accent); color: var(--accent-text); }

.voice-btn.listening {
  border-color: var(--accent);
  color: var(--accent-text);
}

.voice-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  flex-shrink: 0;
}

.voice-btn.listening .voice-dot {
  animation: pulse-dot 1s infinite;
}

@keyframes pulse-dot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50%       { opacity: 0.4; transform: scale(0.7); }
}

.char-count {
  font-size: var(--font-size-xs);
  color: var(--text-ghost);
  margin-left: auto;
}

/* Actions */
.sheet-actions {
  display: flex;
  gap: var(--space-sm);
  margin-top: var(--space-md);
  padding-bottom: var(--space-sm);
}

.sheet-cancel-btn {
  background: transparent;
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  padding: 12px 16px;
  font-size: 14px;
  color: var(--text-ghost);
  font-family: inherit;
  cursor: pointer;
  transition: border-color var(--dur-fast), color var(--dur-fast);
}

.sheet-cancel-btn:hover {
  border-color: var(--border-active);
  color: var(--text-muted);
}

.sheet-submit-btn {
  flex: 1;
  background: var(--text-primary);
  color: var(--bg-primary);
  border: none;
  border-radius: var(--radius-md);
  padding: 12px;
  font-size: 14px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  transition: opacity var(--dur-fast);
}

.sheet-submit-btn:disabled {
  opacity: 0.3;
  cursor: default;
}
```

---

## Wiring InputSheet Into Each Screen

For every screen, remove the old `showInput` inline row and replace with:

### Today.jsx
```jsx
import InputSheet from '../components/InputSheet.jsx'

<InputSheet
  open={showInput}
  onClose={() => setShowInput(false)}
  onSubmit={(text, tag) => {
    addItem(createItem({
      title: text,
      type: ITEM_TYPES.TASK,
      tier: ITEM_TIERS.DAY,
      date: todayStr(),
      tag: tag || null,
      parentId: null,
    }))
    syncItems()
  }}
  label="NEW TASK"
  placeholder="What needs doing..."
  submitLabel="Add task"
  showTags={true}
  showVoice={true}
/>
```

### Plan.jsx
```jsx
<InputSheet
  open={showInput}
  onClose={() => setShowInput(false)}
  onSubmit={(text) => {
    addItem(createItem({
      title: text,
      type: ITEM_TYPES.GOAL,
      tier: activeTab === 'week' ? ITEM_TIERS.WEEK : ITEM_TIERS.MONTH,
      parentId: null,
    }))
    syncItems()
  }}
  label={activeTab === 'week' ? 'NEW WEEKLY GOAL' : 'NEW MONTHLY GOAL'}
  placeholder={activeTab === 'week' ? 'What do you want to achieve this week...' : 'What do you want to achieve this month...'}
  submitLabel="Add goal"
  showTags={false}
  showVoice={true}
/>
```

### Projects.jsx
```jsx
<InputSheet
  open={showInput}
  onClose={() => setShowInput(false)}
  onSubmit={(text, tag) => {
    addItem(createItem({
      title: text,
      type: ITEM_TYPES.PROJECT,
      tier: null,
      tag: tag || null,
      parentId: null,
    }))
    syncItems()
  }}
  label="NEW PROJECT"
  placeholder="Project name..."
  submitLabel="Add project"
  showTags={true}
  showVoice={true}
/>
```

### Ideas.jsx
```jsx
<InputSheet
  open={showInput}
  onClose={() => setShowInput(false)}
  onSubmit={(text) => {
    const newIdea = createIdea({ text })
    setIdeas(prev => [newIdea, ...prev])
  }}
  label="CAPTURE IDEA"
  placeholder="What's the spark..."
  submitLabel="Capture"
  showTags={false}
  multiline={true}
  showVoice={true}
/>
```

For each screen, also remove:
- The `inputText`, `inputTag`, `inputName` local state (these move inside
  `InputSheet`)
- The `input-row` div and its children
- The `<select>` tag dropdown
- The inline `<input>` and confirm button

Keep `showInput` state in the parent — `InputSheet` is controlled from
outside via the `open` prop.

---

## AddButton — Updated Style

The dashed add button stays but gets a visual refinement:

```css
.add-button {
  width: 100%;
  background: transparent;
  border: 1px dashed var(--border-active);
  border-radius: var(--radius-md);
  padding: 11px var(--space-md);
  font-size: var(--font-size-sm);
  color: var(--text-ghost);
  font-family: inherit;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-top: var(--space-sm);
  transition: border-color var(--dur-fast), color var(--dur-fast);
}

.add-button:hover {
  border-color: var(--accent);
  color: var(--accent-text);
}

.add-button-icon {
  font-size: 16px;
  color: inherit;
  line-height: 1;
}
```

---

## Micro-animations

Add these globally — they apply to interactive elements across all screens:

```css
/* Card press feedback */
.task-card,
.goal-card,
.project-card,
.idea-item {
  transition: transform var(--dur-fast) var(--ease-out),
              border-color var(--dur-fast) var(--ease-out);
}

.task-card:active,
.goal-card:active,
.project-card:active {
  transform: scale(0.985);
}

/* Checkbox tick animation */
.custom-checkbox.checked {
  animation: pop var(--dur-fast) var(--ease-spring);
}

@keyframes pop {
  0%   { transform: scale(0.8); }
  100% { transform: scale(1); }
}

/* New item entrance */
.task-card,
.goal-card,
.project-card,
.idea-item {
  animation: item-enter var(--dur-mid) var(--ease-out) both;
}

@keyframes item-enter {
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: translateY(0); }
}
```

**Important:** The item-enter animation will fire on every render if applied
globally to all cards. To prevent this, apply it only to newly added items.
Use a `data-new="true"` attribute on the item that was just added, remove it
after the animation completes, and scope the animation rule to
`[data-new="true"]`.

---

## M6 Completion Checklist

- [ ] CSS variables updated across all tokens
- [ ] Screen headers have larger title, muted subtitle, thin divider
- [ ] Task cards use `--surface-default` background, 1px border, circular checkbox
- [ ] Goal cards have 3px thin progress bar with animated fill
- [ ] Project cards have 2.5px coloured left border, `--surface-default` bg
- [ ] Tab switcher is pill style — filled white active, ghost inactive
- [ ] Bottom nav has correct sizing, thin top border, active state is white
- [ ] Empty states have icon + contextual message
- [ ] `InputSheet.jsx` component exists with all props
- [ ] Voice input works in InputSheet — tap "speak instead" → transcribes
- [ ] Tag chips appear for Today, Projects — coloured on selection
- [ ] Sheet slides up with animation, backdrop fades in
- [ ] All screens wired to InputSheet — old inline input rows removed
- [ ] AddButton uses updated dashed style with hover state
- [ ] Card press feedback (scale 0.985) works on touch
- [ ] Checkbox tick has pop animation
- [ ] `npm run build` passes with no errors
- [ ] No regressions on M2–M5 functionality

**Visual check — open every screen and confirm:**
1. Header feels weighted and intentional
2. Empty state has icon and message, not just text
3. Tap AddButton → sheet slides up smoothly
4. Type in sheet → submit → sheet closes, item appears with entrance animation
5. Tap a tag chip → fills with colour
6. Tap "speak instead" → mic activates, transcribes into input field
7. Tap a task checkbox → pop animation, card fades to done state
8. Tab switcher feels like pills not underlines
9. Nav bar active item is clearly white, others are ghost

---

## What M6 Does NOT Do

- Does not add AI text structuring (V4 — needs Anthropic API)
- Does not add notification-based end-of-day trigger (V3)
- Does not change data layer or storage

---

## Next: M7 — Deadlines Upgrade

After M6 is verified, M7 upgrades the Deadlines screen with plain text
natural language input (AI-parsed), links deadlines to Items, and adds
escalating notification logic.
Resume by reading: `.agent/skills/V2-M7-deadlines/SKILL.md`
