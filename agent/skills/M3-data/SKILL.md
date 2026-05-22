# M3 Skill File — Data Layer

> Read CLAUDE.md and PROJECT.md first, then this file.
> Do not begin building until all three are read.

---

## What M3 Covers

M3 builds the engine underneath the app. By the end of this milestone you will have:
- A single storage.js file that handles all localStorage reads and writes
- A models.js file with factory functions for creating every data type
- A rollover.js file that moves unfinished tasks from yesterday to today
- All three tested and confirmed working in isolation

Nothing on screen changes visually. The app looks exactly the same after M3 as it did after M2. M3 is pure logic — no UI.

M3 is complete when you can call every storage function in the browser console and confirm data is being saved and retrieved correctly.

---

## What M3 Does NOT Cover

- Wiring any screen to the data layer → M4
- Any UI changes whatsoever → M2 is done
- PWA setup → M5
- Any feature beyond the five core data types defined in PROJECT.md

If you find yourself importing storage.js into a screen component, stop. That is M4.

---

## File Locations

All three files go inside `src/data/`. Create this folder if it doesn't exist.

```
src/data/
  storage.js
  models.js
  rollover.js
```

---

## Tasks

### M3-T1: Write storage.js

This is the most important file in M3. It is the ONLY place in the entire codebase that touches localStorage directly. No component, no screen, no other file ever calls localStorage — they all go through this file.

The five localStorage keys:
```js
const KEYS = {
  tasks:     'tether_tasks',
  projects:  'tether_projects',
  plan:      'tether_plan',
  ideas:     'tether_ideas',
  deadlines: 'tether_deadlines',
};
```

Write a generic get/set/clear pattern and then specific helpers for each data type:

```js
// Generic helpers
function getAll(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveAll(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Tether storage error:', e);
  }
}

function clearKey(key) {
  localStorage.removeItem(key);
}
```

Then export specific functions for each data type:

```js
// Tasks
export function getTasks()          { return getAll(KEYS.tasks); }
export function saveTasks(tasks)    { saveAll(KEYS.tasks, tasks); }

// Projects
export function getProjects()          { return getAll(KEYS.projects); }
export function saveProjects(projects) { saveAll(KEYS.projects, projects); }

// Plan goals
export function getPlan()        { return getAll(KEYS.plan); }
export function savePlan(goals)  { saveAll(KEYS.plan, goals); }

// Ideas
export function getIdeas()        { return getAll(KEYS.ideas); }
export function saveIdeas(ideas)  { saveAll(KEYS.ideas, ideas); }

// Deadlines
export function getDeadlines()             { return getAll(KEYS.deadlines); }
export function saveDeadlines(deadlines)   { saveAll(KEYS.deadlines, deadlines); }

// Nuclear option — clear everything (useful for testing)
export function clearAll() {
  Object.values(KEYS).forEach(clearKey);
}
```

Error handling is critical here. localStorage can fail silently or throw in private browsing mode. Always wrap in try/catch.

---

### M3-T2: Write models.js

Factory functions that create new data objects with the correct shape. Every new item in the app is created through one of these functions — never by hand-typing an object in a component.

```js
// Generates a unique ID
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// Today's date as YYYY-MM-DD
function today() {
  return new Date().toISOString().split('T')[0];
}

// Task — used in Today screen
export function createTask({ text, tag = '', date = today() }) {
  return {
    id: uid(),
    text,
    done: false,
    doneAt: null,       // set when checked off e.g. "2:34 pm"
    date,               // which day this task belongs to
    tag,
    rolledOver: false,  // set to true by rollover.js
  };
}

// Plan goal — used in Plan screen
export function createGoal({ text, tier = 'week' }) {
  return {
    id: uid(),
    text,
    tier,               // 'week' | 'month'
    progress: 0,        // 0-100, manually updated
    done: false,
  };
}

// Project — used in Projects screen
export function createProject({ name, color = 'project' }) {
  return {
    id: uid(),
    name,
    color,
    milestones: [],
  };
}

// Milestone — nested inside a Project
export function createMilestone({ title }) {
  return {
    id: uid(),
    title,
    done: false,
    current: false,
    tasks: [],
  };
}

// Milestone task — nested inside a Milestone
export function createMilestoneTask({ text }) {
  return {
    id: uid(),
    text,
    done: false,
  };
}

// Idea — used in Ideas screen
export function createIdea({ text }) {
  return {
    id: uid(),
    text,
    createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  };
}

// Deadline — used in Deadlines screen
export function createDeadline({ title, dueDate, tag = '' }) {
  return {
    id: uid(),
    title,
    dueDate,            // 'YYYY-MM-DD'
    tag,
    done: false,
    // daysLeft is computed on render, not stored
  };
}
```

Note: `daysLeft` on deadlines is never stored — it is always computed fresh when the screen renders. This prevents stale data.

---

### M3-T3: Write rollover.js

This file runs once when the app loads. It checks if there are any unfinished tasks from previous days and moves them to today with `rolledOver: true`.

```js
import { getTasks, saveTasks } from './storage.js';

function today() {
  return new Date().toISOString().split('T')[0];
}

export function runRollover() {
  const todayStr = today();
  const tasks = getTasks();

  let changed = false;

  const updated = tasks.map(task => {
    // If task is from a previous day and not done — roll it over
    if (task.date < todayStr && !task.done) {
      changed = true;
      return {
        ...task,
        date: todayStr,
        rolledOver: true,
      };
    }
    return task;
  });

  // Only write back to storage if something actually changed
  if (changed) {
    saveTasks(updated);
  }
}
```

This function is called once in `App.jsx` when the app first mounts — before any screen renders. It is not called again during the session.

---

### M3-T4: Test all storage functions

Before marking M3 complete, verify everything works in the browser console.

Open the app with `npm run dev`, open browser devtools, and run these tests manually:

**Test 1 — Tasks**
```js
import { createTask } from './src/data/models.js'
// or just test via console after importing in a temp component

// In browser console after app loads:
// Check localStorage is empty first
localStorage.getItem('tether_tasks') // should be null
```

The cleanest way to test is to temporarily add a test block to `App.jsx`:

```js
// Add this temporarily at the top of App.jsx for testing — REMOVE after M3
import { getTasks, saveTasks, clearAll } from './data/storage.js';
import { createTask, createIdea, createDeadline } from './data/models.js';
import { runRollover } from './data/rollover.js';

// Run in useEffect on mount:
useEffect(() => {
  // Clear everything first
  clearAll();

  // Create and save a task
  const task = createTask({ text: 'Test task', tag: 'project' });
  saveTasks([task]);

  // Read it back
  const retrieved = getTasks();
  console.assert(retrieved.length === 1, 'Task save/retrieve failed');
  console.assert(retrieved[0].text === 'Test task', 'Task text mismatch');
  console.log('Task test passed:', retrieved[0]);

  // Test rollover
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const oldTask = createTask({ 
    text: 'Old task', 
    date: yesterday.toISOString().split('T')[0] 
  });
  saveTasks([oldTask]);
  runRollover();
  const rolled = getTasks();
  console.assert(rolled[0].rolledOver === true, 'Rollover failed');
  console.log('Rollover test passed:', rolled[0]);

  // Clean up
  clearAll();
  console.log('M3 tests complete — all passed');
}, []);
```

M3 is verified when all console assertions pass with no errors. Remove the test block before committing.

---

## Patterns to Follow

- storage.js is the only file that touches localStorage
- models.js is the only place new data objects are created
- rollover.js is called once on app mount, never again
- All functions are pure and simple — no side effects beyond storage reads/writes
- Always handle JSON parse errors gracefully

## Patterns to Avoid

- Do not import storage.js into any screen or component yet — that is M4
- Do not store computed values (like daysLeft) — compute them on render
- Do not add any UI or visual changes
- Do not modify any existing files except App.jsx temporarily for testing

---

## Commit Message Format

```
[M3-T1] Write storage.js — localStorage helpers for all five data types
[M3-T2] Write models.js — factory functions for all data models
[M3-T3] Write rollover.js — unfinished task rollover logic
[M3-T4] Test and verify all data layer functions
[M3] Data layer complete — storage, models, rollover all verified
```
