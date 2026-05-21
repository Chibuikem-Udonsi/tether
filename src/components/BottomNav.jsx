export default function BottomNav({ active, onChange }) {
  const items = [
    { id: 'today', label: 'Today', icon: '☀' },
    { id: 'plan', label: 'Plan', icon: '📅' },
    { id: 'projects', label: 'Projects', icon: '📁' },
    { id: 'ideas', label: 'Ideas', icon: '💡' },
    { id: 'deadlines', label: 'Deadlines', icon: '🕐' },
  ];

  return (
    <nav className="bottom-nav">
      {items.map(item => (
        <button
          key={item.id}
          className={`nav-item ${active === item.id ? 'active' : ''}`}
          onClick={() => onChange(item.id)}
        >
          <span className="nav-icon">{item.icon}</span>
          <span className="nav-label">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
