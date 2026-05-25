import { useState, useEffect } from 'react';
import Today from './screens/Today.jsx';
import Plan from './screens/Plan.jsx';
import Projects from './screens/Projects.jsx';
import Ideas from './screens/Ideas.jsx';
import Deadlines from './screens/Deadlines.jsx';
import BottomNav from './components/BottomNav.jsx';
import { runRollover } from './data/rollover.js';

const screenMap = {
  today: <Today />,
  plan: <Plan />,
  projects: <Projects />,
  ideas: <Ideas />,
  deadlines: <Deadlines />,
};

export default function App() {
  const [activeScreen, setActiveScreen] = useState('today');

  useEffect(() => {
    runRollover();
  }, []);

  return (
    <div className="app-shell">
      <div className="screen-content">
        {screenMap[activeScreen]}
      </div>
      <BottomNav active={activeScreen} onChange={setActiveScreen} />
    </div>
  );
}




