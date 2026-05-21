import Tag from './Tag.jsx';

export default function DeadlineRow({ title, dueDate, daysLeft, tag, done }) {
  const isUrgent = daysLeft <= 3 && !done;

  return (
    <div className={`deadline-row ${done ? 'done' : ''}`}>
      <div className="deadline-left">
        <span className="deadline-date">{dueDate}</span>
        <span className="deadline-title">{title}</span>
      </div>
      <div className="deadline-right">
        {daysLeft !== undefined && daysLeft !== null && !done && (
          <span className={`days-left-badge ${isUrgent ? 'urgent' : ''}`}>
            {daysLeft === 0 ? 'today' : daysLeft === 1 ? '1 day left' : `${daysLeft} days left`}
          </span>
        )}
        {tag && <Tag label={tag} />}
      </div>
    </div>
  );
}
