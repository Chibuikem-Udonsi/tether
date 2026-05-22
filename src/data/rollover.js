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
