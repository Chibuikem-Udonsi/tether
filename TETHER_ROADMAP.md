# Tether — Full Version Roadmap

## The Vision
Tether is the central nervous system between your AIs, your ideas, and your execution.
One place where everything lives, connects, and moves forward.
Simple enough for a beginner. Deep enough for a power user.
Adaptive complexity — you go as deep as you want.

---

## V1 — Foundation (COMPLETE)
**Theme: It works.**

- Five screens: Today, Plan, Projects, Ideas, Deadlines
- Dark theme, clean minimal UI, phone bezel on desktop
- localStorage persistence
- Bottom nav, task cards, project cards, milestone cards
- Checkbox with timestamp, rolled-over badge
- PWA — installable on phone and laptop
- Live on Vercel

**Known V1 gaps to carry into V2:**
- Manual +/- progress buttons on goals (no real logic)
- Screens feel plain, not enough visual richness
- Checkbox can be unticked too easily (no friction)
- No cross-section linking
- No AI anywhere
- Input forms feel tedious

---

## V2 — Intelligence Foundation
**Theme: Everything connects. The app thinks a little.**

### Architecture
- Universal nesting logic — one hierarchy system used everywhere:
  `Yearly → Monthly → Weekly → Daily → Task`
- A goal, a project, and a deadline all plug into the same nesting system
- Ticking a task automatically updates progress in its parent (no manual %)
- Cross-section linking — a project can be a monthly goal, a milestone can be a weekly goal, a task can appear in Today

### Today Screen
- Tasks can come from goals, projects, or deadlines — all linked
- "Add from goal" — pull any milestone or subtask into Today
- Completed tasks: press and hold → popup asks "Reopen task?" or "Delete?" — no accidental unticking
- Impromptu tasks still addable freely
- End of day prompt — notification asks you to review unfinished tasks, select which ones to roll over and to what date

### Plan Screen
- Remove manual +/- progress buttons entirely
- Progress is calculated automatically from subtask completion
- Monthly goals contain weekly milestones
- Weekly milestones contain daily tasks
- Clicking a monthly goal shows its weekly breakdown with visual progress ring or bar
- Clicking a weekly milestone shows its daily tasks
- Yearly goals added as the top level

### Projects Screen
- A project can be set as a monthly goal — same hierarchy applies
- Milestones follow weekly/daily breakdown
- Project can have a deadline attached

### Ideas Screen
- Adding an idea feels rewarding — smooth animation on submit, satisfying micro-interaction
- Ideas can be converted to projects with one tap
- Voice input — speak an idea instead of typing

### Deadlines Screen
- Plain text input — type naturally ("submit assignment by June 10") and AI parses it
- AI detects if a deadline is a simple task or a full project
- If it's a project, AI asks if you want to break it into milestones
- Notifications start gentle, escalate as deadline approaches

### UI Overhaul
- Richer visual design — modern AI app aesthetic (think Linear, Notion AI, Arc)
- Not over-minimalist — more depth, more life
- Micro-animations on interactions
- Adding anything (task, idea, goal) feels satisfying not tedious
- Screen headers feel alive, not plain

### V2 Milestone Breakdown

**M1 — New data layer**
- itemStorage.js, itemModels.js, progressUtils.js
- Migration script for V1 data

**M2 — Plan screen rebuild**
- Goals as Items with auto progress
- Weekly/monthly tabs with real nesting
- Remove manual +/- buttons

**M3 — Projects screen rebuild**
- Projects as Items
- Convert project to goal flow
- Milestones and tasks fully nested

**M4 — Today screen upgrade**
- Tasks from Items
- "From" tag showing parent
- Press and hold to reopen
- End of day rollover prompt

**M5 — Ideas conversion flow**
- Convert idea to goal/project/milestone
- Conversion animation
- Voice input (basic)

**M6 — UI overhaul**
- Modern AI app aesthetic across all screens
- Micro-animations on all interactions
- Richer screen headers
- Adding anything feels satisfying

**M7 — Deadlines upgrade**
- Plain text input with AI parsing
- Link deadlines to Items
- Escalating notification logic

---

## V3 — Smart Scheduling
**Theme: The app plans for you.**

- AI breaks monthly goals into weekly milestones and daily tasks automatically
- AI suggests the best learning path for a goal ("Learn Premiere Pro" → suggests chapters, practice tasks, milestones)
- Deadline scheduler — AI places work sessions on available days before the deadline
- If a session is missed, AI recalculates and finds the next available slot
- Drag and drop — manually move tasks between days
- Escalating notifications — gentle at first, urgent as deadline closes
- End of day summary — AI tells you what you did and what carries over
- Notification preferences — user controls frequency and timing
- Smart rollover — AI suggests which tasks to move and to when based on your schedule

---

## V4 — AI Integration
**Theme: Claude lives inside Tether.**

- Claude connected via Anthropic API
- Natural language input everywhere — write or speak however you want, AI interprets and structures it
- AI auto-tags and formats every input automatically — no manual tagging ever
- Voice input for tasks, ideas, goals — speak naturally, AI handles the rest
- Goal research — AI finds the best path for any learning or project goal
- Milestone generation — describe a goal, AI breaks it into steps with suggested timelines
- Daily briefing — Claude summarises your day, flags what needs attention, suggests priorities
- Progress insights — Claude notices patterns ("you never finish study tasks on Fridays")
- Reward system — badges, streaks, visual rewards for completing goals and milestones
- AI chatbot panel inside Tether — talk to Claude directly without leaving the app

---

## V5 — Connected Intelligence
**Theme: Tether talks to everything.**

- MCP bridge — tell Claude in claude.ai to add something to Tether, Claude structures it and pushes it directly into the app
- Connect ChatGPT, Gemini, and other AIs — Tether becomes the central hub between all your AIs
- Ideas discussed with any AI can be sent to Tether with one command
- Calendar integration — Tether reads your calendar to schedule tasks on free days
- Export — export your goals, projects, and progress to PDF or markdown
- Collaboration (optional) — share a project or goal with someone else
- API — other tools can push tasks into Tether

---

## V6 — Platform
**Theme: Other people want this too.**

- User accounts and cloud sync — data syncs across all devices
- Multiple themes — light mode, custom color schemes
- Onboarding flow — new users get guided setup
- App Store — native Android and iOS via React Native
- Community — share goal templates, milestone plans
- Tether for Teams — shared projects, accountability features

---

## Summary Table

| Version | Theme | Key Features |
|---|---|---|
| V1 | It works | Five screens, PWA, localStorage, dark theme |
| V2 | Everything connects | Universal nesting, auto progress, cross-linking, UI overhaul, voice ideas, press-hold to reopen |
| V3 | The app plans for you | Smart scheduling, AI goal breakdown, drag and drop, escalating notifications |
| V4 | Claude lives inside | Full AI integration, natural language everywhere, daily briefing, reward system |
| V5 | Connected intelligence | MCP bridge, multi-AI hub, calendar sync, export |
| V6 | Platform | Cloud sync, native apps, accounts, teams |

---

## V2 UX Specific Details

### Press and hold to reopen a completed task
- Tapping a done task does nothing
- Press and hold (500ms) triggers a popup:
  - "Reopen task" — sets done: false, clears timestamp
  - "Delete task" — removes permanently
  - "Cancel" — dismisses

### Progress calculation (replaces manual +/- buttons)
- A goal's progress = (completed subtasks / total subtasks) × 100
- Automatically updates every time a subtask is ticked
- Visual: thin progress bar under goal title, percentage shown on the right
- No manual input ever

### Plain text deadline input
- Single text field: "Submit HAPS report by June 10"
- AI extracts: title = "Submit HAPS report", dueDate = June 10
- AI asks: "Is this a single task or a project with steps?"
- If project → AI suggests milestones
- If single task → creates deadline directly

### Adding an idea (satisfying UX)
- Tap capture button → input slides up smoothly
- Type or speak
- Submit → idea card animates in from the top
- Subtle success sound (optional, user can toggle)
- Input dismisses cleanly

### Universal nesting (same logic everywhere)
```
Yearly Goal
  └── Monthly Goal / Project
        └── Weekly Milestone
              └── Daily Task (appears in Today)
                    └── Subtask
```
Every level can exist independently or be linked to a parent.
Ticking at any level bubbles progress up automatically.
