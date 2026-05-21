import Tag from './Tag.jsx';

export default function TaskCard({ text, done, tag, doneAt, rolledOver }) {
  return (
    <div className={`task-card ${done ? 'done' : ''}`}>
      <div className="task-left">
        <div className="task-checkbox-container">
          <input
            type="checkbox"
            className="task-checkbox"
            checked={done}
            readOnly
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
        <span className="task-text">{text}</span>
      </div>
      <div className="task-meta">
        {done ? (
          doneAt && <span className="task-time">{doneAt}</span>
        ) : rolledOver ? (
          <span className="rolled-badge">rolled</span>
        ) : (
          tag && <Tag label={tag} />
        )}
      </div>
    </div>
  );
}
