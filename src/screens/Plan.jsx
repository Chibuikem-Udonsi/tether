import { useState } from 'react';
import ProgressBar from '../components/ProgressBar.jsx';
import AddButton from '../components/AddButton.jsx';
import InputSheet from '../components/InputSheet.jsx';
import { getAllItems, addItem, updateItem, deleteItem } from '../data/itemStorage.js';
import { createItem, ITEM_TYPES, ITEM_TIERS } from '../data/itemModels.js';
import { calculateProgress, bubbleProgress } from '../data/progressUtils.js';

export default function Plan() {
  const [allItems, setAllItems] = useState(() => getAllItems());
  const [activeTab, setActiveTab] = useState('week'); // 'week' or 'month'
  const [expandedIds, setExpandedIds] = useState(new Set());
  
  const [showInput, setShowInput] = useState(false);
  const [newItemId, setNewItemId] = useState(null);

  // Input state for adding a child to a specific parent (goal or milestone)
  const [addingChildTo, setAddingChildTo] = useState(null); // parentId (string) or null
  const [childInputText, setChildInputText] = useState('');

  // Helper to sync the in-memory items from storage
  function syncItems() {
    setAllItems(getAllItems());
  }

  // Get direct children of a parent item
  function getChildren(parentId) {
    return allItems.filter(i => i.parentId === parentId);
  }

  // Toggle expand/collapse state for an item card/row
  function toggleExpand(id) {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }


  // Add milestone under goal, or task under milestone
  function handleAddChild(parentId) {
    if (!childInputText.trim()) return;
    const parent = allItems.find(i => i.id === parentId);
    if (!parent) return;

    let childType;
    let childTier;
    let childDate = null;

    if (parent.type === ITEM_TYPES.GOAL || parent.type === ITEM_TYPES.PROJECT) {
      childType = ITEM_TYPES.MILESTONE;
      childTier = ITEM_TIERS.WEEK;
    } else if (parent.type === ITEM_TYPES.MILESTONE) {
      childType = ITEM_TYPES.TASK;
      childTier = ITEM_TIERS.DAY;
      childDate = new Date().toISOString().split('T')[0];
    } else {
      return; // Fallback for invalid types
    }

    const child = createItem({
      title: childInputText.trim(),
      type: childType,
      tier: childTier,
      date: childDate,
      parentId: parentId,
    });

    addItem(child);

    // Update parent's childIds
    updateItem(parentId, {
      childIds: [...parent.childIds, child.id]
    });

    setAddingChildTo(null);
    setChildInputText('');
    syncItems();
  }

  // Toggle item done status
  function handleToggleDone(item) {
    const nextDone = !item.done;
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase();
    
    updateItem(item.id, {
      done: nextDone,
      doneAt: nextDone ? timeStr : null,
    });
    
    bubbleProgress(item.id);
    syncItems();
  }

  // Delete goal, milestone, or task
  function handleDelete(item) {
    // Clean up from parent's childIds if it exists
    if (item.parentId) {
      const parent = allItems.find(i => i.id === item.parentId);
      if (parent) {
        updateItem(item.parentId, {
          childIds: parent.childIds.filter(id => id !== item.id)
        });
      }
    }
    deleteItem(item.id);
    if (item.parentId) {
      bubbleProgress(item.parentId);
    }
    syncItems();
  }

  // Filter top-level goals for the active tab (week or month)
  const visibleGoals = allItems.filter(
    item => (item.type === ITEM_TYPES.GOAL || item.type === ITEM_TYPES.PROJECT) && 
            item.tier === (activeTab === 'week' ? ITEM_TIERS.WEEK : ITEM_TIERS.MONTH) && 
            item.parentId === null
  );

  return (
    <div>
      {/* Screen header */}
      <div className="screen-header">
        <div className="screen-title">Plan</div>
        <div className="screen-subtitle">week · month</div>
      </div>

      <div className="screen-pad">
        {/* Tab switcher */}
        <div className="tab-container">
          <button
            className={`tab-btn ${activeTab === 'week' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('week');
              setShowInput(false);
              setAddingChildTo(null);
            }}
          >
            week
          </button>
          <button
            className={`tab-btn ${activeTab === 'month' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('month');
              setShowInput(false);
              setAddingChildTo(null);
            }}
          >
            month
          </button>
        </div>

        {/* Goal cards list */}
        <div>
          {visibleGoals.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">◎</span>
              <span className="empty-state-text">No goals set for this {activeTab}.</span>
            </div>
          ) : (
            visibleGoals.map(goal => {
              const progress = calculateProgress(goal, allItems);
              const isExpanded = expandedIds.has(goal.id);
              
              return (
                <div key={goal.id} className="goal-card" style={{ marginBottom: 'var(--space-md)' }}
                  data-new={goal.id === newItemId ? 'true' : undefined}
                  onAnimationEnd={() => { if (goal.id === newItemId) setNewItemId(null) }}
                >
                  <div className="goal-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xs)' }}>
                    <span 
                      className="goal-card-title"
                      style={{ 
                        textDecoration: goal.done ? 'line-through' : 'none', 
                        color: goal.done ? 'var(--text-muted)' : 'var(--text-primary)' 
                      }}
                    >
                      {goal.title}
                    </span>
                    <span className="goal-card-pct">{progress}%</span>
                  </div>
                  <ProgressBar value={progress} />
                  
                  {/* Control bar */}
                  <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
                    <button
                      className="expand-btn"
                      style={{ paddingLeft: '0', display: 'flex', alignItems: 'center', gap: '4px' }}
                      onClick={() => toggleExpand(goal.id)}
                    >
                      {isExpanded ? '▲ collapse' : '▼ expand milestones'}
                    </button>
                    
                    <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
                      <button
                        className="confirm-btn"
                        style={{ 
                          padding: '2px 8px', 
                          fontSize: 'var(--font-size-xs)', 
                          borderColor: goal.done ? 'var(--border-default)' : 'var(--accent)'
                        }}
                        onClick={() => handleToggleDone(goal)}
                      >
                        {goal.done ? 'reopen' : 'done'}
                      </button>
                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(goal)}
                        title="Delete goal"
                        style={{ marginLeft: 'var(--space-xs)' }}
                      >
                        &times;
                      </button>
                    </div>
                  </div>

                  {/* Milestones Nested List */}
                  {isExpanded && (
                    <div className="children-list">
                      {getChildren(goal.id).length === 0 ? (
                        <div className="empty-state" style={{ padding: 'var(--space-sm) 0' }}>
                          No milestones yet
                        </div>
                      ) : (
                        getChildren(goal.id).map(milestone => {
                          const milestoneProgress = calculateProgress(milestone, allItems);
                          const isMilestoneExpanded = expandedIds.has(milestone.id);
                          
                          return (
                            <div key={milestone.id} className="milestone-row">
                              <div className="milestone-row-header">
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                  <div className="task-checkbox-container" style={{ width: '16px', height: '16px' }}>
                                    <input
                                      type="checkbox"
                                      className="task-checkbox"
                                      checked={milestone.done}
                                      onChange={() => handleToggleDone(milestone)}
                                    />
                                    <div className={`custom-checkbox ${milestone.done ? 'checked' : ''}`} style={{ width: '16px', height: '16px', borderRadius: '3px' }}>
                                      {milestone.done && (
                                        <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                                          <path d="M1.5 4L4 6.5L8.5 1.5" stroke="var(--bg-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                      )}
                                    </div>
                                  </div>
                                  <span
                                    className="milestone-title"
                                    style={{
                                      textDecoration: milestone.done ? 'line-through' : 'none',
                                      color: milestone.done ? 'var(--text-muted)' : 'var(--text-secondary)'
                                    }}
                                  >
                                    {milestone.title}
                                  </span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                  <span className="goal-card-pct" style={{ fontSize: 'var(--font-size-xs)' }}>
                                    {milestoneProgress}%
                                  </span>
                                  
                                  <button
                                    className="delete-btn"
                                    onClick={() => handleDelete(milestone)}
                                    title="Delete milestone"
                                    style={{ fontSize: '12px' }}
                                  >
                                    &times;
                                  </button>

                                  <button
                                    className="expand-btn"
                                    onClick={() => toggleExpand(milestone.id)}
                                    style={{ fontSize: 'var(--font-size-xs)' }}
                                  >
                                    {isMilestoneExpanded ? 'hide tasks' : 'show tasks'}
                                  </button>
                                </div>
                              </div>

                              {/* Tasks under Milestone */}
                              {isMilestoneExpanded && (
                                <div className="children-list" style={{ marginLeft: 'var(--space-md)', borderLeft: '1px dashed var(--border-subtle)' }}>
                                  {getChildren(milestone.id).length === 0 ? (
                                    <div className="empty-state" style={{ padding: '4px 0' }}>
                                      No tasks yet
                                    </div>
                                  ) : (
                                    getChildren(milestone.id).map(task => (
                                      <div key={task.id} className="task-row">
                                        <div className="task-checkbox-container" style={{ width: '14px', height: '14px' }}>
                                          <input
                                            type="checkbox"
                                            className="task-checkbox"
                                            checked={task.done}
                                            onChange={() => handleToggleDone(task)}
                                          />
                                          <div className={`custom-checkbox ${task.done ? 'checked' : ''}`} style={{ width: '14px', height: '14px', borderRadius: '3px' }}>
                                            {task.done && (
                                              <svg width="8" height="6" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M1.5 4L4 6.5L8.5 1.5" stroke="var(--bg-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                                              </svg>
                                            )}
                                          </div>
                                        </div>
                                        <span
                                          style={{
                                            textDecoration: task.done ? 'line-through' : 'none',
                                            color: task.done ? 'var(--text-muted)' : 'var(--text-primary)',
                                            flex: 1
                                          }}
                                        >
                                          {task.title}
                                        </span>
                                        {task.doneAt && (
                                          <span className="task-time" style={{ fontSize: '10px' }}>
                                            {task.doneAt}
                                          </span>
                                        )}
                                        <button
                                          className="delete-btn"
                                          onClick={() => handleDelete(task)}
                                          title="Delete task"
                                          style={{ fontSize: '12px' }}
                                        >
                                          &times;
                                        </button>
                                      </div>
                                    ))
                                  )}

                                  {/* Add task inline form */}
                                  {addingChildTo === milestone.id ? (
                                    <div className="input-row" style={{ marginTop: 'var(--space-xs)' }}>
                                      <input
                                        className="text-input"
                                        style={{ padding: '4px 8px', fontSize: 'var(--font-size-xs)' }}
                                        placeholder="New task..."
                                        value={childInputText}
                                        onChange={e => setChildInputText(e.target.value)}
                                        onKeyDown={e => {
                                          if (e.key === 'Enter') handleAddChild(milestone.id);
                                          if (e.key === 'Escape') setAddingChildTo(null);
                                        }}
                                        autoFocus
                                      />
                                      <button
                                        className="confirm-btn"
                                        style={{ padding: '2px 8px', fontSize: 'var(--font-size-xs)' }}
                                        onClick={() => handleAddChild(milestone.id)}
                                      >
                                        Add
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      className="expand-btn"
                                      style={{ marginTop: 'var(--space-xs)', paddingLeft: '0', display: 'flex', alignItems: 'center', gap: '4px' }}
                                      onClick={() => {
                                        setAddingChildTo(milestone.id);
                                        setChildInputText('');
                                      }}
                                    >
                                      + add task
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}

                      {/* Add milestone inline form */}
                      {addingChildTo === goal.id ? (
                        <div className="input-row" style={{ marginTop: 'var(--space-sm)' }}>
                          <input
                            className="text-input"
                            style={{ padding: '4px 8px', fontSize: 'var(--font-size-xs)' }}
                            placeholder="New milestone..."
                            value={childInputText}
                            onChange={e => setChildInputText(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') handleAddChild(goal.id);
                              if (e.key === 'Escape') setAddingChildTo(null);
                            }}
                            autoFocus
                          />
                          <button
                            className="confirm-btn"
                            style={{ padding: '2px 8px', fontSize: 'var(--font-size-xs)' }}
                            onClick={() => handleAddChild(goal.id)}
                          >
                            Add
                          </button>
                        </div>
                      ) : (
                        <button
                          className="expand-btn"
                          style={{ marginTop: 'var(--space-sm)', paddingLeft: '0', display: 'flex', alignItems: 'center', gap: '4px' }}
                          onClick={() => {
                            setAddingChildTo(goal.id);
                            setChildInputText('');
                          }}
                        >
                          + add milestone
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Add goal form at the bottom */}
        <AddButton 
          label={activeTab === 'week' ? "add weekly goal" : "add monthly goal"} 
          onClick={() => setShowInput(true)}
        />

        <InputSheet
          open={showInput}
          onClose={() => setShowInput(false)}
          onSubmit={(text) => {
            const goal = createItem({
              title: text,
              type: ITEM_TYPES.GOAL,
              tier: activeTab === 'week' ? ITEM_TIERS.WEEK : ITEM_TIERS.MONTH,
              parentId: null,
            });
            addItem(goal);
            setNewItemId(goal.id);
            syncItems();
          }}
          label={activeTab === 'week' ? 'NEW WEEKLY GOAL' : 'NEW MONTHLY GOAL'}
          placeholder={activeTab === 'week' ? 'What do you want to achieve this week...' : 'What do you want to achieve this month...'}
          submitLabel="Add goal"
          showTags={false}
          showVoice={true}
        />
      </div>
    </div>
  );
}