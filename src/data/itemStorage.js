const KEY = 'tether_items';

/** Read all Items from storage. Returns Item[]. */
export function getAllItems() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

/** Overwrite the entire items array. */
export function saveAllItems(items) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch (e) {
    console.error('Tether itemStorage error:', e);
  }
}

/** Add a new Item. Returns the new Item. */
export function addItem(item) {
  const items = getAllItems();
  items.push(item);
  saveAllItems(items);
  return item;
}

/** Update a single Item by id. Returns updated Item or null. */
export function updateItem(id, changes) {
  const items = getAllItems();
  const idx = items.findIndex(i => i.id === id);
  if (idx === -1) return null;
  items[idx] = { ...items[idx], ...changes };
  saveAllItems(items);
  return items[idx];
}

/** Delete an Item by id (does not remove from parent's childIds — caller
 *  must handle tree cleanup). Returns boolean. */
export function deleteItem(id) {
  const items = getAllItems();
  const next = items.filter(i => i.id !== id);
  if (next.length === items.length) return false;
  saveAllItems(next);
  return true;
}

/** Get a single Item by id. Returns Item or null. */
export function getItemById(id) {
  return getAllItems().find(i => i.id === id) || null;
}

/** Get all direct children of an Item. */
export function getChildren(parentId) {
  return getAllItems().filter(i => i.parentId === parentId);
}
