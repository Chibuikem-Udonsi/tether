# M1 Skill File — Shell & Navigation

> This file is read at the start of the M1 session only.
> Read CLAUDE.md and PROJECT.md first, then this file.
> Do not begin building until all three are read.

---

## What M1 Covers

M1 is the skeleton. By the end of this milestone you will have:
- A running Vite + React project that opens in the browser
- A dark theme with all CSS variables defined
- A bottom navigation bar with five tabs
- Five empty screen components you can switch between by tapping the nav
- Nothing functional yet — no data, no real UI — just the shell

M1 is complete when you can open the app in a browser, tap all five nav items, and land on the correct empty screen each time.

---

## What M1 Does NOT Cover

Do not build any of the following during M1. They belong to later milestones:

- Any real UI components (cards, buttons, inputs) → M2
- Any data or localStorage → M3
- Any screen logic or functionality → M4
- PWA manifest or service worker → M5
- Mock data or placeholder content → M2

If you find yourself building a TaskCard or touching localStorage, stop. You are out of scope.

---

## Tasks

### M1-T1: Initialise the project

Run the following to scaffold the project:

```bash
npm create vite@latest tether -- --template react
cd tether
npm install
```

Then clean up Vite's default boilerplate:
- Delete `src/App.css`
- Delete `src/assets/` folder
- Clear `src/App.jsx` — replace with a minimal shell component
- Clear `src/index.css` — this will become our global styles file

Verify: `npm run dev` opens in the browser without errors.

---

### M1-T2: Set up dark theme CSS variables

In `src/index.css`, define all CSS variables under `:root`. This is the single source of truth for every color, spacing value, and radius in the app. Nothing gets hardcoded anywhere else.

**Required variables:**

```css
:root {
  /* Backgrounds */
  --bg-primary: #0f0f0f;
  --bg-secondary: #1a1a1a;
  --bg-card: #222222;
  --bg-input: #2a2a2a;

  /* Text */
  --text-primary: #f0f0f0;
  --text-secondary: #a0a0a0;
  --text-muted: #606060;

  /* Borders */
  --border-subtle: #2a2a2a;
  --border-default: #333333;

  /* Tag colors — background / text pairs */
  --tag-project-bg: #1e1a2e;
  --tag-project-text: #a89fec;
  --tag-study-bg: #0e1f1a;
  --tag-study-text: #5db896;
  --tag-errand-bg: #231a0a;
  --tag-errand-text: #c9902a;
  --tag-family-bg: #1f0d14;
  --tag-family-text: #c4607a;
  --tag-media-bg: #0c1525;
  --tag-media-text: #5a9fd4;

  /* Accent */
  --accent: #7f77dd;
  --accent-dim: #3c3489;

  /* Rolled-over task flag */
  --rolled-bg: #231a0a;
  --rolled-text: #c9902a;

  /* Spacing */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;

  /* Radius */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-pill: 100px;

  /* Nav */
  --nav-height: 64px;

  /* Typography */
  --font-base: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-size-xs: 11px;
  --font-size-sm: 13px;
  --font-size-md: 15px;
  --font-size-lg: 18px;
}
```

Also add a global reset and base styles:

```css
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html, body, #root {
  height: 100%;
  width: 100%;
  overflow: hidden;
}

body {
  background: var(--bg-primary);
  color: var(--text-primary);
  font-family: var(--font-base);
  font-size: var(--font-size-md);
  -webkit-font-smoothing: antialiased;
}
```

Verify: the browser background turns dark.

---

### M1-T3: Build App.jsx — screen state and layout shell

`App.jsx` is the root component. It holds:
- `activeScreen` state — which screen is currently shown
- A layout wrapper that fills the full viewport
- A content area that renders the active screen
- The BottomNav component (built in M1-T5)

Structure:

```jsx
const SCREENS = ['today', 'plan', 'projects', 'ideas', 'deadlines'];

export default function App() {
  const [activeScreen, setActiveScreen] = useState('today');

  return (
    <div className="app-shell">
      <div className="screen-content">
        {/* render active screen here */}
      </div>
      <BottomNav active={activeScreen} onChange={setActiveScreen} />
    </div>
  );
}
```

CSS for `.app-shell` and `.screen-content`:

```css
.app-shell {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  position: relative;
  background: var(--bg-primary);
}

.screen-content {
  flex: 1;
  overflow-y: auto;
  padding-bottom: var(--nav-height);
}
```

The `max-width: 480px` keeps it mobile-proportioned even on a wide laptop screen.

---

### M1-T4: Create five empty screen components

Create these files in `src/screens/`:

- `Today.jsx`
- `Plan.jsx`
- `Projects.jsx`
- `Ideas.jsx`
- `Deadlines.jsx`

Each one is just a placeholder for now:

```jsx
export default function Today() {
  return (
    <div className="screen-pad">
      <h1 className="screen-title">Today</h1>
    </div>
  );
}
```

Repeat for all five screens with their respective names.

Add to `index.css`:

```css
.screen-pad {
  padding: var(--space-md);
}

.screen-title {
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: var(--space-md);
}
```

Wire all five into `App.jsx` using a simple conditional render:

```jsx
const screenMap = {
  today: <Today />,
  plan: <Plan />,
  projects: <Projects />,
  ideas: <Ideas />,
  deadlines: <Deadlines />,
};

// Inside App return:
{screenMap[activeScreen]}
```

---

### M1-T5: Build BottomNav.jsx

Create `src/components/BottomNav.jsx`.

Five nav items. Each has an icon and a label. The active item is highlighted with `--accent` color. Inactive items use `--text-muted`.

Nav items:

| Screen | Icon (use any simple SVG or emoji placeholder for now) | Label |
|---|---|---|
| today | sun / ☀ | Today |
| plan | calendar / 📅 | Plan |
| projects | folder / 📁 | Projects |
| ideas | bulb / 💡 | Ideas |
| deadlines | clock / 🕐 | Deadlines |

> Note: In M2 we will replace placeholder icons with proper SVG icons. For M1, simple text labels or emoji are fine.

Structure:

```jsx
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
```

CSS:

```css
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 480px;
  height: var(--nav-height);
  display: flex;
  align-items: center;
  background: var(--bg-secondary);
  border-top: 1px solid var(--border-subtle);
  z-index: 100;
}

.nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-muted);
  padding: var(--space-sm) 0;
  transition: color 0.15s ease;
}

.nav-item.active {
  color: var(--accent);
}

.nav-icon {
  font-size: 20px;
  line-height: 1;
}

.nav-label {
  font-size: var(--font-size-xs);
  font-weight: 500;
}
```

---

### M1-T6: Verify

Before marking M1 complete, confirm all of the following:

- [ ] `npm run dev` runs without errors
- [ ] Browser background is dark (#0f0f0f)
- [ ] Bottom nav is visible with all five items
- [ ] Tapping each nav item switches to the correct screen
- [ ] Each screen shows its title text
- [ ] App is centered and max-width 480px on a wide screen
- [ ] No console errors

---

## Patterns to Follow

- All CSS goes in `index.css` for now — no separate component CSS files yet (that comes in M2)
- All colors via CSS variables — no hex values in JSX or CSS outside of `index.css`
- Keep components small and focused
- No prop drilling beyond one level at this stage

## Patterns to Avoid

- Do not install any additional packages during M1 (no icon libraries, no routing libraries)
- Do not create `src/data/` or `src/components/` yet — only `src/screens/` and the single `BottomNav` component
- Do not add any mock data or placeholder task lists
- Do not touch `index.html` beyond what Vite generates

---

## Commit Message Format

After M1 is complete and verified:

```
[M1] Shell complete — dark theme, bottom nav, five empty screens
```
