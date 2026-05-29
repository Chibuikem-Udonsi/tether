import { uid } from '../data/itemModels';
import { getAllItems, saveAllItems } from '../data/itemStorage';

/**
 * Estimates how many work sessions a deadline item requires.
 *
 * - type === 'task'    → 1 session
 * - type === 'project' → one session per linked milestone (childIds.length), min 2
 * - Cap: 7 sessions max
 *
 * @param {Object} deadlineItem  An Item from tether_deadlines
 * @returns {number}
 */
export function estimateSessions(deadlineItem) {
  if (deadlineItem.type === 'task') {
    return 1;
  }

  if (deadlineItem.type === 'project') {
    const milestoneCount = Array.isArray(deadlineItem.childIds)
      ? deadlineItem.childIds.length
      : 0;
    const sessions = Math.max(milestoneCount, 2);
    return Math.min(sessions, 7);
  }

  // Default fallback for any other type
  return Math.min(Math.max(Array.isArray(deadlineItem.childIds) ? deadlineItem.childIds.length : 1, 1), 7);
}

/**
 * Returns every calendar day (as ISO date strings) from fromDate up to
 * but NOT including toDate.
 *
 * Does not filter weekends — the user decides which days are available.
 *
 * @param {string} fromDate  ISO date string "YYYY-MM-DD" (inclusive)
 * @param {string} toDate    ISO date string "YYYY-MM-DD" (exclusive)
 * @returns {string[]}
 */
export function getAvailableDays(fromDate, toDate) {
  const days = [];
  const cursor = new Date(fromDate + 'T00:00:00');
  const end = new Date(toDate + 'T00:00:00');

  while (cursor < end) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const d = String(cursor.getDate()).padStart(2, '0');
    days.push(`${y}-${m}-${d}`);
    cursor.setDate(cursor.getDate() + 1);
  }

  return days;
}

/**
 * Distributes sessions across available days.
 *
 * - If sessions > availableDays.length: one session per day, extras stacked
 *   on the earliest days.
 * - Otherwise: spread evenly, biased toward earlier days.
 *
 * @param {number}   sessions       Number of sessions needed
 * @param {string[]} availableDays  ISO date strings of available days
 * @returns {string[]}  Scheduled date strings, length === sessions
 */
export function distributeSessionsAcrossDays(sessions, availableDays) {
  if (sessions <= 0 || availableDays.length === 0) return [];

  const scheduled = [];

  if (sessions >= availableDays.length) {
    // Stack extras on the earliest days, then one per remaining day
    const extra = sessions - availableDays.length;

    // First `extra + 1` sessions go on day 0 (the earliest day gets all overflow)
    for (let i = 0; i < sessions; i++) {
      if (i < availableDays.length) {
        scheduled.push(availableDays[i]);
      } else {
        // Overflow — prepend to earliest day
        scheduled.unshift(availableDays[0]);
      }
    }
  } else {
    // Spread evenly across available days, bias toward earlier days
    // e.g. 3 sessions / 7 days → indices 0, 2, 4 (every ~2.3 days, floor-biased)
    const step = availableDays.length / sessions;
    for (let i = 0; i < sessions; i++) {
      const dayIndex = Math.floor(i * step);
      scheduled.push(availableDays[dayIndex]);
    }
  }

  return scheduled;
}

/**
 * Builds session task Items for a deadline, one per scheduled date.
 *
 * Each created Item follows the universal Item shape and is linked back to
 * the deadline via `parentId` and `sourceId`.
 *
 * @param {Object}   deadlineItem    The deadline Item
 * @param {string[]} scheduledDates  ISO date strings for each session
 * @returns {Object[]}  Array of new task Items (not yet persisted)
 */
export function buildSessionItems(deadlineItem, scheduledDates) {
  return scheduledDates.map((scheduledDate) => ({
    id: uid(),
    title: `Work on: ${deadlineItem.title}`,
    type: 'task',
    tier: 'daily',
    parentId: deadlineItem.id,
    childIds: [],
    done: false,
    progress: 0,
    doneAt: null,
    date: scheduledDate,
    dueDate: deadlineItem.dueDate,
    tag: 'scheduled',
    rolledOver: false,
    sourceId: deadlineItem.id,
    notes: null,
    createdAt: new Date().toISOString(),
  }));
}

/**
 * Orchestrator — runs the full scheduling pipeline for one deadline Item.
 *
 * 1. Estimates how many sessions are needed
 * 2. Computes available days between today and the due date
 * 3. Distributes sessions across those days
 * 4. Builds the session task Items
 * 5. Persists them into tether_items via itemStorage
 *
 * @param {Object} deadlineItem  The deadline Item to schedule
 * @returns {Object[]}  The newly created session task Items
 */
export function scheduleDeadline(deadlineItem) {
  const today = new Date().toISOString().slice(0, 10);
  const dueDate = deadlineItem.dueDate;

  if (!dueDate) {
    console.warn('Tether scheduleDeadline: deadlineItem has no dueDate — skipping.');
    return [];
  }

  if (dueDate <= today) {
    console.warn('Tether scheduleDeadline: dueDate is today or in the past — skipping.');
    return [];
  }

  const sessions = estimateSessions(deadlineItem);
  const availableDays = getAvailableDays(today, dueDate);
  const scheduledDates = distributeSessionsAcrossDays(sessions, availableDays);
  const sessionItems = buildSessionItems(deadlineItem, scheduledDates);

  if (sessionItems.length > 0) {
    const existing = getAllItems();
    saveAllItems([...existing, ...sessionItems]);
  }

  return sessionItems;
}
