import { useState } from 'react';
import ProgressBar from '../components/ProgressBar.jsx';
import AddButton from '../components/AddButton.jsx';

export default function Plan() {
  const [activeTab, setActiveTab] = useState('week');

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

        {/* Goal cards */}
        <div>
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
    </div>
  );
}