import { useState, useEffect } from 'react';
import ProjectCard from '../components/ProjectCard.jsx';
import AddButton from '../components/AddButton.jsx';
import { getProjects, saveProjects } from '../data/storage.js';
import { createProject } from '../data/models.js';

export default function Projects({ onSelectProject }) {
  const [projects, setProjects] = useState(() => getProjects());
  const [showInput, setShowInput] = useState(false);
  const [inputName, setInputName] = useState('');
  const [inputColor, setInputColor] = useState('project');

  // Save to storage whenever projects change
  useEffect(() => {
    if (projects.length >= 0) {
      saveProjects(projects);
    }
  }, [projects]);

  // Add project handler
  function handleAdd() {
    if (!inputName.trim()) return;
    const newProject = createProject({
      name: inputName.trim(),
      color: inputColor
    });
    setProjects(prev => [...prev, newProject]);
    setInputName('');
    setInputColor('project');
    setShowInput(false);
  }

  // Get next milestone string for display
  function getNextMilestoneText(project) {
    if (!project.milestones || project.milestones.length === 0) return '';
    // Find milestone marked current
    const current = project.milestones.find(m => m.current && !m.done);
    if (current) return current.title;
    // Fallback to first undone milestone
    const firstUndone = project.milestones.find(m => !m.done);
    if (firstUndone) return firstUndone.title;
    return '';
  }

  return (
    <div>
      <div className="screen-header">
        <div className="screen-title">Projects</div>
        <div className="screen-subtitle">{projects.length} active</div>
      </div>

      <div className="screen-pad">
        {projects.length === 0 ? (
          <div className="empty-state">
            <p>No projects yet</p>
          </div>
        ) : (
          projects.map(project => (
            <ProjectCard
              key={project.id}
              name={project.name}
              color={project.color}
              nextMilestone={getNextMilestoneText(project)}
              onClick={() => onSelectProject(project)}
            />
          ))
        )}

        {showInput ? (
          <div className="input-row" style={{ marginTop: 'var(--space-md)' }}>
            <input
              className="text-input"
              placeholder="Project name..."
              value={inputName}
              onChange={e => setInputName(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleAdd();
                if (e.key === 'Escape') setShowInput(false);
              }}
              autoFocus
            />
            <select
              className="tag-select"
              value={inputColor}
              onChange={e => setInputColor(e.target.value)}
            >
              <option value="project">project</option>
              <option value="study">study</option>
              <option value="errand">errand</option>
              <option value="family">family</option>
              <option value="media">media</option>
            </select>
            <button className="confirm-btn" onClick={handleAdd}>Add</button>
          </div>
        ) : (
          <AddButton label="add project" onClick={() => setShowInput(true)} />
        )}
      </div>
    </div>
  );
}