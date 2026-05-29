/**
 * notificationUtils.js
 * Escalating browser notifications for upcoming deadlines.
 * V3-M4 — one notification per deadline per day, three urgency tiers.
 */

import { getDaysUntil } from './deadlineUtils.js';

// ---------------------------------------------------------------------------
// T1 — Permission
// ---------------------------------------------------------------------------

/**
 * Request browser notification permission.
 * Returns 'granted' | 'denied' | 'unsupported'.
 * Safe to call multiple times — returns early if already decided.
 */
export async function requestNotificationPermission() {
  if (!('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';

  const result = await Notification.requestPermission();
  return result;
}

// ---------------------------------------------------------------------------
// T2 — Notify-once-per-day tracking
// ---------------------------------------------------------------------------

const NOTIFY_LOG_KEY = 'tether_notify_log';

/**
 * Returns true if this deadline has NOT been notified yet today.
 * @param {string} deadlineId
 * @returns {boolean}
 */
export function shouldNotifyToday(deadlineId) {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const log = JSON.parse(localStorage.getItem(NOTIFY_LOG_KEY) || '{}');
    return log[deadlineId] !== today;
  } catch {
    return true;
  }
}

/**
 * Record that this deadline was notified today so it won't fire again
 * until the next calendar day.
 * @param {string} deadlineId
 */
export function markNotifiedToday(deadlineId) {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const log = JSON.parse(localStorage.getItem(NOTIFY_LOG_KEY) || '{}');
    log[deadlineId] = today;
    localStorage.setItem(NOTIFY_LOG_KEY, JSON.stringify(log));
  } catch {
    // localStorage unavailable — silently skip
  }
}

// ---------------------------------------------------------------------------
// T3 — Urgency-tier message builder
// ---------------------------------------------------------------------------

/**
 * Build the notification title + body for a given deadline.
 * Returns null if the deadline is too far away or already passed.
 *
 * Urgency tiers:
 *   days < 0   → null  (already passed)
 *   days > 5   → null  (not urgent yet)
 *   days === 0 → 🚨 Critical — due today
 *   days === 1 → ⚠️ Urgent   — due tomorrow
 *   days <= 4  → Firm        — due in N days
 *   days === 5 → Gentle      — heads up
 *
 * @param {{ id: string, title: string, dueDate: string }} deadline
 * @returns {{ title: string, body: string } | null}
 */
export function getNotificationForDeadline(deadline) {
  const days = getDaysUntil(deadline.dueDate);

  if (days < 0) return null; // already passed
  if (days > 5) return null; // not urgent yet

  let title, body;

  if (days === 0) {
    title = '🚨 Due today';
    body = `${deadline.title} is due today.`;
  } else if (days === 1) {
    title = '⚠️ Due tomorrow';
    body = `${deadline.title} is due tomorrow.`;
  } else if (days <= 4) {
    title = "Don't forget";
    body = `${deadline.title} is due in ${days} days.`;
  } else {
    // days === 5
    title = 'Heads up';
    body = `${deadline.title} is due in ${days} days.`;
  }

  return { title, body };
}

// ---------------------------------------------------------------------------
// T4 — Orchestrator
// ---------------------------------------------------------------------------

/**
 * Read all deadlines, fire a browser notification for each one that:
 *   - is not done
 *   - has not been notified today
 *   - falls within the 0-5 day urgency window
 *
 * Safe to call on every app load — the notify-log prevents duplicates.
 */
export function runNotifications() {
  if (!('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  let deadlines;
  try {
    deadlines = JSON.parse(localStorage.getItem('tether_deadlines') || '[]');
  } catch {
    return;
  }

  for (const deadline of deadlines) {
    if (deadline.done) continue;
    if (!shouldNotifyToday(deadline.id)) continue;

    const notification = getNotificationForDeadline(deadline);
    if (!notification) continue;

    new Notification(notification.title, {
      body: notification.body,
      icon: '/icons/icon-192.png', // matches PWA icon in vite.config.js
      tag: `deadline-${deadline.id}`, // prevents duplicate system notifications
    });

    markNotifiedToday(deadline.id);
  }
}
