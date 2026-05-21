export default function MilestoneCard({ title, done, current, tasks = [] }) {
  return (
    <div className={`milestone-card ${current ? 'current' : ''} ${done ? 'done' : ''}`}>
      <div className="milestone-header">
        <div className={`milestone-indicator ${done ? 'done' : ''} ${current ? 'current' : ''}`}>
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
        <span className="milestone-title">{title}</span>
      </div>

      {tasks.length > 0 && (
        <div className="milestone-tasks">
          {tasks.map(task => (
            <div key={task.id} className={`milestone-task ${task.done ? 'done' : ''}`}>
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
              <span className="milestone-task-text">{task.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
