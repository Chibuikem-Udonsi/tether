import { useState, useEffect } from 'react';
import Today from './screens/Today.jsx';
import Plan from './screens/Plan.jsx';
import Projects from './screens/Projects.jsx';
import ProjectDetail from './screens/ProjectDetail.jsx';
import Ideas from './screens/Ideas.jsx';
import Deadlines from './screens/Deadlines.jsx';
import BottomNav from './components/BottomNav.jsx';
import { runRollover } from './data/rollover.js';
import { isMigrated, runMigration } from './data/migrateV1.js';
import { runRescheduler } from './utils/schedulerUtils.js';
import { runNotifications } from './utils/notificationUtils.js';

// Run once on boot before rendering
if (!isMigrated()) {
  runMigration();
}

export default function App() {
  const [activeScreen, setActiveScreen] = useState('today');
  const [activeProject, setActiveProject] = useState(null);

  useEffect(() => {
    runRollover();
    runRescheduler();
    runNotifications();
  }, []);

  const renderScreen = () => {
    switch (activeScreen) {
      case 'today':
        return <Today />;
      case 'plan':
        return <Plan />;
      case 'projects':
        return (
          <Projects 
            onSelectProject={(project) => {
              setActiveProject(project);
              setActiveScreen('project-detail');
            }} 
          />
        );
      case 'project-detail':
        return (
          <ProjectDetail 
            project={activeProject}
            onBack={() => {
              setActiveProject(null);
              setActiveScreen('projects');
            }}
          />
        );
      case 'ideas':
        return <Ideas />;
      case 'deadlines':
        return <Deadlines />;
      default:
        return <Today />;
    }
  };

  return (
    <div className="app-shell">
      <div className="screen-content">
        {renderScreen()}
      </div>
      <BottomNav 
        active={activeScreen === 'project-detail' ? 'projects' : activeScreen} 
        onChange={(scr) => {
          setActiveProject(null);
          setActiveScreen(scr);
        }} 
      />
    </div>
  );
}




