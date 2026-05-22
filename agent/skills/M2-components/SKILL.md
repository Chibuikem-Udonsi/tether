# M2 Skill File — UI Components

> Read CLAUDE.md and PROJECT.md first, then this file.
> Do not begin building until all three are read.
> A screenshot of the target UI has been provided — match it exactly.

---

## What M2 Covers

M2 builds every reusable UI component in the app. By the end of this milestone you will have:
- All visual building blocks built and styled
- Every screen populated with mock data using those components
- The app looking exactly like the mockup screenshot provided
- No real data yet — everything is hardcoded placeholder content

M2 is complete when the app visually matches the mockup screenshot across all five screens.

---

## What M2 Does NOT Cover

- Any localStorage or real data → M3
- Any interactivity (checkbox toggling, adding tasks, deleting) → M4
- PWA setup → M5
- Routing or screen logic beyond what M1 built → M4

If you find yourself writing a useState for real data or touching storage.js, stop. You are out of scope.

---

## Design Reference

A screenshot of the target UI has been attached to this session. Study it carefully before building anything. Every component must match:
- Dark background (#0f0f0f)
- Card background (#222222)
- Subtle borders (#2a2a2a)
- Color-coded tag pills
- Thin progress bars (4px)
- Muted secondary text
- Generous padding and spacing
- Clean minimal aesthetic — nothing loud or decorative

---

## Tasks

### M2-T1: Build TaskCard.jsx

Location: `src/components/TaskCard.jsx`

A task card displays a single task in the Today screen. It has:
- A checkbox (unchecked or checked state, visual only for now)
- Task text (strikethrough + muted when done)
- A tag pill (color-coded by category)
- A timestamp (shown only when done, e.g. "done at 2:34 pm")
- A "rolled" badge (shown when the task was carried over from yesterday)

Props:
```jsx
{
  text: string,
  done: boolean,
  tag: string,          // "project" | "study" | "errand" | "family" | "media"
  doneAt: string,       // e.g. "2:34 pm" — only shown when done
  rolledOver: boolean   // shows amber "rolled" badge
}
```

CSS classes needed:
```css
.task-card { }
.task-card.done .task-text { }   /* strikethrough, muted */
.task-checkbox { }
.task-text { }
.task-meta { }                   /* right side: tag + timestamp */
.rolled-badge { }                /* amber pill */
```

---

### M2-T2: Build Tag.jsx and ProgressBar.jsx

**Tag.jsx** — a color-coded pill label.

Props: `{ label: string }` where label is one of: project, study, errand, family, media.

Map each label to its CSS variable pair:
```jsx
const tagStyles = {
  project: { bg: 'var(--tag-project-bg)', color: 'var(--tag-project-text)' },
  study:   { bg: 'var(--tag-study-bg)',   color: 'var(--tag-study-text)'   },
  errand:  { bg: 'var(--tag-errand-bg)',  color: 'var(--tag-errand-text)'  },
  family:  { bg: 'var(--tag-family-bg)',  color: 'var(--tag-family-text)'  },
  media:   { bg: 'var(--tag-media-bg)',   color: 'var(--tag-media-text)'   },
};
```

**ProgressBar.jsx** — a thin horizontal progress bar.

Props: `{ value: number }` where value is 0–100.

```css
.progress-bar {
  height: 4px;
  background: var(--border-subtle);
  border-radius: var(--radius-pill);
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: var(--accent);
  border-radius: var(--radius-pill);
  transition: width 0.3s ease;
}
```

---

### M2-T3: Build AddButton.jsx and input row pattern

**AddButton.jsx** — a dashed border button used to add new items.

Props: `{ label: string, onClick: fn }`

```css
.add-button {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  width: 100%;
  padding: var(--space-sm) var(--space-md);
  background: none;
  border: 1.5px dashed var(--border-default);
  border-radius: var(--radius-md);
  color: var(--text-muted);
  font-size: var(--font-size-sm);
  cursor: pointer;
  transition: border-color 0.15s, color 0.15s;
}
.add-button:hover {
  border-color: var(--accent);
  color: var(--accent);
}
```

The add button is subtle — dashed, muted, not a loud CTA.

---

### M2-T4: Build ProjectCard.jsx

Location: `src/components/ProjectCard.jsx`

Displays a project in the Projects list screen.

Props:
```jsx
{
  name: string,
  color: string,       // tag color key
  nextMilestone: string  // text of the current/next milestone
}
```

Shows:
- Project name (bold)
- Color accent on the left border or dot
- "next → [milestone text]" in muted text below

```css
.project-card {
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: var(--space-md);
  margin-bottom: var(--space-sm);
}
.project-card-name { }
.project-card-next { }   /* muted, smaller */
```

---

### M2-T5: Build MilestoneCard.jsx

Location: `src/components/MilestoneCard.jsx`

Displays a single milestone inside a project's detail view.

Props:
```jsx
{
  title: string,
  done: boolean,
  current: boolean,    // highlighted as the active milestone
  tasks: [{ id, text, done }]
}
```

Shows:
- Milestone title with a checkmark or circle indicator
- Highlighted border/background if `current` is true
- List of tasks underneath, each with a checkbox (visual only)

---

### M2-T6: Build IdeaItem.jsx

Location: `src/components/IdeaItem.jsx`

A single idea entry in the Ideas screen.

Props:
```jsx
{
  text: string,
  createdAt: string    // e.g. "May 21"
}
```

Shows:
- A small colored dot (use --accent)
- Idea text
- Muted date on the right

---

### M2-T7: Build DeadlineRow.jsx

Location: `src/components/DeadlineRow.jsx`

A single deadline entry in the Deadlines screen.

Props:
```jsx
{
  title: string,
  dueDate: string,     // e.g. "May 26"
  daysLeft: number,
  tag: string,
  done: boolean
}
```

Shows:
- Due date on the left (muted, small)
- Title (main text)
- Days left badge — urgent styling (red) if daysLeft ≤ 3, normal otherwise
- Tag pill on the right

---

### M2-T8: Populate screens with mock data

Wire all components into their screens using hardcoded mock data. No real data, no localStorage. Just make it look alive and match the screenshot.

**Today.jsx** mock data:
- 1 completed task with timestamp
- 2 unchecked tasks (one with project tag, one with study tag)
- 1 rolled-over task (errand tag)
- 1 unchecked micro task
- AddButton at the bottom

**Plan.jsx** mock data:
- Week tab and Month tab (use simple state to toggle between them)
- 2 weekly goals with progress bars at different values
- 2 monthly goals with progress bars
- AddButton at the bottom of each tab

**Projects.jsx** mock data:
- 4 project cards: Heimdal, HAPS, Kamsi app, Mum's design
- Each with a nextMilestone preview
- AddButton at the bottom

**Ideas.jsx** mock data:
- 4 idea items with varied text
- AddButton at the bottom

**Deadlines.jsx** mock data:
- 4 deadline rows sorted by soonest first
- One urgent (≤3 days), others normal
- AddButton at the bottom

---

## SVG Icons (replace emoji placeholders from M1)

Replace the emoji icons in BottomNav.jsx with clean inline SVG icons. Use simple, thin-stroke outline icons that match the minimal aesthetic. Suggested icons:

- Today → sun icon
- Plan → calendar icon
- Projects → folder icon
- Ideas → lightbulb icon
- Deadlines → clock icon

Keep strokes at 1.5px, no fills, color inherits from the nav-item color.

---

## File Structure After M2

```
src/
  components/
    BottomNav.jsx       ← updated with SVG icons
    TaskCard.jsx        ← new
    Tag.jsx             ← new
    ProgressBar.jsx     ← new
    AddButton.jsx       ← new
    ProjectCard.jsx     ← new
    MilestoneCard.jsx   ← new
    IdeaItem.jsx        ← new
    DeadlineRow.jsx     ← new
  screens/
    Today.jsx           ← updated with mock data
    Plan.jsx            ← updated with mock data + tab toggle
    Projects.jsx        ← updated with mock data
    Ideas.jsx           ← updated with mock data
    Deadlines.jsx       ← updated with mock data
```

---

## Patterns to Follow

- Every component gets its own CSS class, no inline styles
- All colors via CSS variables — no hardcoded hex values outside index.css
- Components are dumb — they receive props and render, no internal state except Plan.jsx tab toggle
- Match the mockup screenshot exactly — spacing, card shapes, tag colors, progress bar thickness

## Patterns to Avoid

- Do not add onClick handlers that do real things — visual only for now
- Do not touch storage.js or localStorage
- Do not create new CSS files — append all new styles to index.css
- Do not install new packages without confirming first

---

## Commit Message Format

One commit per completed task:
```
[M2-T1] Build TaskCard component
[M2-T2] Build Tag and ProgressBar components
[M2-T3] Build AddButton component
[M2-T4] Build ProjectCard component
[M2-T5] Build MilestoneCard component
[M2-T6] Build IdeaItem component
[M2-T7] Build DeadlineRow component
[M2-T8] Populate all screens with mock data
```

Final M2 commit after all tasks verified:
```
[M2] UI components complete — all screens match mockup
```
