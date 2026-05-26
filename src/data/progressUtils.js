import { getAllItems } from './itemStorage.js';

/**
 * Recursively calculate progress for one Item.
 *
 * Leaf node (no children): 100 if done, 0 if not.
 * Branch node: average of all direct children's progress.
 *
 * @param {object} item   - The Item to calculate for
 * @param {object[]} allItems - Full items array (pass in to avoid re-fetching)
 * @returns {number} 0–100
 */
export function calculateProgress(item, allItems) {
  if (!item.childIds || item.childIds.length === 0) {
    return item.done ? 100 : 0;
  }

  const children = item.childIds
    .map(id => allItems.find(i => i.id === id))
    .filter(Boolean);

  if (children.length === 0) return 0;

  const total = children.reduce((sum, child) => {
    return sum + calculateProgress(child, allItems);
  }, 0);

  return Math.round(total / children.length);
}

/**
 * After ticking an Item, walk up its ancestor chain and recalculate progress
 * on every ancestor. Saves each update to storage.
 *
 * @param {string} itemId - The item that was just ticked
 */
export function bubbleProgress(itemId) {
  const allItems = getAllItems();

  // Find the ticked item
  let item = allItems.find(i => i.id === itemId);
  if (!item) return;

  // Walk up the parentId chain
  let currentId = item.parentId;
  while (currentId) {
    const parent = allItems.find(i => i.id === currentId);
    if (!parent) break;

    const newProgress = calculateProgress(parent, allItems);

    // Mutate the parent item in our snapshot
    const idx = allItems.findIndex(i => i.id === currentId);
    allItems[idx] = { ...parent, progress: newProgress };

    currentId = parent.parentId;
  }

  // One write for the whole chain
  localStorage.setItem('tether_items', JSON.stringify(allItems));
}
