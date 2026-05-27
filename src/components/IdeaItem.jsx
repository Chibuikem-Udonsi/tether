export default function IdeaItem({
  text,
  createdAt,
  onDelete,
  converted,
  onConvert,
}) {
  return (
    <div className={`idea-item ${converted ? 'converted' : ''}`}>
      <div className="idea-left">
        <span className="idea-dot" />
        <span className="idea-text">{text}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', flexShrink: 0 }}>
        {createdAt && <span className="idea-date">{createdAt}</span>}
        {converted ? (
          <span className="idea-converted-badge">→ converted</span>
        ) : (
          <>
            {onConvert && (
              <button
                className="idea-convert-btn"
                onClick={(e) => { e.stopPropagation(); onConvert(); }}
                title="Convert to goal or project"
              >
                convert →
              </button>
            )}
            {onDelete && (
              <button 
                className="delete-btn" 
                onClick={(e) => { e.stopPropagation(); onDelete(); }} 
                title="Delete idea"
              >
                &times;
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
