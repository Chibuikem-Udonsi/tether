import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock itemStorage before importing schedulerUtils so scheduleDeadline
// never touches a real localStorage call.
vi.mock('../data/itemStorage', () => ({
  getAllItems: vi.fn(() => []),
  saveAllItems: vi.fn(),
}));

import {
  estimateSessions,
  getAvailableDays,
  distributeSessionsAcrossDays,
  buildSessionItems,
  scheduleDeadline,
} from './schedulerUtils';

import { getAllItems, saveAllItems } from '../data/itemStorage';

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
    expect(item.tier).toBe('daily');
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
