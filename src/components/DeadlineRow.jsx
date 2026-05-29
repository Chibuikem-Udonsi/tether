import Tag from './Tag.jsx';
import ProgressBar from './ProgressBar.jsx';

function formatDueDate(dateStr) {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
}

export default function DeadlineRow({ title, dueDate, daysLeft, tag, done, urgencyClass = '', progress = 0, onToggle, onDelete }) {
  const displayDate = formatDueDate(dueDate);

  return (
    <div className={`deadline-row ${done ? 'done' : ''}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0' }}>
      <div className="deadline-left" onClick={onToggle} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
        <div className="task-checkbox-container" onClick={(e) => { e.stopPropagation(); if (onToggle) onToggle(); }}>
          <input
            type="checkbox"
            className="task-checkbox"
            checked={done}
            onChange={onToggle}
          />
          <div className={`custom-checkbox ${done ? 'checked' : ''}`}>
            {done && (
              <svg
                width="12"
                height="10"
                viewBox="0 0 12 10"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M1 4.5L4.5 8L11 1.5"
                  stroke="var(--bg-primary)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <span className="deadline-title" style={{ textDecoration: done ? 'line-through' : 'none', color: done ? 'var(--text-muted)' : 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{title}</span>
          <span className="deadline-date" style={{ display: 'block', fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginTop: '2px' }}>due: {displayDate}</span>
          {progress > 0 && !done && (
            <div style={{ marginTop: '6px', width: '140px' }}>
              <ProgressBar value={progress} />
            </div>
          )}
        </div>
      </div>

      <div className="deadline-right" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', flexShrink: 0 }}>
        {daysLeft !== undefined && daysLeft !== null && !done && (
          <span className={`days-left-badge ${urgencyClass}`}>
            {daysLeft === 0 ? 'today' : daysLeft === 1 ? '1 day left' : daysLeft < 0 ? 'overdue' : `${daysLeft} days left`}
          </span>
        )}
        {tag && <Tag label={tag} />}
        {onDelete && (
          <button
            className="delete-btn"
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            title="Delete deadline"
          >
            &times;
          </button>
        )}
      </div>
    </div>
  );
}
