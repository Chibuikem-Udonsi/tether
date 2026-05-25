import { useState, useEffect } from 'react';
import TaskCard from '../components/TaskCard.jsx';
import AddButton from '../components/AddButton.jsx';
import { getTasks, saveTasks } from '../data/storage.js';
import { createTask } from '../data/models.js';

// Today's date nicely formatted for the header subtitle
const todayHeaderStr = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

// Today's date as YYYY-MM-DD
function todayStr() {
  return new Date().toISOString().split('T')[0];
}

// Time formatting helper "h:mm am/pm"
function formatTime(date = new Date()) {
  return date.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  }).toLowerCase();
}

export default function Today() {
  const [tasks, setTasks] = useState(() => getTasks());
  const [inputText, setInputText] = useState('');
  const [inputTag, setInputTag] = useState('');
  const [showInput, setShowInput] = useState(false);

  // Save to storage whenever tasks change
  useEffect(() => {
    if (tasks.length >= 0) {
      saveTasks(tasks);
    }
  }, [tasks]);

  // Add task handler
  function handleAdd() {
    if (!inputText.trim()) return;
    const newTask = createTask({
      text: inputText.trim(),
      tag: inputTag || undefined,
      date: todayStr()
    });
    setTasks(prev => [...prev, newTask]);
    setInputText('');
    setInputTag('');
    setShowInput(false);
  }

  // Toggle task status
  function handleToggle(id) {
    setTasks(prev =>
      prev.map(task => {
        if (task.id === id) {
          const nowDone = !task.done;
          return {
            ...task,
            done: nowDone,
            doneAt: nowDone ? formatTime() : null
          };
        }
        return task;
      })
    );
  }

  // Delete task
  function handleDelete(id) {
    setTasks(prev => prev.filter(task => task.id !== id));
  }

  // Filter tasks for today's date only
  const todayTasks = tasks.filter(task => task.date === todayStr());

  return (
    <div>
      <div className="screen-header">
        <div className="screen-title">Today</div>
        <div className="screen-subtitle">{todayHeaderStr}</div>
      </div>

      <div className="screen-pad">
        {todayTasks.length === 0 ? (
          <div className="empty-state">
            <p>Nothing here yet</p>
          </div>
        ) : (
          todayTasks.map(task => (
            <TaskCard
              key={task.id}
              {...task}
              onToggle={() => handleToggle(task.id)}
              onDelete={() => handleDelete(task.id)}
            />
          ))
        )}

        {showInput ? (
          <div className="input-row" style={{ marginTop: 'var(--space-md)' }}>
            <input
              className="text-input"
              placeholder="Task name..."
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleAdd();
                if (e.key === 'Escape') setShowInput(false);
              }}
              autoFocus
            />
            <select
              className="tag-select"
              value={inputTag}
              onChange={e => setInputTag(e.target.value)}
            >
              <option value="">no tag</option>
              <option value="project">project</option>
              <option value="study">study</option>
              <option value="errand">errand</option>
              <option value="family">family</option>
              <option value="media">media</option>
            </select>
            <button className="confirm-btn" onClick={handleAdd}>Add</button>
          </div>
        ) : (
          <AddButton label="add task" onClick={() => setShowInput(true)} />
        )}
      </div>
    </div>
  );
}
