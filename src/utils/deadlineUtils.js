/**
 * Read a single deadline from tether_deadlines by id.
 * Returns the deadline object or null if not found.
 *
 * @param {string} id
 * @returns {Object|null}
 */
export function getDeadlineById(id) {
  try {
    const deadlines = JSON.parse(localStorage.getItem('tether_deadlines') || '[]');
    return deadlines.find(d => d.id === id) || null;
  } catch {
    return null;
  }
}

/**
 * Compute how many days until a given due date (exclusive of time).
 * Returns a negative number if the date is in the past.
 *
 * @param {string} dueDateString  ISO date string "YYYY-MM-DD"
 * @returns {number}
 */
export function getDaysUntil(dueDateString) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDateString + 'T00:00:00');
  due.setHours(0, 0, 0, 0);
  return Math.ceil((due - today) / (1000 * 60 * 60 * 24));
}

/**
 * Update the `progress` field of a deadline in tether_deadlines.
 * Progress is the % of its linked session tasks that are done.
 *
 * @param {string} deadlineId  The deadline's id (= the sourceId on session tasks)
 */
export function updateDeadlineProgress(deadlineId) {
  try {
    const allItems = JSON.parse(localStorage.getItem('tether_items') || '[]');
    const sessions = allItems.filter(i => i.sourceId === deadlineId);
    const doneSessions = sessions.filter(i => i.done);
    const progress = sessions.length > 0
      ? Math.round((doneSessions.length / sessions.length) * 100)
      : 0;

    const deadlines = JSON.parse(localStorage.getItem('tether_deadlines') || '[]');
    const updated = deadlines.map(d =>
      d.id === deadlineId ? { ...d, progress } : d
    );
    localStorage.setItem('tether_deadlines', JSON.stringify(updated));
  } catch (e) {
    console.error('Tether deadlineUtils.updateDeadlineProgress error:', e);
  }
}
