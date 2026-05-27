import { useState, useEffect } from 'react';
import DeadlineRow from '../components/DeadlineRow.jsx';
import AddButton from '../components/AddButton.jsx';
import { getDeadlines, saveDeadlines } from '../data/storage.js';
import { createDeadline } from '../data/models.js';

// Calculate days remaining dynamically
function computeDaysLeft(dueDateStr) {
  if (!dueDateStr) return 0;
  // Parse date safely preventing timezone shifts
  const parts = dueDateStr.split('-');
  if (parts.length !== 3) return 0;
  const due = new Date(parts[0], parts[1] - 1, parts[2]);
  const now = new Date();
  due.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  const diff = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
  return diff;
}

export default function Deadlines() {
  const [deadlines, setDeadlines] = useState(() => getDeadlines());
  const [showInput, setShowInput] = useState(false);
  const [inputTitle, setInputTitle] = useState('');
  const [inputDate, setInputDate] = useState('');
  const [inputTag, setInputTag] = useState('');

  // Save to storage whenever deadlines change
  useEffect(() => {
    if (deadlines.length >= 0) {
      saveDeadlines(deadlines);
    }
  }, [deadlines]);

  // Add deadline handler
  function handleAdd() {
    if (!inputTitle.trim() || !inputDate) return;
    const newDeadline = createDeadline({
      title: inputTitle.trim(),
      dueDate: inputDate,
      tag: inputTag || undefined
    });
    setDeadlines(prev => [...prev, newDeadline]);
    setInputTitle('');
    setInputDate('');
    setInputTag('');
    setShowInput(false);
  }

  // Toggle done status
  function handleToggle(id) {
    setDeadlines(prev =>
      prev.map(d => (d.id === id ? { ...d, done: !d.done } : d))
    );
  }

  // Delete deadline
  function handleDelete(id) {
    setDeadlines(prev => prev.filter(d => d.id !== id));
  }

  // Active deadlines sorted by soonest date
  const activeDeadlines = deadlines
    .filter(d => !d.done)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  // Completed deadlines
  const completedDeadlines = deadlines
    .filter(d => d.done)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  return (
    <div>
      <div className="screen-header">
        <div className="screen-title">Deadlines</div>
        <div className="screen-subtitle">coming up soonest</div>
      </div>

      <div className="screen-pad">
        {activeDeadlines.length === 0 && completedDeadlines.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">⧗</span>
            <span className="empty-state-text">Nothing coming up.</span>
          </div>
        ) : (
          <div>
            {/* Active deadlines */}
            {activeDeadlines.map(deadline => (
              <DeadlineRow
                key={deadline.id}
                title={deadline.title}
                dueDate={deadline.dueDate}
                daysLeft={computeDaysLeft(deadline.dueDate)}
                tag={deadline.tag}
                done={deadline.done}
                onToggle={() => handleToggle(deadline.id)}
                onDelete={() => handleDelete(deadline.id)}
              />
            ))}

            {/* Completed section label */}
            {completedDeadlines.length > 0 && (
              <div className="section-label" style={{ marginTop: 'var(--space-lg)', marginBottom: 'var(--space-sm)' }}>
                Completed
              </div>
            )}

            {/* Completed deadlines */}
            {completedDeadlines.map(deadline => (
              <DeadlineRow
                key={deadline.id}
                title={deadline.title}
                dueDate={deadline.dueDate}
                daysLeft={null}
                tag={deadline.tag}
                done={deadline.done}
                onToggle={() => handleToggle(deadline.id)}
                onDelete={() => handleDelete(deadline.id)}
              />
            ))}
          </div>
        )}

        {showInput ? (
          <div className="input-row" style={{ marginTop: 'var(--space-md)', flexDirection: 'column', gap: 'var(--space-sm)' }}>
            <input
              className="text-input"
              placeholder="Deadline title..."
              value={inputTitle}
              onChange={e => setInputTitle(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleAdd();
                if (e.key === 'Escape') setShowInput(false);
              }}
              autoFocus
            />
            <div style={{ display: 'flex', gap: 'var(--space-sm)', width: '100%' }}>
              <input
                type="date"
                className="text-input"
                value={inputDate}
                onChange={e => setInputDate(e.target.value)}
                style={{ flex: 1, minWidth: 0 }}
              />
              <select
                className="tag-select"
                value={inputTag}
                onChange={e => setInputTag(e.target.value)}
                style={{ flex: 1 }}
              >
                <option value="">no tag</option>
                <option value="project">project</option>
                <option value="study">study</option>
                <option value="errand">errand</option>
                <option value="family">family</option>
                <option value="media">media</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-sm)', alignSelf: 'flex-end' }}>
              <button className="confirm-btn" onClick={() => setShowInput(false)} style={{ borderColor: 'transparent', color: 'var(--text-muted)' }}>Cancel</button>
              <button className="confirm-btn" onClick={handleAdd}>Add</button>
            </div>
          </div>
        ) : (
          <AddButton label="add deadline" onClick={() => setShowInput(true)} />
        )}
      </div>
    </div>
  );
}
