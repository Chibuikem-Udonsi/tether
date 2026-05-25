export default function MilestoneCard({ 
  title, 
  done, 
  current, 
  tasks = [], 
  onToggleDone, 
  onSetCurrent, 
  onToggleTask, 
  onAddTask 
}) {
  return (
    <div className={`milestone-card ${current ? 'current' : ''} ${done ? 'done' : ''}`}>
      <div className="milestone-header">
        <div 
          className={`milestone-indicator ${done ? 'done' : ''} ${current ? 'current' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            if (onToggleDone) onToggleDone();
          }}
          style={{ cursor: 'pointer' }}
        >
          {done ? (
            <svg
              width="10"
              height="8"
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
          ) : current ? (
            <div className="current-dot" />
          ) : null}
        </div>
        <span 
          className="milestone-title" 
          onClick={onSetCurrent}
          style={{ cursor: 'pointer', flex: 1 }}
        >
          {title}
        </span>
      </div>

      {(tasks.length > 0 || (current && onAddTask)) && (
        <div className="milestone-tasks">
          {tasks.map(task => (
            <div 
              key={task.id} 
              className={`milestone-task ${task.done ? 'done' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                if (onToggleTask) onToggleTask(task.id);
              }}
              style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}
            >
              <div className={`milestone-task-checkbox ${task.done ? 'checked' : ''}`}>
                {task.done && (
                  <svg
                    width="8"
                    height="6"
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
              <span className="milestone-task-text" style={{ textDecoration: task.done ? 'line-through' : 'none' }}>
                {task.text}
              </span>
            </div>
          ))}

          {/* Quick task addition inline inside current milestone */}
          {current && onAddTask && (
            <div className="milestone-task-input-container" style={{ marginTop: 'var(--space-xs)', display: 'flex', gap: 'var(--space-sm)' }}>
              <div className="milestone-task-checkbox" style={{ borderStyle: 'dashed', opacity: 0.5 }}></div>
              <input
                type="text"
                placeholder="Add sub-task... (Enter)"
                className="text-input"
                style={{ 
                  background: 'transparent',
                  border: 'none',
                  borderBottom: '0.5px dashed var(--border-default)',
                  borderRadius: 0,
                  padding: 0,
                  fontSize: 'var(--font-size-sm)',
                  height: '18px',
                  color: 'var(--text-secondary)'
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.target.value.trim()) {
                    onAddTask(e.target.value.trim());
                    e.target.value = '';
                  }
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

