# Tether — Project Bible

## What is Tether?

Tether is a personal productivity PWA built for a multipassionate, easily distracted builder who needs one place to hold everything — tasks, projects, ideas, and deadlines — so nothing gets lost and focus is always recoverable. The name reflects what the app does: it keeps you connected to what matters when your mind drifts.

Built by Kamsi, for Kamsi. Hosted on Vercel. Installable on phone and laptop from one URL.

---

## The Problem It Solves

- Tasks get forgotten because they live only in memory
- Projects lose momentum because milestones aren't tracked
- New ideas disappear because there's nowhere to put them quickly
- Deadlines sneak up because they're not visible in one place
- There's no record of growth or progress over time

---

## Vision

A minimal, fast, dark-themed PWA that feels like a natural extension of how Kamsi already works — not a system to learn, just a place everything lives.

---

## Five Screens

### 1. Today (home screen)
- A living, flat task list for the current day
- Add, edit, delete tasks at any time — including impromptu ones
- Check off a task → auto-timestamps the completion time (e.g. "done at 2:34 pm")
- Unfinished tasks roll over to tomorrow, flagged clearly as "rolled"
- No fixed time blocks — flat list, work through in any order
- Progress indicator showing tasks done vs remaining

### 2. Plan
- Two tabs: Week and Month
- Week → goals to complete by end of Sunday
- Month → objectives to complete by end of month
- Each goal has a simple manual progress bar
- Goals are high-level, not task-level

### 3. Projects
- List of all active projects
- Tap a project → opens detail screen
- Detail screen shows milestones in order, current one highlighted
- Each milestone can have tasks listed under it
- Projects can be builds (Heimdal, HAPS) or learning journeys (Engineering Economics, Video Editing)

### 4. Ideas
- Quick capture screen
- One tap to add a new idea, no categories required
- Simple chronological list
- Nothing gets lost

### 5. Deadlines
- All items with a due date in one place
- Sorted by soonest first
- Shows days remaining for each item
- Color-coded tags by category (project, study, errand, family, media)

---

## Data Models

### Item (Unified Hierarchy Type)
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

### Idea (Unstructured Captures)
```js
{
  id: string,
  text: string,
  createdAt: string,       // ISO timestamp
  converted: boolean,      // true once converted to an Item
  convertedTo: string | null // ID of the Item it became
}
```

### Deadline (Constraints)
```js
{
  id: string,
  title: string,
  dueDate: string,           // "YYYY-MM-DD"
  tag: string,
  done: boolean,
  itemId: string | null,     // ID of the linked Item (if any)
  daysLeft: number           // computed on render, not stored
}
```

---

## localStorage Keys

```js
tether_items      → Item[]       // Everything in the hierarchy (goals, projects, milestones, tasks)
tether_ideas      → Idea[]       // Unstructured captures (unchanged from V1)
tether_deadlines  → Deadline[]   // Constraints with due dates (unchanged from V1)
```

---

## UI Design Language

- **Theme**: Dark only (v1)
- **Style**: Minimal, clean, card-based
- **Navigation**: Bottom nav bar, five icons, thumb-friendly
- **Tags**: Color-coded pills
  - project → purple (#EEEDFE / #3C3489)
  - study → green (#E1F5EE / #085041)
  - errand → amber (#FAEEDA / #633806)
  - family → pink (#FBEAF0 / #72243E)
  - media → blue (#E6F1FB / #0C447C)
- **Rolled-over tasks**: Flagged in amber
- **Timestamps**: Muted small text
- **Progress bars**: Thin (4px), simple
- **Add buttons**: Dashed border, subtle — not loud CTAs
- **Font**: System sans-serif stack
- **Spacing**: Generous padding, nothing cramped
- **Border radius**: Consistent — cards at 12px, pills at 100px

---

## Tech Stack

- **Framework**: React + Vite
- **Styling**: Custom CSS (no Tailwind) — CSS variables for dark theme
- **Data**: localStorage (no backend in v1)
- **PWA**: vite-plugin-pwa (manifest + service worker)
- **Hosting**: Vercel via GitHub

---

## Milestones

### V1 Milestones (COMPLETE)

| Milestone | Scope |
|---|---|
| M1 — Shell & Nav | Vite + React setup, bottom nav, 5 empty screens, dark theme CSS variables, global layout |
| M2 — UI Components | All reusable components: task cards, project cards, milestone cards, idea items, deadline rows, tags, progress bars, add buttons |
| M3 — Data Layer | localStorage read/write for all 5 data types, data model helpers, rollover logic |
| M4 — Screen Logic | Wire every screen to data layer — full functionality across all 5 screens |
| M5 — PWA + Deploy | manifest.json, service worker, Vite PWA plugin, install test on phone + laptop, Vercel deploy |

### V2 Milestones

| Milestone | Scope |
|---|---|
| M1 — New data layer | itemStorage.js, itemModels.js, progressUtils.js, and migration script for V1 data |
| M2 — Plan screen rebuild | Goals as Items with auto progress, weekly/monthly tabs with real nesting, remove manual +/- buttons |
| M3 — Projects screen rebuild | Projects as Items, convert project to goal flow, milestones and tasks fully nested |
| M4 — Today screen upgrade | Tasks from Items, "from" tag showing parent, press and hold to reopen, end of day rollover prompt |
| M5 — Ideas conversion flow | Convert idea to goal/project/milestone, conversion animation, voice input (basic) |
| M6 — UI overhaul | Modern AI app aesthetic across all screens, micro-animations on all interactions, richer screen headers, adding anything feels satisfying |
| M7 — Deadlines upgrade | Plain text input with AI parsing, link deadlines to Items, escalating notification logic |

---

## V2 Backlog (not in scope for v1)

- Scheduled tasks — assign a task to a specific future date and optional time; appears in Today automatically on that day
- Time-based nudges — "it's noon, you still have 4 tasks left"
- Smart sorting and deadline-aware logic
- Cross-device sync (Firebase or lightweight backend)
- AI / Claude integration — daily briefing, natural language task input, smart suggestions
- Projects as learning trackers with nested sub-milestones
- Push a project milestone task directly to Today
- Multiple themes (light mode, custom)

---

## Constraints

- No backend in v1 — localStorage only
- No Tailwind — custom CSS only so we fully control the dark theme
- No TypeScript in v1 — plain JavaScript
- Data does not sync across devices in v1
- No user accounts or auth

---

## Open Questions

- App icon / logo design (needed for PWA manifest)
- Exact font choice (system stack vs Google Font)
