# M4 Skill File — Screen Logic

> Read CLAUDE.md and PROJECT.md first, then this file.
> Do not begin building until all three are read.

---

## What M4 Covers

M4 wires every screen to the data layer. By the end of this milestone the app is fully functional:
- Today — add tasks, check them off with timestamps, delete, rollover on load
- Plan — add goals, update progress, toggle done, delete
- Projects — add projects, navigate to detail, add milestones, add tasks, check off
- Ideas — add ideas, delete
- Deadlines — add deadlines, compute days left live, toggle done, delete

M4 is complete when you can use Tether as a real app — add real data, close the browser, reopen it, and everything is still there.

---

## What M4 Does NOT Cover

- Any new UI components or visual changes — M2 is done, don't touch the design
- PWA setup → M5
- Cross-section linking (tasks linked to goals, projects linked to deadlines) → V2
- Smart scheduling or notifications → V3
- AI integration → V4

If you find yourself building new components or changing CSS, stop. You are out of scope.

---

## Critical Rules for M4

1. **Never call localStorage directly.** Always use storage.js functions.
2. **Never create data objects by hand.** Always use models.js factory functions.
3. **Call runRollover() once in App.jsx on mount** — before any screen renders.
4. **daysLeft on deadlines is always computed on render** — never stored.
5. **Every screen manages its own state** — no global state management yet.

---

## State Pattern for Every Screen

Every screen follows the same pattern:

```jsx
import { useState, useEffect } from 'react';
import { getTasks, saveTasks } from '../data/storage.js';
import { createTask } from '../data/models.js';

export default function Today() {
  const [tasks, setTasks] = useState([]);

  // Load from storage on mount
  useEffect(() => {
    setTasks(getTasks());
  }, []);

  // Save to storage whenever tasks change
  useEffect(() => {
    if (tasks.length >= 0) saveTasks(tasks);
  }, [tasks]);

  // Add a task
  function addTask(text, tag) {
    const newTask = createTask({ text, tag });
    setTasks(prev => [...prev, newTask]);
  }

  // ... rest of the logic
}
```

This pattern — load on mount, save on change — is used in every screen. Learn it once, apply it everywhere.

---

## Tasks

### M4-T1: Wire Today.jsx — core task operations

Replace the hardcoded mock data in Today.jsx with live data from storage.

**State:**
```jsx
const [tasks, setTasks] = useState([]);
const [inputText, setInputText] = useState('');
const [inputTag, setInputTag] = useState('');
const [showInput, setShowInput] = useState(false);
```

**Operations to implement:**

1. **Load tasks on mount** — only show tasks where `task.date === today`
2. **Add task** — show an input row when AddButton is clicked, create task on submit (Enter key or submit button), hide input after adding
3. **Check off task** — toggle `done`, set `doneAt` to current time formatted as "h:mm am/pm"
4. **Delete task** — remove from array, save

**Time formatting helper:**
```js
function formatTime(date = new Date()) {
  return date.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  }).toLowerCase();
}
```

**Today's date helper:**
```js
function todayStr() {
  return new Date().toISOString().split('T')[0];
}
```

**Filter tasks for today only:**
```js
const todayTasks = tasks.filter(t => t.date === todayStr());
```

**AddButton behavior:**
- Clicking AddButton shows an input row inline (text input + optional tag select + confirm)
- Pressing Enter or clicking confirm adds the task
- Pressing Escape or clicking away cancels

**Tag select options:** project, study, errand, family, media, (none)

---

### M4-T2: Wire Today.jsx — rollover on app load

Call `runRollover()` in `App.jsx` once on mount, before screens render.

```jsx
// In App.jsx
import { useEffect } from 'react';
import { runRollover } from './data/rollover.js';

// Inside App component:
useEffect(() => {
  runRollover();
}, []); // Empty dependency array = runs once on mount
```

Rolled-over tasks already have `rolledOver: true` set by rollover.js. The TaskCard component already shows the rolled badge when this flag is true. No additional UI work needed.

Verify: set a task's date to yesterday in localStorage manually, reload the app, confirm it appears with the "rolled" badge today.

---

### M4-T3: Wire Plan.jsx — goal operations

Replace mock data in Plan.jsx with live data.

**State:**
```jsx
const [goals, setGoals] = useState([]);
const [activeTab, setActiveTab] = useState('week');
const [showInput, setShowInput] = useState(false);
const [inputText, setInputText] = useState('');
```

**Filter by tab:**
```js
const visibleGoals = goals.filter(g => g.tier === activeTab);
```

**Operations:**
1. **Load goals on mount**
2. **Add goal** — creates a goal with `tier` matching the active tab
3. **Update progress** — inline slider or +/- buttons to adjust 0-100
4. **Toggle done** — marks goal complete, sets progress to 100
5. **Delete goal**

**Progress update UI** — keep it simple. Two small buttons: `−` and `+` that adjust progress by 10 each click. Or a simple number input. Don't over-engineer this — M4 is about function not form.

---

### M4-T4: Wire Projects.jsx — project list

Replace mock data in Projects.jsx with live data.

**State:**
```jsx
const [projects, setProjects] = useState([]);
const [showInput, setShowInput] = useState(false);
const [inputName, setInputName] = useState('');
const [inputColor, setInputColor] = useState('project');
```

**Operations:**
1. **Load projects on mount**
2. **Add project** — name + color picker (project, study, media, family, errand)
3. **Navigate to ProjectDetail** — tapping a ProjectCard opens the detail view

**Navigation to ProjectDetail:**
App.jsx currently manages screen state as a string. Extend it to support a selected project:

```jsx
// In App.jsx — extend state
const [activeScreen, setActiveScreen] = useState('today');
const [activeProject, setActiveProject] = useState(null);

// Pass down to Projects screen
<Projects 
  onSelectProject={(project) => {
    setActiveProject(project);
    setActiveScreen('project-detail');
  }} 
/>

// Add ProjectDetail to screenMap
'project-detail': <ProjectDetail 
  project={activeProject}
  onBack={() => setActiveScreen('projects')}
/>
```

---

### M4-T5: Wire ProjectDetail.jsx — milestone and task operations

This is the most complex screen. Build it carefully.

**Props:**
```jsx
export default function ProjectDetail({ project, onBack }) { ... }
```

**State:**
```jsx
const [projects, setProjects] = useState([]);
const [currentProject, setCurrentProject] = useState(project);
```

Load all projects from storage, find and track the current one by ID. When you update milestones or tasks, update the full projects array and save.

**Helper — update a project in the array:**
```js
function updateProject(updatedProject) {
  const updated = projects.map(p => 
    p.id === updatedProject.id ? updatedProject : p
  );
  setProjects(updated);
  saveProjects(updated);
  setCurrentProject(updatedProject);
}
```

**Operations:**
1. **Back button** — calls `onBack()` to return to Projects list
2. **Add milestone** — input row, creates milestone with createMilestone(), appends to project.milestones
3. **Toggle milestone done** — sets done: true, sets progress visually
4. **Set milestone as current** — sets current: true on one, false on all others
5. **Add task to milestone** — input row under a milestone, creates with createMilestoneTask()
6. **Toggle milestone task done** — toggles done on the task

**Screen header:**
```jsx
<div className="screen-header">
  <button className="back-btn" onClick={onBack}>← Projects</button>
  <div className="screen-title">{currentProject.name}</div>
</div>
```

Add to index.css:
```css
.back-btn {
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: var(--font-size-sm);
  cursor: pointer;
  padding: 0;
  margin-bottom: var(--space-xs);
  display: block;
}
.back-btn:hover {
  color: var(--text-secondary);
}
```

---

### M4-T6: Wire Ideas.jsx — idea operations

Replace mock data in Ideas.jsx with live data.

**State:**
```jsx
const [ideas, setIdeas] = useState([]);
const [showInput, setShowInput] = useState(false);
const [inputText, setInputText] = useState('');
```

**Operations:**
1. **Load ideas on mount**
2. **Add idea** — single text input, no tag needed, prepend to array (newest first)
3. **Delete idea** — swipe or delete button

Ideas are shown newest first — prepend new ideas to the front of the array, not the end.

---

### M4-T7: Wire Deadlines.jsx — deadline operations

Replace mock data in Deadlines.jsx with live data.

**State:**
```jsx
const [deadlines, setDeadlines] = useState([]);
const [showInput, setShowInput] = useState(false);
const [inputTitle, setInputTitle] = useState('');
const [inputDate, setInputDate] = useState('');
const [inputTag, setInputTag] = useState('');
```

**Compute daysLeft on render:**
```js
function computeDaysLeft(dueDateStr) {
  const due = new Date(dueDateStr);
  const now = new Date();
  // Reset time to midnight for accurate day comparison
  due.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  const diff = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
  return diff;
}
```

**Sort by soonest:**
```js
const sorted = [...deadlines]
  .filter(d => !d.done)
  .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
```

**Operations:**
1. **Load deadlines on mount**
2. **Add deadline** — title + date picker + tag
3. **Toggle done** — marks complete, moves to bottom or hides
4. **Delete deadline**
5. **Compute and display daysLeft** on every render — never store it

**Input for date:** use a native `<input type="date" />` — simple, works on all devices, no library needed.

---

## Input Row Pattern

Every screen that adds items uses the same pattern. When AddButton is clicked, it transforms into an input row:

```jsx
{showInput ? (
  <div className="input-row">
    <input
      className="text-input"
      placeholder="Task name..."
      value={inputText}
      onChange={e => setInputText(e.target.value)}
      onKeyDown={e => {
        if (e.key === 'Enter') handleAdd();
        if (e.key === 'Escape') setShowInput(false);
      }}
      autoFocus
    />
    <button className="confirm-btn" onClick={handleAdd}>Add</button>
  </div>
) : (
  <AddButton label="add task" onClick={() => setShowInput(true)} />
)}
```

Add to index.css:
```css
.confirm-btn {
  padding: var(--space-sm) var(--space-md);
  background: var(--bg-card);
  border: 0.5px solid var(--border-default);
  border-radius: var(--radius-md);
  color: var(--text-primary);
  font-size: var(--font-size-sm);
  cursor: pointer;
  font-family: var(--font-base);
  white-space: nowrap;
}
.confirm-btn:hover {
  border-color: var(--text-muted);
}
```

---

## Empty State Pattern

Every screen needs an empty state for when there's no data yet:

```jsx
{items.length === 0 && (
  <div className="empty-state">
    <p>Nothing here yet</p>
  </div>
)}
```

```css
.empty-state {
  padding: var(--space-xl) 0;
  text-align: center;
  color: var(--text-muted);
  font-size: var(--font-size-sm);
}
```

---

## Verification Checklist for M4

Before marking M4 complete, manually test every operation:

**Today**
- [ ] Add a task — appears in list
- [ ] Check off a task — strikethrough + timestamp appears
- [ ] Delete a task — disappears
- [ ] Close browser, reopen — tasks still there
- [ ] Set a task date to yesterday manually, reload — appears with rolled badge

**Plan**
- [ ] Add a weekly goal — appears under week tab
- [ ] Add a monthly goal — appears under month tab
- [ ] Update progress — progress bar moves
- [ ] Toggle done — goal marked complete
- [ ] Close browser, reopen — goals still there

**Projects**
- [ ] Add a project — appears in list
- [ ] Tap project — opens detail screen
- [ ] Add a milestone — appears in detail
- [ ] Set milestone as current — highlighted
- [ ] Add task to milestone — appears under milestone
- [ ] Check off milestone task — marked done
- [ ] Back button — returns to projects list
- [ ] Close browser, reopen — projects still there

**Ideas**
- [ ] Add an idea — appears at top of list
- [ ] Delete an idea — disappears
- [ ] Close browser, reopen — ideas still there

**Deadlines**
- [ ] Add a deadline with a future date — appears sorted correctly
- [ ] Days left shows correct number
- [ ] Urgent styling appears for ≤3 days
- [ ] Toggle done — marked complete
- [ ] Close browser, reopen — deadlines still there

---

## Commit Message Format

```
[M4-T1] Wire Today.jsx — add, check off, delete tasks
[M4-T2] Wire rollover — call runRollover on app mount
[M4-T3] Wire Plan.jsx — add, update, delete goals
[M4-T4] Wire Projects.jsx — add projects, navigate to detail
[M4-T5] Wire ProjectDetail.jsx — milestones and tasks
[M4-T6] Wire Ideas.jsx — add and delete ideas
[M4-T7] Wire Deadlines.jsx — add, compute days left, delete
[M4] Screen logic complete — all five screens fully functional
```
