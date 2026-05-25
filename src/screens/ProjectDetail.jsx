import { useState, useEffect } from 'react';
import MilestoneCard from '../components/MilestoneCard.jsx';
import AddButton from '../components/AddButton.jsx';
import { getProjects, saveProjects } from '../data/storage.js';
import { createMilestone, createMilestoneTask } from '../data/models.js';

export default function ProjectDetail({ project, onBack }) {
  const [projects, setProjects] = useState(() => getProjects());
  const [showInput, setShowInput] = useState(false);
  const [inputText, setInputText] = useState('');

  // Save to storage whenever projects list changes
  useEffect(() => {
    if (projects.length >= 0) {
      saveProjects(projects);
    }
  }, [projects]);

  if (!project) return null;

  // Derive the active project from the saved state to ensure live updates
  const currentProject = projects.find(p => p.id === project.id) || project;

  // Helper to update the project in the state array
  function updateProject(updatedProject) {
    setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
  }

  // Add a milestone to the project
  function handleAddMilestone() {
    if (!inputText.trim()) return;
    const newMilestone = createMilestone({ title: inputText.trim() });
    
    // Set the first milestone as current automatically
    if (!currentProject.milestones || currentProject.milestones.length === 0) {
      newMilestone.current = true;
    }

    const updatedProject = {
      ...currentProject,
      milestones: [...(currentProject.milestones || []), newMilestone]
    };
    
    updateProject(updatedProject);
    setInputText('');
    setShowInput(false);
  }

  // Toggle milestone completion
  function handleToggleMilestoneDone(milestoneId) {
    const updatedMilestones = currentProject.milestones.map(m => {
      if (m.id === milestoneId) {
        const nextDone = !m.done;
        return {
          ...m,
          done: nextDone,
          // Remove active current highlight if marking completed
          current: nextDone ? false : m.current
        };
      }
      return m;
    });

    const updatedProject = {
      ...currentProject,
      milestones: updatedMilestones
    };
    updateProject(updatedProject);
  }

  // Set milestone as current
  function handleSetMilestoneCurrent(milestoneId) {
    const updatedMilestones = currentProject.milestones.map(m => ({
      ...m,
      current: m.id === milestoneId
    }));

    const updatedProject = {
      ...currentProject,
      milestones: updatedMilestones
    };
    updateProject(updatedProject);
  }

  // Add task to milestone
  function handleAddTaskToMilestone(milestoneId, taskText) {
    if (!taskText.trim()) return;
    const newTask = createMilestoneTask({ text: taskText.trim() });
    
    const updatedMilestones = currentProject.milestones.map(m => {
      if (m.id === milestoneId) {
        return {
          ...m,
          tasks: [...(m.tasks || []), newTask]
        };
      }
      return m;
    });

    const updatedProject = {
      ...currentProject,
      milestones: updatedMilestones
    };
    updateProject(updatedProject);
  }

  // Toggle milestone task checkoff status
  function handleToggleMilestoneTask(milestoneId, taskId) {
    const updatedMilestones = currentProject.milestones.map(m => {
      if (m.id === milestoneId) {
        const updatedTasks = m.tasks.map(t => {
          if (t.id === taskId) {
            return { ...t, done: !t.done };
          }
          return t;
        });
        return {
          ...m,
          tasks: updatedTasks
        };
      }
      return m;
    });

    const updatedProject = {
      ...currentProject,
      milestones: updatedMilestones
    };
    updateProject(updatedProject);
  }

  const milestones = currentProject.milestones || [];

  return (
    <div>
      {/* Screen header */}
      <div className="screen-header">
        <button className="back-btn" onClick={onBack}>← Projects</button>
        <div className="screen-title">{currentProject.name}</div>
      </div>

      <div className="screen-pad">
        {milestones.length === 0 ? (
          <div className="empty-state">
            <p>No milestones set for this project yet</p>
          </div>
        ) : (
          milestones.map(milestone => (
            <MilestoneCard
              key={milestone.id}
              title={milestone.title}
              done={milestone.done}
              current={milestone.current}
              tasks={milestone.tasks}
              onToggleDone={() => handleToggleMilestoneDone(milestone.id)}
              onSetCurrent={() => handleSetMilestoneCurrent(milestone.id)}
              onToggleTask={(taskId) => handleToggleMilestoneTask(milestone.id, taskId)}
              onAddTask={(text) => handleAddTaskToMilestone(milestone.id, text)}
            />
          ))
        )}

        {showInput ? (
          <div className="input-row" style={{ marginTop: 'var(--space-md)' }}>
            <input
              className="text-input"
              placeholder="Milestone title..."
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleAddMilestone();
                if (e.key === 'Escape') setShowInput(false);
              }}
              autoFocus
            />
            <button className="confirm-btn" onClick={handleAddMilestone}>Add</button>
          </div>
        ) : (
          <AddButton label="add milestone" onClick={() => setShowInput(true)} />
        )}
      </div>
    </div>
  );
}
