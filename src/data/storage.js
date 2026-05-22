const KEYS = {
  tasks:     'tether_tasks',
  projects:  'tether_projects',
  plan:      'tether_plan',
  ideas:     'tether_ideas',
  deadlines: 'tether_deadlines',
};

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
