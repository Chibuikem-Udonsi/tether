export default function ProjectDetail({ project, onBack }) {
  if (!project) return null;
  return (
    <div>
      <div className="screen-header">
        <button className="back-btn" onClick={onBack}>← Projects</button>
        <div className="screen-title">{project.name}</div>
      </div>
      <div className="screen-pad">
        <p style={{ color: 'var(--text-muted)' }}>Milestones and tasks coming soon...</p>
      </div>
    </div>
  );
}
