import { useState } from 'react';

// Temporary navigation placeholder (will be replaced by real BottomNav.jsx in M1-T5)
function BottomNavPlaceholder({ active, onChange }) {
  const screens = ['today', 'plan', 'projects', 'ideas', 'deadlines'];
  
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-around',
      height: 'var(--nav-height)',
      background: 'var(--bg-secondary)',
      borderTop: '1px solid var(--border-subtle)',
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 100
    }}>
      {screens.map(screen => (
        <button
          key={screen}
          onClick={() => onChange(screen)}
          style={{
            background: 'none',
            border: 'none',
            color: active === screen ? 'var(--accent)' : 'var(--text-muted)',
            cursor: 'pointer',
            fontWeight: '500',
            fontSize: 'var(--font-size-sm)',
            textTransform: 'capitalize'
          }}
        >
          {screen}
        </button>
      ))}
    </div>
  );
}

export default function App() {
  const [activeScreen, setActiveScreen] = useState('today');

  return (
    <div className="app-shell">
      <div className="screen-content">
        <div style={{ padding: 'var(--space-md)' }}>
          <h1>Tether</h1>
          <p style={{ marginTop: 'var(--space-sm)' }}>
            Current screen: <span style={{ color: 'var(--accent)', fontWeight: 'bold', textTransform: 'capitalize' }}>{activeScreen}</span>
          </p>
        </div>
      </div>
      <BottomNavPlaceholder active={activeScreen} onChange={setActiveScreen} />
    </div>
  );
}
