import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock itemStorage before importing schedulerUtils so scheduleDeadline
// never touches a real localStorage call.
vi.mock('../data/itemStorage', () => ({
  getAllItems: vi.fn(() => []),
  saveAllItems: vi.fn(),
  updateItem: vi.fn((id, changes) => ({ id, ...changes })),
}));

import {
  estimateSessions,
  getAvailableDays,
  distributeSessionsAcrossDays,
  buildSessionItems,
  scheduleDeadline,
  detectMissedSessions,
  rescheduleMissedSession,
  runRescheduler,
} from './schedulerUtils';

import { getAllItems, saveAllItems, updateItem } from '../data/itemStorage';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Minimal deadline Item factory used throughout the tests. */
function makeDeadline(overrides = {}) {
  return {
    id: 'deadline-1',
    title: 'Finish report',
    type: 'task',
    childIds: [],
    dueDate: '2099-12-31',
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// estimateSessions
// ---------------------------------------------------------------------------

describe('estimateSessions', () => {
  it('returns 1 for type === "task"', () => {
    const item = makeDeadline({ type: 'task', childIds: [] });
    expect(estimateSessions(item)).toBe(1);
  });

  it('returns 1 for type === "task" regardless of childIds', () => {
    const item = makeDeadline({ type: 'task', childIds: ['a', 'b', 'c'] });
    expect(estimateSessions(item)).toBe(1);
  });

  it('returns childIds.length for a project with 3 milestones', () => {
    const item = makeDeadline({ type: 'project', childIds: ['m1', 'm2', 'm3'] });
    expect(estimateSessions(item)).toBe(3);
  });

  it('returns minimum 2 for a project with 0 milestones', () => {
    const item = makeDeadline({ type: 'project', childIds: [] });
    expect(estimateSessions(item)).toBe(2);
  });

  it('caps at 7 for a project with 10 milestones', () => {
    const ids = Array.from({ length: 10 }, (_, i) => `m${i}`);
    const item = makeDeadline({ type: 'project', childIds: ids });
    expect(estimateSessions(item)).toBe(7);
  });
});

// ---------------------------------------------------------------------------
// getAvailableDays
// ---------------------------------------------------------------------------

describe('getAvailableDays', () => {
  it('returns 5 items for a 5-day range', () => {
    const days = getAvailableDays('2026-06-01', '2026-06-06');
    expect(days).toHaveLength(5);
    expect(days[0]).toBe('2026-06-01');
    expect(days[4]).toBe('2026-06-05');
  });

  it('returns 1 item when fromDate and toDate are one day apart', () => {
    const days = getAvailableDays('2026-06-01', '2026-06-02');
    expect(days).toHaveLength(1);
    expect(days[0]).toBe('2026-06-01');
  });

  it('returns an empty array when fromDate === toDate (exclusive end)', () => {
    const days = getAvailableDays('2026-06-01', '2026-06-01');
    expect(days).toHaveLength(0);
  });

  it('crosses a month boundary correctly', () => {
    const days = getAvailableDays('2026-01-30', '2026-02-02');
    expect(days).toEqual(['2026-01-30', '2026-01-31', '2026-02-01']);
  });

  it('returns ISO date strings (YYYY-MM-DD format)', () => {
    const days = getAvailableDays('2026-06-01', '2026-06-04');
    days.forEach(d => expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/));
  });
});

// ---------------------------------------------------------------------------
// distributeSessionsAcrossDays
// ---------------------------------------------------------------------------

describe('distributeSessionsAcrossDays', () => {
  it('spreads 3 sessions across 7 days — no duplicates, length === 3', () => {
    const days = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'];
    const result = distributeSessionsAcrossDays(3, days);
    expect(result).toHaveLength(3);
    // All returned dates must come from the available pool
    result.forEach(d => expect(days).toContain(d));
  });

  it('biases spread toward earlier days (first date comes from first half)', () => {
    const days = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'];
    const result = distributeSessionsAcrossDays(3, days);
    expect(result[0]).toBe('d1'); // first session always on earliest day
  });

  it('stacks extras on first days when sessions > days (5 sessions / 3 days)', () => {
    const days = ['d1', 'd2', 'd3'];
    const result = distributeSessionsAcrossDays(5, days);
    expect(result).toHaveLength(5);
    // All returned dates must come from the available pool
    result.forEach(d => expect(days).toContain(d));
    // The earliest day must appear more than once (overflow stacked there)
    const d1Count = result.filter(d => d === 'd1').length;
    expect(d1Count).toBeGreaterThan(1);
  });

  it('handles sessions === days.length (1 session per day)', () => {
    const days = ['d1', 'd2', 'd3'];
    const result = distributeSessionsAcrossDays(3, days);
    expect(result).toHaveLength(3);
    expect(result).toContain('d1');
    expect(result).toContain('d2');
    expect(result).toContain('d3');
  });

  it('returns empty array for 0 sessions', () => {
    expect(distributeSessionsAcrossDays(0, ['d1', 'd2'])).toEqual([]);
  });

  it('returns empty array for empty availableDays', () => {
    expect(distributeSessionsAcrossDays(3, [])).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// buildSessionItems
// ---------------------------------------------------------------------------

describe('buildSessionItems', () => {
  const deadline = makeDeadline({
    id: 'dl-99',
    title: 'Submit thesis',
    type: 'project',
    dueDate: '2026-09-01',
  });

  it('returns one Item per scheduled date', () => {
    const dates = ['2026-06-01', '2026-06-05', '2026-06-10'];
    const items = buildSessionItems(deadline, dates);
    expect(items).toHaveLength(3);
  });

  it('each Item has the correct full shape matching the Item schema', () => {
    const dates = ['2026-06-01'];
    const [item] = buildSessionItems(deadline, dates);

    expect(item.id).toBeDefined();
    expect(item.title).toBe('Work on: Submit thesis');
    expect(item.type).toBe('task');
    expect(item.tier).toBe('day');
    expect(item.parentId).toBe('dl-99');
    expect(item.childIds).toEqual([]);
    expect(item.done).toBe(false);
    expect(item.progress).toBe(0);
    expect(item.doneAt).toBeNull();
    expect(item.date).toBe('2026-06-01');
    expect(item.dueDate).toBe('2026-09-01');
    expect(item.tag).toBe('scheduled');
    expect(item.rolledOver).toBe(false);
    expect(item.sourceId).toBe('dl-99');
    expect(item.notes).toBeNull();
    expect(item.createdAt).toBeDefined();
  });

  it('sets sourceId to deadlineItem.id', () => {
    const [item] = buildSessionItems(deadline, ['2026-06-01']);
    expect(item.sourceId).toBe(deadline.id);
  });

  it('each Item gets a unique id', () => {
    const dates = ['2026-06-01', '2026-06-02', '2026-06-03'];
    const items = buildSessionItems(deadline, dates);
    const ids = items.map(i => i.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(3);
  });

  it('returns empty array for empty scheduledDates', () => {
    expect(buildSessionItems(deadline, [])).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// scheduleDeadline
// ---------------------------------------------------------------------------

describe('scheduleDeadline', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getAllItems.mockReturnValue([]);
  });

  it('calls saveAllItems once with the new session tasks appended', () => {
    const deadline = makeDeadline({
      type: 'task',
      dueDate: '2099-12-31', // far future — guarantees available days
    });

    const result = scheduleDeadline(deadline);

    expect(saveAllItems).toHaveBeenCalledTimes(1);
    expect(result.length).toBeGreaterThan(0);
  });

  it('merges new session items with existing items when saving', () => {
    const existing = [{ id: 'old-1', title: 'Pre-existing task' }];
    getAllItems.mockReturnValue(existing);

    const deadline = makeDeadline({ type: 'task', dueDate: '2099-12-31' });
    scheduleDeadline(deadline);

    const saved = saveAllItems.mock.calls[0][0];
    // Existing item is still present
    expect(saved.find(i => i.id === 'old-1')).toBeDefined();
    // At least one new scheduled task was added
    expect(saved.some(i => i.tag === 'scheduled')).toBe(true);
  });

  it('returns an empty array and does NOT call saveAllItems when dueDate is missing', () => {
    const deadline = makeDeadline({ dueDate: null });
    const result = scheduleDeadline(deadline);
    expect(result).toEqual([]);
    expect(saveAllItems).not.toHaveBeenCalled();
  });

  it('returns an empty array and does NOT call saveAllItems when dueDate is in the past', () => {
    const deadline = makeDeadline({ dueDate: '2000-01-01' });
    const result = scheduleDeadline(deadline);
    expect(result).toEqual([]);
    expect(saveAllItems).not.toHaveBeenCalled();
  });

  it('all returned items have tag: "scheduled" and correct sourceId', () => {
    const deadline = makeDeadline({ id: 'dl-abc', type: 'task', dueDate: '2099-12-31' });
    const result = scheduleDeadline(deadline);
    result.forEach(item => {
      expect(item.tag).toBe('scheduled');
      expect(item.sourceId).toBe('dl-abc');
    });
  });
});

// ---------------------------------------------------------------------------
// detectMissedSessions
// ---------------------------------------------------------------------------

describe('detectMissedSessions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-10T00:00:00'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function makeSession(overrides = {}) {
    return {
      id: 'sess-1',
      tag: 'scheduled',
      done: false,
      date: '2026-06-09', // yesterday by default
      sourceId: 'deadline-1',
      dueDate: '2026-12-31',
      ...overrides,
    };
  }

  it('returns sessions with a past date that are undone', () => {
    const missed = makeSession({ date: '2026-06-09' });
    getAllItems.mockReturnValue([missed]);
    const result = detectMissedSessions();
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('sess-1');
  });

  it('excludes sessions scheduled for today', () => {
    const todaySession = makeSession({ date: '2026-06-10' });
    getAllItems.mockReturnValue([todaySession]);
    expect(detectMissedSessions()).toHaveLength(0);
  });

  it('excludes sessions scheduled for a future date', () => {
    const futureSession = makeSession({ date: '2026-06-15' });
    getAllItems.mockReturnValue([futureSession]);
    expect(detectMissedSessions()).toHaveLength(0);
  });

  it('excludes done sessions even if the date is in the past', () => {
    const doneSession = makeSession({ date: '2026-06-08', done: true });
    getAllItems.mockReturnValue([doneSession]);
    expect(detectMissedSessions()).toHaveLength(0);
  });

  it('excludes items that are not tagged "scheduled"', () => {
    const regularTask = makeSession({ tag: null });
    getAllItems.mockReturnValue([regularTask]);
    expect(detectMissedSessions()).toHaveLength(0);
  });

  it('returns multiple missed sessions when several qualify', () => {
    const items = [
      makeSession({ id: 'a', date: '2026-06-08' }),
      makeSession({ id: 'b', date: '2026-06-09' }),
      makeSession({ id: 'c', date: '2026-06-10' }), // today — excluded
    ];
    getAllItems.mockReturnValue(items);
    const result = detectMissedSessions();
    expect(result).toHaveLength(2);
    expect(result.map(r => r.id)).toEqual(expect.arrayContaining(['a', 'b']));
  });
});

// ---------------------------------------------------------------------------
// rescheduleMissedSession
// ---------------------------------------------------------------------------

describe('rescheduleMissedSession', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-10T00:00:00'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function makeMissed(overrides = {}) {
    return {
      id: 'missed-1',
      tag: 'scheduled',
      done: false,
      date: '2026-06-09',
      sourceId: 'dl-1',
      dueDate: '2026-12-31',
      ...overrides,
    };
  }

  it('returns null when dueDate is missing', () => {
    const item = makeMissed({ dueDate: null });
    getAllItems.mockReturnValue([item]);
    expect(rescheduleMissedSession(item)).toBeNull();
  });

  it('returns null when the deadline has already passed (dueDate === today)', () => {
    const item = makeMissed({ dueDate: '2026-06-10' }); // today — counts as passed
    getAllItems.mockReturnValue([item]);
    expect(rescheduleMissedSession(item)).toBeNull();
  });

  it('returns null when dueDate is in the past', () => {
    const item = makeMissed({ dueDate: '2026-06-09' });
    getAllItems.mockReturnValue([item]);
    expect(rescheduleMissedSession(item)).toBeNull();
  });

  it('reschedules to today when no conflicting sessions exist', () => {
    const item = makeMissed({ dueDate: '2026-12-31' });
    getAllItems.mockReturnValue([item]);
    updateItem.mockImplementation((id, changes) => ({ ...item, ...changes }));
    const result = rescheduleMissedSession(item);
    expect(result).not.toBeNull();
    expect(result.date).toBe('2026-06-10');
    expect(result.rolledOver).toBe(true);
    expect(updateItem).toHaveBeenCalledWith('missed-1', expect.objectContaining({
      date: '2026-06-10',
      rolledOver: true,
    }));
  });

  it('skips today and picks next free day when today is already occupied', () => {
    const missed = makeMissed({ id: 'missed-1', dueDate: '2026-12-31' });
    const conflicting = {
      id: 'existing-1',
      sourceId: 'dl-1',
      done: false,
      date: '2026-06-10', // today is already taken
    };
    getAllItems.mockReturnValue([missed, conflicting]);
    updateItem.mockImplementation((id, changes) => ({ ...missed, ...changes }));
    const result = rescheduleMissedSession(missed);
    expect(result.date).toBe('2026-06-11'); // tomorrow
    expect(result.rolledOver).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// runRescheduler
// ---------------------------------------------------------------------------

describe('runRescheduler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-10T00:00:00'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns an empty array and does nothing when there are no missed sessions', () => {
    getAllItems.mockReturnValue([
      { id: 'a', tag: 'scheduled', done: false, date: '2026-06-15', sourceId: 'dl-1', dueDate: '2026-12-31' },
    ]);
    const result = runRescheduler();
    expect(result).toEqual([]);
    expect(updateItem).not.toHaveBeenCalled();
  });

  it('reschedules two missed sessions and returns both', () => {
    const missedA = { id: 'a', tag: 'scheduled', done: false, date: '2026-06-08', sourceId: 'dl-1', dueDate: '2026-12-31' };
    const missedB = { id: 'b', tag: 'scheduled', done: false, date: '2026-06-09', sourceId: 'dl-2', dueDate: '2026-12-31' };
    getAllItems.mockReturnValue([missedA, missedB]);
    updateItem.mockImplementation((id, changes) => {
      const base = id === 'a' ? missedA : missedB;
      return { ...base, ...changes };
    });
    const result = runRescheduler();
    expect(result).toHaveLength(2);
    result.forEach(r => {
      expect(r.rolledOver).toBe(true);
      expect(r.date >= '2026-06-10').toBe(true);
    });
    expect(updateItem).toHaveBeenCalledTimes(2);
  });
});
