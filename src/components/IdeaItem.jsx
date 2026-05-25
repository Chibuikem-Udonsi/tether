export default function IdeaItem({ text, createdAt, onDelete }) {
  return (
    <div className="idea-item">
      <div className="idea-left">
        <span className="idea-dot" />
        <span className="idea-text">{text}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', flexShrink: 0 }}>
        {createdAt && <span className="idea-date">{createdAt}</span>}
        {onDelete && (
          <button 
            className="delete-btn" 
            onClick={(e) => { e.stopPropagation(); onDelete(); }} 
            title="Delete idea"
          >
            &times;
          </button>
        )}
      </div>
    </div>
  );
}
