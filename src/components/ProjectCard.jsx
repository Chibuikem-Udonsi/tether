const colorMap = {
  project: 'var(--tag-project-text)',
  study: 'var(--tag-study-text)',
  errand: 'var(--tag-errand-text)',
  family: 'var(--tag-family-text)',
  media: 'var(--tag-media-text)',
};

export default function ProjectCard({ name, color, nextMilestone, onClick }) {
  const accentColor = colorMap[color?.toLowerCase()] || 'var(--text-secondary)';

  return (
    <div 
      className="project-card" 
      style={{ borderLeft: `3px solid ${accentColor}` }}
      onClick={onClick}
    >
      <div className="project-card-header">
        <span className="project-card-name">{name}</span>
      </div>
      {nextMilestone && (
        <div className="project-card-next">
          <span className="project-card-next-label">next</span>
          <span className="project-card-next-arrow">→</span>
          <span className="project-card-next-val">{nextMilestone}</span>
        </div>
      )}
    </div>
  );
}
