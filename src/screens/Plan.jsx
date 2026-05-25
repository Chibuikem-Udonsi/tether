import { useState, useEffect } from 'react';
import ProgressBar from '../components/ProgressBar.jsx';
import AddButton from '../components/AddButton.jsx';
import { getPlan, savePlan } from '../data/storage.js';
import { createGoal } from '../data/models.js';

export default function Plan() {
  const [goals, setGoals] = useState(() => getPlan());
  const [activeTab, setActiveTab] = useState('week');
  const [showInput, setShowInput] = useState(false);
  const [inputText, setInputText] = useState('');

  // Save to storage whenever goals change
  useEffect(() => {
    if (goals.length >= 0) {
      savePlan(goals);
    }
  }, [goals]);

  // Add goal handler
  function handleAdd() {
    if (!inputText.trim()) return;
    const newGoal = createGoal({
      text: inputText.trim(),
      tier: activeTab
    });
    setGoals(prev => [...prev, newGoal]);
    setInputText('');
    setShowInput(false);
  }

  // Adjust progress by +/- 10
  function handleAdjustProgress(id, amount) {
    setGoals(prev =>
      prev.map(goal => {
        if (goal.id === id) {
          const newProgress = Math.max(0, Math.min(100, goal.progress + amount));
          return {
            ...goal,
            progress: newProgress,
            done: newProgress === 100
          };
        }
        return goal;
      })
    );
  }

  // Toggle done
  function handleToggleDone(id) {
    setGoals(prev =>
      prev.map(goal => {
        if (goal.id === id) {
          const nextDone = !goal.done;
          return {
            ...goal,
            done: nextDone,
            progress: nextDone ? 100 : 0
          };
        }
        return goal;
      })
    );
  }

  // Delete goal
  function handleDeleteGoal(id) {
    setGoals(prev => prev.filter(goal => goal.id !== id));
  }

  // Filter goals for the active tab (week or month)
  const visibleGoals = goals.filter(goal => goal.tier === activeTab);

  return (
    <div>
      {/* Screen header — matches all other screens */}
      <div className="screen-header">
        <div className="screen-title">Plan</div>
        <div className="screen-subtitle">week · month</div>
      </div>

      <div className="screen-pad">
        {/* Tab switcher */}
        <div className="tab-container">
          <button
            className={`tab-btn ${activeTab === 'week' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('week');
              setShowInput(false);
            }}
          >
            week
          </button>
          <button
            className={`tab-btn ${activeTab === 'month' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('month');
              setShowInput(false);
            }}
          >
            month
          </button>
        </div>

        {/* Goal cards */}
        <div>
          {visibleGoals.length === 0 ? (
            <div className="empty-state">
              <p>No goals set for this {activeTab}</p>
            </div>
          ) : (
            visibleGoals.map(goal => (
              <div key={goal.id} className="goal-card" style={{ marginBottom: 'var(--space-md)' }}>
                <div className="goal-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xs)' }}>
                  <span 
                    className="goal-card-title"
                    style={{ 
                      textDecoration: goal.done ? 'line-through' : 'none', 
                      color: goal.done ? 'var(--text-muted)' : 'var(--text-primary)' 
                    }}
                  >
                    {goal.text}
                  </span>
                  <span className="goal-card-pct">{goal.progress}%</span>
                </div>
                <ProgressBar value={goal.progress} />
                
                {/* Control bar */}
                <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: '12px', alignItems: 'center', justifyContent: 'flex-end' }}>
                  <button
                    className="confirm-btn"
                    style={{ padding: '2px 8px', fontSize: 'var(--font-size-xs)' }}
                    onClick={() => handleAdjustProgress(goal.id, -10)}
                    disabled={goal.done}
                  >
                    −
                  </button>
                  <button
                    className="confirm-btn"
                    style={{ padding: '2px 8px', fontSize: 'var(--font-size-xs)' }}
                    onClick={() => handleAdjustProgress(goal.id, 10)}
                    disabled={goal.done}
                  >
                    +
                  </button>
                  <button
                    className="confirm-btn"
                    style={{ 
                      padding: '2px 8px', 
                      fontSize: 'var(--font-size-xs)', 
                      borderColor: goal.done ? 'var(--border-default)' : 'var(--accent)'
                    }}
                    onClick={() => handleToggleDone(goal.id)}
                  >
                    {goal.done ? 'reopen' : 'done'}
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDeleteGoal(goal.id)}
                    title="Delete goal"
                    style={{ marginLeft: 'var(--space-xs)' }}
                  >
                    &times;
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {showInput ? (
          <div className="input-row" style={{ marginTop: 'var(--space-md)' }}>
            <input
              className="text-input"
              placeholder={activeTab === 'week' ? "Weekly goal..." : "Monthly goal..."}
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleAdd();
                if (e.key === 'Escape') setShowInput(false);
              }}
              autoFocus
            />
            <button className="confirm-btn" onClick={handleAdd}>Add</button>
          </div>
        ) : (
          <AddButton 
            label={activeTab === 'week' ? "add weekly goal" : "add monthly goal"} 
            onClick={() => setShowInput(true)}
          />
        )}
      </div>
    </div>
  );
}