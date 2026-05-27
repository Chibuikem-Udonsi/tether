import { useState } from 'react';
import ProjectCard from '../components/ProjectCard.jsx';
import AddButton from '../components/AddButton.jsx';
import InputSheet from '../components/InputSheet.jsx';
import { getAllItems, addItem, updateItem } from '../data/itemStorage.js';
import { createItem, ITEM_TYPES } from '../data/itemModels.js';

export default function Projects({ onSelectProject }) {
  const [allItems, setAllItems] = useState(() => getAllItems());
  const [showInput, setShowInput] = useState(false);
  const [newItemId, setNewItemId] = useState(null);
  const [convertingId, setConvertingId] = useState(null);

  function syncItems() {
    setAllItems(getAllItems());
  }

  // Get next milestone string for display
  function getNextMilestoneText(projectId) {
    const milestones = allItems.filter(
      i => i.parentId === projectId && i.type === 'milestone' && !i.done
    );
    if (milestones.length === 0) return '';
    
    // Order by childIds array of the parent to preserve insertion order
    const parent = allItems.find(i => i.id === projectId);
    if (parent && parent.childIds && parent.childIds.length > 0) {
      const ordered = parent.childIds
        .map(id => milestones.find(m => m.id === id))
        .filter(Boolean);
      return ordered[0]?.title || milestones[0].title;
    }
    return milestones[0].title;
  }


  // Convert project to goal
  function handleConvert(projectId, tier) {
    updateItem(projectId, { tier });
    setConvertingId(null);
    syncItems();
  }

  const projects = allItems.filter(i => i.type === 'project');

  return (
    <div>
      <div className="screen-header">
        <div className="screen-title">Projects</div>
        <div className="screen-subtitle">{projects.length} active</div>
      </div>

      <div className="screen-pad">
        {projects.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">⬡</span>
            <span className="empty-state-text">No projects yet.</span>
          </div>
        ) : (
          projects.map(project => (
            <div key={project.id} className="project-list-item"
              data-new={project.id === newItemId ? 'true' : undefined}
              onAnimationEnd={() => { if (project.id === newItemId) setNewItemId(null) }}
            >
              <ProjectCard
                name={project.title}
                color={project.tag}
                nextMilestone={getNextMilestoneText(project.id)}
                onClick={() => onSelectProject(project)}
              />

              {/* Convert to goal prompt — shown when convertingId === project.id */}
              {convertingId === project.id && (
                <div className="convert-row">
                  <span>Make this a goal?</span>
                  <button className="convert-btn-option" onClick={() => handleConvert(project.id, 'month')}>Monthly</button>
                  <button className="convert-btn-option" onClick={() => handleConvert(project.id, 'week')}>Weekly</button>
                  <button className="convert-cancel-btn" onClick={() => setConvertingId(null)}>Cancel</button>
                </div>
              )}

              {/* "Convert" trigger — small muted button below card */}
              {!project.tier && (
                <button
                  className="convert-trigger"
                  onClick={() => setConvertingId(project.id)}
                >
                  + set as goal
                </button>
              )}

              {/* Already a goal — show badge */}
              {project.tier && (
                <span className="goal-badge">{project.tier} goal</span>
              )}
            </div>
          ))
        )}

        <AddButton label="add project" onClick={() => setShowInput(true)} />

        <InputSheet
          open={showInput}
          onClose={() => setShowInput(false)}
          onSubmit={(text, tag) => {
            const newProject = createItem({
              title: text, type: ITEM_TYPES.PROJECT,
              tier: null, tag: tag || 'project', parentId: null,
            });
            addItem(newProject);
            setNewItemId(newProject.id);
            syncItems();
          }}
          label="NEW PROJECT"
          placeholder="Project name..."
          submitLabel="Add project"
          showTags={true}
          showVoice={true}
        />
      </div>
    </div>
  );
}