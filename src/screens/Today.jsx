import { useState, useRef } from 'react';
import TaskCard from '../components/TaskCard.jsx';
import AddButton from '../components/AddButton.jsx';
import { getAllItems, addItem, updateItem, deleteItem } from '../data/itemStorage.js';
import { createItem, ITEM_TYPES, ITEM_TIERS } from '../data/itemModels.js';
import { bubbleProgress } from '../data/progressUtils.js';

// Today's date nicely formatted for the header subtitle
const todayHeaderStr = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

// Today's date as YYYY-MM-DD
function todayStr() {
  return new Date().toISOString().split('T')[0];
}

// Time formatting helper "h:mm am/pm"
function formatTime(date = new Date()) {
  return date.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  }).toLowerCase();
}

export default function Today() {
  const [allItems, setAllItems] = useState(() => getAllItems());
  const [inputText, setInputText] = useState('');
  const [inputTag, setInputTag] = useState('');
  const [showInput, setShowInput] = useState(false);
  const [contextItem, setContextItem] = useState(null);
  const [showRollover, setShowRollover] = useState(false);
  const [rolloverIds, setRolloverIds] = useState(new Set());

  const holdTimers = useRef({});

  // Sync helper
  function syncItems() {
    setAllItems(getAllItems());
  }

  // Helper — get parent title from allItems
  function getParentTitle(parentId) {
    const parent = allItems.find(i => i.id === parentId);
    return parent?.title || null;
  }

  // Add impromptu task
  function handleAdd() {
    if (!inputText.trim()) return;
    addItem(createItem({
      title: inputText.trim(),
      type: ITEM_TYPES.TASK,
      tier: ITEM_TIERS.DAY,
      date: todayStr(),
      tag: inputTag || null,
      parentId: null,
    }));
    setInputText('');
    setInputTag('');
    setShowInput(false);
    syncItems();
  }

  // Toggle task status
  function handleToggle(item) {
    if (item.done) return; // Locked: completed tasks can only be reopened via context menu (press-and-hold)
    const timeStr = formatTime();
    updateItem(item.id, { done: true, doneAt: timeStr });
    bubbleProgress(item.id);
    syncItems();
  }

  // Delete task
  function handleDelete(item) {
    if (item.parentId) {
      const parent = allItems.find(i => i.id === item.parentId);
      if (parent) {
        updateItem(item.parentId, {
          childIds: parent.childIds.filter(id => id !== item.id)
        });
      }
    }
    deleteItem(item.id);
    if (item.parentId) bubbleProgress(item.parentId);
    syncItems();
  }

  // Press and hold handlers
  function handlePressStart(item) {
    if (!item.done) return; // Only for completed tasks
    holdTimers.current[item.id] = setTimeout(() => {
      setContextItem(item);
    }, 500);
  }

  function handlePressEnd(item) {
    if (holdTimers.current[item.id]) {
      clearTimeout(holdTimers.current[item.id]);
    }
  }

  // Reopen task from context menu
  function handleReopen(item) {
    updateItem(item.id, { done: false, doneAt: null });
    bubbleProgress(item.id);
    setContextItem(null);
    syncItems();
  }

  // Move task to tomorrow from context menu
  function handleMoveToTomorrow(item) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    updateItem(item.id, {
      date: tomorrowStr,
      rolledOver: true,
      done: false,
      doneAt: null,
    });
    bubbleProgress(item.id);
    setContextItem(null);
    syncItems();
  }

  // Rollover selection toggle
  function toggleRolloverSelection(id) {
    setRolloverIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  // Execute rollover
  function handleRollover() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    rolloverIds.forEach(id => {
      updateItem(id, {
        date: tomorrowStr,
        rolledOver: true,
      });
    });

    setShowRollover(false);
    setRolloverIds(new Set());
    syncItems();
  }

  // Filter tasks for today's date only
  const todayTasks = allItems.filter(item => 
    item.tier === 'day' && item.date === todayStr()
  );

  const undoneTasks = todayTasks.filter(item => !item.done);

  return (
    <div>
      <div className="screen-header">
        <div className="screen-title">Today</div>
        <div className="screen-subtitle">{todayHeaderStr}</div>
      </div>

      <div className="screen-pad">
        {todayTasks.length === 0 ? (
          <div className="empty-state">
            <p>Nothing here yet</p>
          </div>
        ) : (
          todayTasks.map(item => (
            <div 
              key={item.id} 
              className="task-card-wrapper"
              onTouchStart={() => handlePressStart(item)}
              onTouchEnd={() => handlePressEnd(item)}
              onMouseDown={() => handlePressStart(item)}
              onMouseUp={() => handlePressEnd(item)}
              onMouseLeave={() => handlePressEnd(item)}
            >
              {item.parentId && (
                <span className="task-from">
                  from → {getParentTitle(item.parentId)}
                </span>
              )}
              <TaskCard
                text={item.title}
                done={item.done}
                tag={item.tag}
                doneAt={item.doneAt}
                rolledOver={item.rolledOver}
                onToggle={() => handleToggle(item)}
                onDelete={() => handleDelete(item)}
              />
            </div>
          ))
        )}

        {undoneTasks.length > 0 && (
          <button
            className="end-of-day-btn"
            onClick={() => {
              setRolloverIds(new Set(undoneTasks.map(t => t.id)));
              setShowRollover(true);
            }}
          >
            end of day →
          </button>
        )}

        {showInput ? (
          <div className="input-row" style={{ marginTop: 'var(--space-md)' }}>
            <input
              className="text-input"
              placeholder="Task name..."
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleAdd();
                if (e.key === 'Escape') setShowInput(false);
              }}
              autoFocus
            />
            <select
              className="tag-select"
              value={inputTag}
              onChange={e => setInputTag(e.target.value)}
            >
              <option value="">no tag</option>
              <option value="project">project</option>
              <option value="study">study</option>
              <option value="errand">errand</option>
              <option value="family">family</option>
              <option value="media">media</option>
            </select>
            <button className="confirm-btn" onClick={handleAdd}>Add</button>
          </div>
        ) : (
          <AddButton label="add task" onClick={() => setShowInput(true)} />
        )}
      </div>

      {contextItem && (
        <div className="context-overlay" onClick={() => setContextItem(null)}>
          <div className="context-menu" onClick={e => e.stopPropagation()}>
            <button onClick={() => handleReopen(contextItem)}>Reopen task</button>
            <button onClick={() => handleMoveToTomorrow(contextItem)}>Move to tomorrow</button>
            <button onClick={() => { handleDelete(contextItem); setContextItem(null); }}>Delete</button>
            <button onClick={() => setContextItem(null)}>Cancel</button>
          </div>
        </div>
      )}

      {showRollover && (
        <div className="rollover-overlay" onClick={() => setShowRollover(false)}>
          <div className="rollover-sheet" onClick={e => e.stopPropagation()}>
            <div className="rollover-header">
              <span className="rollover-title">End of day</span>
              <span className="rollover-sub">
                {undoneTasks.length} task{undoneTasks.length !== 1 ? 's' : ''} unfinished.
                Select what to roll to tomorrow.
              </span>
            </div>

            <div className="rollover-list">
              {undoneTasks.map(task => (
                <label key={task.id} className="rollover-row">
                  <input
                    type="checkbox"
                    checked={rolloverIds.has(task.id)}
                    onChange={() => toggleRolloverSelection(task.id)}
                  />
                  <span>{task.title}</span>
                </label>
              ))}
            </div>

            <div className="rollover-actions">
              <button
                className="confirm-btn"
                onClick={handleRollover}
              >
                Roll selected to tomorrow
              </button>
              <button
                className="dismiss-btn"
                onClick={() => setShowRollover(false)}
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

