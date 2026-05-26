// Generates a unique ID
export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export const ITEM_TYPES = {
  GOAL: 'goal',
  PROJECT: 'project',
  MILESTONE: 'milestone',
  TASK: 'task',
};

export const ITEM_TIERS = {
  YEAR: 'year',
  MONTH: 'month',
  WEEK: 'week',
  DAY: 'day',
};

export const ITEM_TAGS = ['project', 'study', 'errand', 'family', 'media'];

/**
 * Factory — call this to create any Item.
 * Only pass what you know; everything else gets a safe default.
 */
export function createItem(overrides = {}) {
  return {
    id: uid(),
    title: '',
    type: ITEM_TYPES.TASK,
    tier: ITEM_TIERS.DAY,
    parentId: null,
    childIds: [],
    done: false,
    progress: 0,
    doneAt: null,
    date: null,
    dueDate: null,
    tag: null,
    rolledOver: false,
    sourceId: null,
    notes: null,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}
