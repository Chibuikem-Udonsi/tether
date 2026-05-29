import { uid } from '../data/itemModels';
import { getAllItems, saveAllItems, updateItem } from '../data/itemStorage';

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
    tier: 'day',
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

/**
 * Detects scheduled session tasks that were missed (undone, past-dated).
 *
 * A miss is a session task where:
 * - `item.tag === 'scheduled'`
 * - `item.done === false`
 * - `item.date` is strictly before today
 *
 * @returns {Object[]}  Array of missed session Items
 */
export function detectMissedSessions() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const allItems = getAllItems();
  return allItems.filter(item => {
    if (item.tag !== 'scheduled' || item.done) return false;
    const sessionDate = new Date(item.date + 'T00:00:00');
    sessionDate.setHours(0, 0, 0, 0);
    return sessionDate < today;
  });
}

/**
 * Reschedules a single missed session to the next available day before its
 * deadline. If no day is available (deadline passed or all slots taken),
 * returns null and leaves the item unchanged.
 *
 * @param {Object} missedItem  A missed session Item
 * @returns {Object|null}  The updated Item, or null if rescheduling is impossible
 */
export function rescheduleMissedSession(missedItem) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');

  const dueDate = missedItem.dueDate;
  if (!dueDate) return null; // can't reschedule without a due date

  // Deadline already passed — don't reschedule
  const dueDateObj = new Date(dueDate + 'T00:00:00');
  dueDateObj.setHours(0, 0, 0, 0);
  if (dueDateObj <= today) return null;

  // Find dates that already have an undone session for this same deadline
  const allItems = getAllItems();
  const existingDates = new Set(
    allItems
      .filter(i => i.sourceId === missedItem.sourceId && !i.done && i.id !== missedItem.id)
      .map(i => i.date ? i.date.slice(0, 10) : null)
      .filter(Boolean)
  );

  // Find the next available day: today or later, before dueDate, not already occupied
  const available = getAvailableDays(todayStr, dueDate);
  const nextDate = available.find(d => !existingDates.has(d)) || todayStr;

  // Update the missed item in storage
  const updated = updateItem(missedItem.id, { date: nextDate, rolledOver: true });
  return updated;
}

/**
 * Orchestrator — detects all missed sessions and reschedules them.
 * Call once on app load. Silent — no UI interruption.
 *
 * @returns {Object[]}  The rescheduled Items (may be empty)
 */
export function runRescheduler() {
  const missed = detectMissedSessions();
  if (missed.length === 0) return [];

  const rescheduled = missed
    .map(rescheduleMissedSession)
    .filter(Boolean);

  console.log(`Tether: rescheduled ${rescheduled.length} missed session(s)`);
  return rescheduled;
}
