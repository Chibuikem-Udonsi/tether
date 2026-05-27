import { useState } from 'react';
import MilestoneCard from '../components/MilestoneCard.jsx';
import AddButton from '../components/AddButton.jsx';
import InputSheet from '../components/InputSheet.jsx';
import { getAllItems, addItem, updateItem } from '../data/itemStorage.js';
import { createItem, ITEM_TYPES, ITEM_TIERS } from '../data/itemModels.js';
import { bubbleProgress } from '../data/progressUtils.js';

export default function ProjectDetail({ project, onBack }) {
  const [allItems, setAllItems] = useState(() => getAllItems());
  const [showInput, setShowInput] = useState(false);
  const [newItemId, setNewItemId] = useState(null);

  // Sync memory state with localStorage
  function syncItems() {
    setAllItems(getAllItems());
  }

  if (!project) return null;

  // Retrieve project from live items list to support real-time updates
  const currentProject = allItems.find(p => p.id === project.id) || project;

  // Retrieve and order milestones belonging to this project
  const projectMilestones = allItems.filter(
    i => i.parentId === currentProject.id && i.type === ITEM_TYPES.MILESTONE
  );
  
  // Sort according to parent's childIds array
  const orderedMilestones = currentProject.childIds
    ? currentProject.childIds.map(id => projectMilestones.find(m => m.id === id)).filter(Boolean)
    : projectMilestones;
  
  // Append any that might be missing from childIds
  const leftoverMilestones = projectMilestones.filter(
    m => !currentProject.childIds || !currentProject.childIds.includes(m.id)
  );
  const finalMilestones = [...orderedMilestones, ...leftoverMilestones];


  // Toggle milestone completion done status
  function handleToggleMilestoneDone(milestoneId) {
    const milestone = allItems.find(i => i.id === milestoneId);
    if (!milestone) return;

    const nextDone = !milestone.done;
    updateItem(milestoneId, {
      done: nextDone,
      current: nextDone ? false : milestone.current
    });

    bubbleProgress(milestoneId);
    syncItems();
  }

  // Set a specific milestone as current/active
  function handleSetMilestoneCurrent(milestoneId) {
    finalMilestones.forEach(m => {
      updateItem(m.id, {
        current: m.id === milestoneId
      });
    });
    syncItems();
  }

  // Add task under milestone
  function handleAddTaskToMilestone(milestoneId, taskText) {
    if (!taskText.trim()) return;
    
    const milestone = allItems.find(i => i.id === milestoneId);
    if (!milestone) return;

    const task = createItem({
      title: taskText.trim(),
      type: ITEM_TYPES.TASK,
      tier: ITEM_TIERS.DAY,
      date: new Date().toISOString().split('T')[0], // tasks under project milestones get today's date
      parentId: milestoneId
    });

    addItem(task);

    updateItem(milestoneId, {
      childIds: [...(milestone.childIds || []), task.id]
    });

    bubbleProgress(task.id);
    syncItems();
  }

  // Toggle milestone task checkoff
  function handleToggleMilestoneTask(taskId) {
    const task = allItems.find(i => i.id === taskId);
    if (!task) return;

    const nextDone = !task.done;
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase();

    updateItem(taskId, {
      done: nextDone,
      doneAt: nextDone ? timeStr : null
    });

    bubbleProgress(taskId);
    syncItems();
  }

  return (
    <div>
      {/* Screen header */}
      <div className="screen-header">
        <button className="back-btn" onClick={onBack}>← Projects</button>
        <div className="screen-title">{currentProject.title}</div>
      </div>

      <div className="screen-pad">
        {finalMilestones.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">⬡</span>
            <span className="empty-state-text">No milestones set for this project yet.</span>
          </div>
        ) : (
          finalMilestones.map(milestone => {
            // Find and order tasks for this milestone
            const milestoneTasks = allItems.filter(
              i => i.parentId === milestone.id && i.type === ITEM_TYPES.TASK
            );
            const orderedTasks = milestone.childIds
              ? milestone.childIds.map(id => milestoneTasks.find(t => t.id === id)).filter(Boolean)
              : milestoneTasks;
            const leftoverTasks = milestoneTasks.filter(
              t => !milestone.childIds || !milestone.childIds.includes(t.id)
            );
            const finalTasks = [...orderedTasks, ...leftoverTasks].map(t => ({
              id: t.id,
              text: t.title, // map title to text for MilestoneCard UI compatibility
              done: t.done
            }));

            return (
              <div
                key={milestone.id}
                data-new={milestone.id === newItemId ? 'true' : undefined}
                onAnimationEnd={() => { if (milestone.id === newItemId) setNewItemId(null) }}
              >
              <MilestoneCard
                title={milestone.title}
                done={milestone.done}
                current={milestone.current}
                tasks={finalTasks}
                onToggleDone={() => handleToggleMilestoneDone(milestone.id)}
                onSetCurrent={() => handleSetMilestoneCurrent(milestone.id)}
                onToggleTask={(taskId) => handleToggleMilestoneTask(taskId)}
                onAddTask={(text) => handleAddTaskToMilestone(milestone.id, text)}
              />
              </div>
            );
          })
        )}

        <AddButton label="add milestone" onClick={() => setShowInput(true)} />

        <InputSheet
          open={showInput}
          onClose={() => setShowInput(false)}
          onSubmit={(text) => {
            if (!text) return;
            const milestone = createItem({
              title: text, type: ITEM_TYPES.MILESTONE,
              tier: currentProject.tier, parentId: currentProject.id,
              current: finalMilestones.length === 0
            });
            addItem(milestone);
            updateItem(currentProject.id, { childIds: [...(currentProject.childIds || []), milestone.id] });
            setNewItemId(milestone.id);
            syncItems();
          }}
          label="NEW MILESTONE"
          placeholder="Milestone title..."
          submitLabel="Add milestone"
          showTags={false}
          showVoice={false}
        />
      </div>
    </div>
  );
}
