import { useState, useRef } from 'react';
import TaskCard from '../components/TaskCard.jsx';
import AddButton from '../components/AddButton.jsx';
import InputSheet from '../components/InputSheet.jsx';
import { getAllItems, addItem, updateItem, deleteItem } from '../data/itemStorage.js';
import { createItem, ITEM_TYPES, ITEM_TIERS } from '../data/itemModels.js';
import { bubbleProgress } from '../data/progressUtils.js';
import { getDeadlineById, getDaysUntil, updateDeadlineProgress } from '../utils/deadlineUtils.js';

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
  const [showInput, setShowInput] = useState(false);
  const [newItemId, setNewItemId] = useState(null);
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


  // Toggle task status
  function handleToggle(item) {
    if (item.done) return; // Locked: completed tasks can only be reopened via context menu (press-and-hold)
    const timeStr = formatTime();
    updateItem(item.id, { done: true, doneAt: timeStr });
    bubbleProgress(item.id);
    // If this was a scheduled session, recalculate the linked deadline's progress
    if (item.sourceId) {
      updateDeadlineProgress(item.sourceId);
    }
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
            <span className="empty-state-icon">☀️</span>
            <span className="empty-state-text">Nothing scheduled. Add a task or pull from a goal.</span>
          </div>
        ) : (
          todayTasks.map(item => (
            <div 
              key={item.id} 
              className="task-card-wrapper"
              data-new={item.id === newItemId ? 'true' : undefined}
              onAnimationEnd={() => { if (item.id === newItemId) setNewItemId(null) }}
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
              {item.tag === 'scheduled' && item.sourceId && (() => {
                const deadline = getDeadlineById(item.sourceId);
                if (!deadline) return null;
                const daysLeft = getDaysUntil(deadline.dueDate);
                return (
                  <span className={`scheduled-chip${daysLeft <= 3 ? ' scheduled-chip--urgent' : ''}`}>
                    📅 {deadline.title} · {daysLeft}d left
                  </span>
                );
              })()}
              {item.tag === 'scheduled' && item.rolledOver && (
                <span className="rescheduled-chip">↩ rescheduled</span>
              )}
              <TaskCard
                text={item.title}
                done={item.done}
                tag={item.tag}
                doneAt={item.doneAt}
                rolledOver={item.tag === 'scheduled' ? false : item.rolledOver}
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

        <AddButton label="add task" onClick={() => setShowInput(true)} />

        <InputSheet
          open={showInput}
          onClose={() => setShowInput(false)}
          onSubmit={(text, tag) => {
            const newItem = createItem({
              title: text,
              type: ITEM_TYPES.TASK,
              tier: ITEM_TIERS.DAY,
              date: todayStr(),
              tag: tag || null,
              parentId: null,
            });
            addItem(newItem);
            setNewItemId(newItem.id);
            syncItems();
          }}
          label="NEW TASK"
          placeholder="What needs doing..."
          submitLabel="Add task"
          showTags={true}
          showVoice={true}
        />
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

