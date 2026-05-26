import { createItem } from './itemModels.js';
import { saveAllItems, getAllItems } from './itemStorage.js';
import { calculateProgress } from './progressUtils.js';

const MIGRATION_FLAG = 'tether_v2_migrated';

/** Returns true if migration has already run. */
export function isMigrated() {
  return localStorage.getItem(MIGRATION_FLAG) === 'true';
}

/**
 * Run the V1 → V2 migration.
 * Call this once on app boot, gated by isMigrated().
 */
export function runMigration() {
  if (isMigrated()) return;

  const existingItems = getAllItems();
  const migrated = [...existingItems];

  // ── Migrate V1 goals (from tether_plan) ──────────────────────────────────
  try {
    const rawGoals = JSON.parse(localStorage.getItem('tether_plan') || '[]');
    rawGoals.forEach(g => {
      migrated.push(createItem({
        id: g.id,
        title: g.text || '',
        type: 'goal',
        tier: g.tier === 'month' ? 'month' : 'week',
        done: g.done ?? false,
        progress: g.progress || 0, // Will be computed or kept as is
        createdAt: new Date().toISOString(),
      }));
    });
  } catch (e) {
    console.warn('[Tether migration] Could not migrate goals:', e);
  }

  // ── Migrate V1 tasks (from tether_tasks) ──────────────────────────────────
  try {
    const rawTasks = JSON.parse(localStorage.getItem('tether_tasks') || '[]');
    rawTasks.forEach(t => {
      migrated.push(createItem({
        id: t.id,
        title: t.text || '',
        type: 'task',
        tier: 'day',
        date: t.date || null,
        done: t.done ?? false,
        doneAt: t.doneAt || null,
        rolledOver: t.rolledOver ?? false,
        tag: t.tag || null,
        createdAt: new Date().toISOString(),
      }));
    });
  } catch (e) {
    console.warn('[Tether migration] Could not migrate tasks:', e);
  }

  // ── Migrate V1 projects (from tether_projects, reconstructing hierarchy) ──
  try {
    const rawProjects = JSON.parse(localStorage.getItem('tether_projects') || '[]');
    rawProjects.forEach(p => {
      const projectChildIds = [];

      // Migrate nested milestones
      if (p.milestones && Array.isArray(p.milestones)) {
        p.milestones.forEach(m => {
          const milestoneChildIds = [];

          // Migrate nested milestone tasks
          if (m.tasks && Array.isArray(m.tasks)) {
            m.tasks.forEach(t => {
              migrated.push(createItem({
                id: t.id,
                title: t.text || '',
                type: 'task',
                tier: 'day',
                date: null, // Project milestone tasks don't have a specific day in V1
                parentId: m.id,
                done: t.done ?? false,
                createdAt: new Date().toISOString(),
              }));
              milestoneChildIds.push(t.id);
            });
          }

          migrated.push(createItem({
            id: m.id,
            title: m.title || '',
            type: 'milestone',
            tier: null,
            parentId: p.id,
            childIds: milestoneChildIds,
            done: m.done ?? false,
            createdAt: new Date().toISOString(),
          }));
          projectChildIds.push(m.id);
        });
      }

      migrated.push(createItem({
        id: p.id,
        title: p.name || '',
        type: 'project',
        tier: null,
        childIds: projectChildIds,
        tag: p.color || 'project', // Keep color/tag mapping
        done: false, // Projects in V1 did not have a direct complete state
        createdAt: new Date().toISOString(),
      }));
    });
  } catch (e) {
    console.warn('[Tether migration] Could not migrate projects:', e);
  }

  // Deduplicate by id before saving (in case tether_items already had some)
  const seen = new Set();
  const deduped = migrated.filter(item => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });

  // Recalculate progress for all migrated branch items to ensure V2 structural integrity
  deduped.forEach(item => {
    if (item.type === 'milestone' || item.type === 'project') {
      item.progress = calculateProgress(item, deduped);
    }
  });

  saveAllItems(deduped);
  localStorage.setItem(MIGRATION_FLAG, 'true');

  console.info(`[Tether migration] Complete. ${deduped.length} items saved.`);

  if (typeof window !== 'undefined') {
    window.__tetherDebug = {
      getAllItems,
      runMigration
    };
  }
}
