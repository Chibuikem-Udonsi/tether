import { useState } from 'react';
import ProgressBar from '../components/ProgressBar.jsx';
import AddButton from '../components/AddButton.jsx';

export default function Plan() {
  const [activeTab, setActiveTab] = useState('week'); // 'week' | 'month'

  const weeklyGoals = [
    { title: "Complete all Heimdal milestone tasks", progress: 75 },
    { title: "Read 3 chapters of research study papers", progress: 33 }
  ];

  const monthlyGoals = [
    { title: "Deliver beta release of Kamsi web app", progress: 45 },
    { title: "Establish regular errand schedule template", progress: 10 }
  ];

  const activeGoals = activeTab === 'week' ? weeklyGoals : monthlyGoals;

  return (
    <div className="screen-pad">
      <h1 className="screen-title">Plan</h1>

      <div className="tab-container">
        <button 
          className={`tab-btn ${activeTab === 'week' ? 'active' : ''}`}
          onClick={() => setActiveTab('week')}
        >
          week
        </button>
        <button 
          className={`tab-btn ${activeTab === 'month' ? 'active' : ''}`}
          onClick={() => setActiveTab('month')}
        >
          month
        </button>
      </div>

      <div style={{ marginBottom: 'var(--space-lg)' }}>
        {activeGoals.map((goal, idx) => (
          <div key={idx} className="goal-card">
            <div className="goal-card-header">
              <span className="goal-card-title">{goal.title}</span>
              <span className="goal-card-pct">{goal.progress}%</span>
            </div>
            <ProgressBar value={goal.progress} />
          </div>
        ))}
      </div>

      <AddButton label={activeTab === 'week' ? "add weekly goal" : "add monthly goal"} />
    </div>
  );
}
