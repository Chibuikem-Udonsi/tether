# Tether — Full Vision & Feature Document

## The Core Philosophy

Tether is adaptive. A new user opens it and sees a simple task list. A power user opens it and sees a fully nested goal system linked to projects, deadlines, and a daily schedule. The complexity is always user-driven — you go as deep as you want, or you stay simple. No onboarding. No forced structure. Just a place where everything lives.

This is the gap Tether fills. Notion and Obsidian are powerful but overwhelming — too many steps, too many integrations, too much to learn before you get value. Tether works on day one and grows with you.

---

## The Five Sections

### 1. Today
Your living task list for the day. The home screen.

**V1**
- Flat list of tasks for the day
- Add, edit, delete tasks anytime — including impromptu ones
- Check off a task → auto-timestamps completion time
- Unfinished tasks roll over to tomorrow, flagged as "rolled"

**V2**
- Schedule a task for a specific future date and optional time
- Tasks from goals and projects can be pushed to Today directly
- Time-based nudges ("it's noon, you still have 4 tasks left")
- "Add from goal" option — pull a milestone or goal step into today's list
- Ticking a task here also ticks it in its parent goal or project

**V3**
- Smart scheduling — deadlines auto-place tasks on available days
- Recalculates if a task isn't done, finds next available slot
- Notifications escalate as deadlines approach

---

### 2. Plan
Your goal system. Week and month views. As simple or as nested as you want.

**V1**
- Weekly goals and monthly goals
- Manual progress bar on each goal
- Two tabs: week and month

**V2**
- Monthly goals can contain weekly goals as nested milestones
- Weekly goals can contain daily tasks as further nested steps
- Ticking a step updates progress in the parent goal automatically
- A weekly goal can be marked as "done" and it counts toward the monthly goal
- Visual progress that reflects actual completion, not manual input

**V3**
- Infinite nesting — goals → milestones → sub-milestones → tasks, as deep as you want
- Example: Monthly goal → "Learn Sound Engineering"
  - Weekly milestone → "Complete mixing fundamentals"
    - Daily tasks → "Watch tutorial 1", "Practice EQ", "Take notes"
- AI can suggest milestones for a goal based on what it knows about you

---

### 3. Projects
Every project you're working on or want to start — so nothing gets forgotten.

**V1**
- List of active projects
- Each project has milestones in order, current one highlighted
- Milestones have tasks underneath them

**V2**
- A project can be linked to a monthly goal
- A milestone can be pushed to a weekly goal
- A milestone task can be pushed to Today
- Ticking something in Today updates it in the project automatically
- Projects can be "learning journeys" (e.g. Learn Video Editing) not just builds

**V3**
- Project timeline view — see milestones spread across weeks
- Stalled project detection — flags projects with no activity
- AI suggests next milestone based on current progress

**V4 (AI)**
- Natural language project creation — describe a project and AI breaks it into milestones and tasks
- AI tracks progress and suggests when to work on what

---

### 4. Ideas
Quick capture. Never lose a thought.

**V1**
- Dump an idea instantly, one tap
- Chronological list

**V2**
- Tag ideas by category
- Mark an idea as "developing" when it starts taking shape
- Ideas can be converted into projects manually

**V3 (AI)**
- AI expands an idea into a full concept — like having a conversation about it
- Once fleshed out, AI can generate a project with milestones directly from the idea
- Example: "I want to build a robot that monitors pipelines" → AI creates Heimdal as a project with suggested milestones

---

### 5. Deadlines
Anything with a due date. Never get caught off guard.

**V1**
- All deadlines in one place, sorted by soonest
- Days remaining shown on each item
- Color-coded urgency (red when ≤3 days)

**V2**
- Deadlines linked to projects or goals
- Manually assign a work date for each deadline

**V3 (Smart Scheduling)**
- Algorithm places work sessions on your calendar before the deadline
- If you miss a session, it recalculates and finds the next available slot
- Notifications start gentle and escalate as the deadline gets closer
- Example: Assignment due June 10 → system places "work on assignment" on June 6, 7, 8 → if June 6 is missed, it moves to June 7 and 8 and adds a notification

---

## The Adaptive Complexity Model

Tether works for everyone because the depth is always optional:

| User type | How they use Tether |
|---|---|
| Beginner | Just Today — a simple daily task list |
| Intermediate | Today + Plan — daily tasks and weekly goals |
| Advanced | All five sections — linked goals, projects, deadlines, nested milestones |
| Power user | Full nesting, AI integration, smart scheduling, idea-to-project pipeline |

Nobody is forced into complexity. The app reveals depth as you need it.

---

## Cross-Section Linking (V2+)

The real power of Tether is that everything connects:

```
Monthly Goal
  └── Weekly Milestone
        └── Daily Task (appears in Today)
              └── Ticking it updates Weekly Milestone progress
                    └── Which updates Monthly Goal progress

Project
  └── Milestone
        └── Task → push to Today
              └── Tick in Today → ticked in Project automatically

Idea → convert to Project → milestones auto-generated (AI)
Deadline → smart scheduling → tasks placed in Today automatically
```

---

## AI Integration (V4)

Claude lives inside Tether. Not as a chatbot — as a thinking partner.

- **Idea expansion** — talk through an idea, Claude turns it into a project
- **Milestone generation** — describe a goal, Claude breaks it into steps
- **Daily briefing** — Claude summarises your day, flags what needs attention
- **Natural language input** — "remind me to call the lab before Friday" → creates a deadline
- **Progress insights** — Claude notices patterns ("you never finish study tasks on Fridays")
- **Smart scheduling** — Claude places tasks on the best days based on your history

---

## Version Roadmap

| Version | Focus |
|---|---|
| V1 (current) | Shell, UI, five screens, localStorage, PWA, deploy |
| V2 | Cross-section linking, nested goals, push to Today, auto progress |
| V3 | Smart scheduling, deadline logic, escalating notifications |
| V4 | Full AI integration — Claude inside Tether |
