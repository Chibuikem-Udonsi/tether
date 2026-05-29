# CLAUDE.md — Tether Agent Operating Manual

> Read this file at the start of every session before doing anything else.
> Then read PROJECT.md.
> Then read the relevant skill file in .agent/skills/ for the current milestone.
> Do not write a single line of code until all three are read.

---

## Status Flags

- `TETHER_V3_COMPLETE` — V3 (M1 scheduler, M2 today integration, M3 miss detection, M4 escalating notifications) complete 2026-05-29. All 67 tests passing.

---

## What This Project Is

Tether is a personal productivity PWA built with React + Vite. It has five screens (Today, Plan, Projects, Ideas, Deadlines), a bottom navigation bar, dark theme only, and localStorage for data persistence. It is designed to be installed on phone and laptop as a PWA via Vercel.


Full details are in PROJECT.md. Read it.

---

## Tech Stack

- React + Vite (plain JavaScript, no TypeScript)
- Custom CSS with CSS variables (no Tailwind, no CSS-in-JS)
- localStorage for all data (no backend, no Firebase)
- vite-plugin-pwa for PWA support
- Vercel for hosting via GitHub

---

## Folder Structure

```
tether/
  CLAUDE.md
  PROJECT.md
  DEVLOG.md
  TETHER_VISION.md
  .agent/
    skills/
      M1-shell/SKILL.md
      M2-components/SKILL.md
      M3-data/SKILL.md
      M4-screens/SKILL.md
      M5-pwa/SKILL.md
  src/
    main.jsx
    App.jsx
    index.css
    /components
      BottomNav.jsx
      TaskCard.jsx
      ProjectCard.jsx
      MilestoneCard.jsx
      IdeaItem.jsx
      DeadlineRow.jsx
      Tag.jsx
      ProgressBar.jsx
      AddButton.jsx
    /screens
      Today.jsx
      Plan.jsx
      Projects.jsx
      ProjectDetail.jsx
      Ideas.jsx
      Deadlines.jsx
    /data
      storage.js
      models.js
      rollover.js
  index.html
  vite.config.js
  manifest.json
```

---

## Milestone Breakdown

### M1 — Shell & Navigation COMPLETE
- M1-T1: Initialise Vite + React project, install dependencies
- M1-T2: Set up CSS variables for dark theme in index.css
- M1-T3: Build App.jsx with screen state and BottomNav routing
- M1-T4: Create five empty screen components
- M1-T5: Build BottomNav.jsx component with active state
- M1-T6: Verify navigation works across all five screens

### M2 — UI Components COMPLETE
- M2-T1: Build TaskCard.jsx
- M2-T2: Build Tag.jsx and ProgressBar.jsx
- M2-T3: Build AddButton.jsx
- M2-T4: Build ProjectCard.jsx
- M2-T5: Build MilestoneCard.jsx
- M2-T6: Build IdeaItem.jsx
- M2-T7: Build DeadlineRow.jsx
- M2-T8: Populate screens with mock data

### M3 — Data Layer
- M3-T1: Write storage.js — get/set/clear helpers for all five localStorage keys
- M3-T2: Write models.js — factory functions for creating new Task, Project, PlanGoal, Idea, Deadline
- M3-T3: Write rollover.js — logic to move unfinished tasks from yesterday to today
- M3-T4: Test all storage functions in isolation

### M4 — Screen Logic
- M4-T1: Wire Today.jsx — load tasks, add, check off (with timestamp), delete
- M4-T2: Wire Today.jsx — rollover logic on app load, rolled badge display
- M4-T3: Wire Plan.jsx — load goals, add, toggle done, update progress, delete
- M4-T4: Wire Projects.jsx — load projects, add project, navigate to detail
- M4-T5: Wire ProjectDetail.jsx — milestones list, add milestone, toggle current, add tasks, check off tasks
- M4-T6: Wire Ideas.jsx — load ideas, add, delete
- M4-T7: Wire Deadlines.jsx — load deadlines, add, compute daysLeft on render, toggle done, delete

### M5 — PWA + Deploy
- M5-T1: Install and configure vite-plugin-pwa
- M5-T2: Create manifest.json
- M5-T3: Test PWA install on phone browser
- M5-T4: Test PWA install on laptop browser
- M5-T5: Push to GitHub, connect to Vercel, deploy
- M5-T6: Smoke test the deployed URL on both devices

---

## Coding Conventions

- Component files use PascalCase: TaskCard.jsx
- Utility/data files use camelCase: storage.js
- CSS class names use kebab-case: .task-card, .bottom-nav
- No inline styles — all styles in CSS files
- No hardcoded colors — always use CSS variables
- One component per file
- Props must be explicit — no spreading unknown props
- All localStorage access goes through storage.js only — never call localStorage directly in a component

---

## CSS Variable Conventions

All color, spacing, and radius values come from CSS variables defined in index.css. Never hardcode a hex value in a component stylesheet.

Correct: background: var(--color-bg-card);
Wrong: background: #1a1a1a;

---

## Agent Rules

1. Read CLAUDE.md, PROJECT.md, and the relevant skill file before every session. No exceptions.
2. One milestone per conversation session. Never blend milestones.
3. One task at a time. Complete and verify before moving to the next.
4. State your plan before writing any code. Describe what you are about to build and which files you will touch. Wait for confirmation.
5. Never modify files outside /src unless the task explicitly requires it.
6. Never call localStorage directly in a component. Always go through storage.js.
7. Never hardcode colors. Always use CSS variables.
8. After every completed task, append an entry to DEVLOG.md using this format:

## [Date] — [M#-T#]: Task Name
- What was built
- Files created or modified
- Any known issues or quirks
- What comes next

9. Before modifying any existing working file, state which files you plan to change and why. Wait for confirmation before proceeding.
10. If a task touches more than 3-4 files, it is too big. Stop and split it before building.
11. Propose a commit message after every completed task in the format: [M#-T#] Short description. Do not commit until confirmed.
12. If something is unclear in the task description, ask one focused question before building. Do not assume.

---

## Git Rules

13. Initialise git on M1-T1 — run git init, create a .gitignore (Node standard), and make the first commit after the project is scaffolded.

14. Connect to remote on M1-T1 — after git init, run:
git remote add origin https://github.com/Chibuikem-Udonsi/tether.git
git branch -M main
git push -u origin main

15. Commit after every completed task using the format:
[M#-T#] Short description of what was built
Do not commit until the task is verified and confirmed.

16. Never commit broken code. If the app has a console error or fails to run, fix it before committing.

17. One commit per task — not per session, not per milestone. Per task.

---

## .gitignore
node_modules/
dist/
.env
.DS_Store
*.log

---

## Review Checklist

Logic
- Does it do exactly what the task description said?
- Are obvious edge cases handled (empty state, null, no data)?

Architecture
- Does it follow the patterns already in the codebase?
- Did it only touch files within the task scope?
- Is anything hardcoded that should come from a variable?

Code quality
- Are naming conventions consistent?
- Is there anything you don't understand? If so, ask before moving on.

---

## Session End — Context Transfer Template

## Session End — [Date] — [Milestone / Task]

### Completed
- [list]

### Deferred
- [list]

### File States
- [filename]: [what changed]

### Known Quirks
- [any fragile points introduced]

### Resume Prompt
Read CLAUDE.md, PROJECT.md, and .agent/skills/[milestone]/SKILL.md.
[M#-T#] is complete. Begin [M#-T#: Task Name].