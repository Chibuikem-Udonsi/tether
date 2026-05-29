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
    converted: false,
    convertedTo: null,
  };
}

// Deadline — used in Deadlines screen
export function createDeadline({ title, dueDate, tag = '', itemId = null }) {
  return {
    id: uid(),
    title,
    dueDate,            // 'YYYY-MM-DD'
    tag,
    done: false,
    itemId,             // ID of linked Item (project) — null for single tasks
    progress: 0,        // 0-100 — updated as session tasks are completed
    createdAt: new Date().toISOString(),
    // daysLeft is computed on render, not stored
  };
}
