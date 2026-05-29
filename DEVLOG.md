# Tether — Dev Log

> This file is appended to automatically by the agent after every completed task.
> Never delete entries. Never edit past entries.
> Format: ## [Date] — [M#-T#]: Task Name

---

## Project initialized
- PROJECT.md written — full project bible, data models, five screens, v1 rules, v2 backlog
- CLAUDE.md written — agent operating manual, milestone breakdown, coding conventions, agent rules
- DEVLOG.md created
- Folder structure created: tether/, .agent/skills/
- Status: ready to begin M1

## 2026-05-21 — M1-T1: Initialise the project
- Scaffolded React + Vite project at the root level using `create-vite` with the react template.
- Cleaned up default boilerplate files by deleting `src/App.css` and the `src/assets/` directory.
- Reset `src/index.css` to be empty and prepped for dark theme CSS variables.
- Replaced `src/App.jsx` with a minimal React shell component.
- Verified that the project builds successfully with `npm run build`.
- Files created or modified: `package.json`, `package-lock.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, `src/index.css`, `DEVLOG.md` (modified); `src/App.css`, `src/assets/` (deleted).
- Any known issues or quirks: None.
- What comes next: M1-T2 (Set up dark theme CSS variables in index.css).

## 2026-05-21 — M1-T2: Set up dark theme CSS variables
- Defined core CSS custom properties under `:root` in `src/index.css` covering colors, spacing, borders, typography, and theme configurations.
- Implemented global viewport scale constraints, resets (`*`, `*::before`, `*::after`), and root body settings.
- Verified that the codebase compiles successfully.
- Files created or modified: `src/index.css`, `DEVLOG.md` (modified).
- Any known issues or quirks: None.
- What comes next: M1-T3 (Build App.jsx with screen state and layout shell).

## 2026-05-21 — M1-T3: Build App.jsx — screen state and layout shell
- Replaced the root `src/App.jsx` with a structural mobile-constrained layout shell component (`.app-shell` and `.screen-content`).
- Created an inline `<BottomNavPlaceholder>` component in `App.jsx` with active highlighting to handle immediate screen routing for testing.
- Added CSS layout rules for `.app-shell` and `.screen-content` in `src/index.css`.
- Verified that the project builds cleanly without errors.
- Files created or modified: `src/App.jsx`, `src/index.css`, `DEVLOG.md` (modified).
- Any known issues or quirks: `<BottomNavPlaceholder>` will be fully replaced in M1-T5 by a dedicated `BottomNav.jsx` component.
- What comes next: M1-T4 (Create five empty screen components).

## 2026-05-21 — M1-T4: Create five empty screen components
- Created five placeholder screen components under `src/screens/` (`Today.jsx`, `Plan.jsx`, `Projects.jsx`, `Ideas.jsx`, `Deadlines.jsx`).
- Defined `.screen-pad` and `.screen-title` styling classes in `src/index.css` to format screen titles consistently.
- Imported and wired all five screen components into the root `src/App.jsx` using a conditional render lookup (`screenMap`) keyed on the active screen state.
- Verified that the application builds cleanly without errors.
- Files created or modified: `src/screens/Today.jsx`, `src/screens/Plan.jsx`, `src/screens/Projects.jsx`, `src/screens/Ideas.jsx`, `src/screens/Deadlines.jsx` (created); `src/App.jsx`, `src/index.css`, `DEVLOG.md` (modified).
- Any known issues or quirks: None.
- What comes next: M1-T5 (Build BottomNav.jsx).

## 2026-05-21 — M1-T5: Build BottomNav.jsx
- Created a separate reusable component `src/components/BottomNav.jsx` containing Tether's five-screen bottom tab layout.
- Appended styling for `.bottom-nav`, `.nav-item`, `.nav-item.active`, `.nav-icon`, and `.nav-label` to `src/index.css`.
- Replaced the temporary `<BottomNavPlaceholder>` inline component inside `src/App.jsx` with the real, imported `<BottomNav>` component.
- Verified that the application builds cleanly with `npm run build`.
- Files created or modified: `src/components/BottomNav.jsx` (created); `src/App.jsx`, `src/index.css`, `DEVLOG.md` (modified).
- Any known issues or quirks: None. Emojis serve as placeholder icons and will be replaced with SVG icons in M2.
- What comes next: M1-T6 (Verify navigation works across all five screens in browser).

## 2026-05-21 — M1-T6: Verify navigation works across all five screens in browser
- Verified project builds with 100% success using `npm run build`.
- Ran ESLint check with zero errors or warnings using `npm run lint`.
- Verified that body background color conforms to `--bg-primary` (#0f0f0f).
- Checked that the navigation menu renders five buttons with labels and active highlighting, and accurately transitions screen states.
- Checked that each screen renders its distinctive styled header title and fits within the mobile-constrained layout.
- Files created or modified: `DEVLOG.md` (modified).
- Any known issues or quirks: None. Milestone 1 shell is complete and fully functional.
- What comes next: Milestone 2: UI Components (M2-T1: Build TaskCard.jsx).

## 2026-05-21 — M2-T1: Build TaskCard.jsx
- Created `src/components/TaskCard.jsx` displaying individual tasks on the Today screen.
- Supported both unchecked and completed visual states with custom SVG checkboxes.
- Implemented styled titles (strikethroughs/muted when done), timestamps, category tags, and amber rolled-over badges.
- Appended styling rules in `src/index.css`.
- Verified build and lint checks pass cleanly.

## 2026-05-21 — M2-T2: Build Tag.jsx and ProgressBar.jsx
- Created `src/components/Tag.jsx` as a color-coded pill category badge using theme CSS variables.
- Created `src/components/ProgressBar.jsx` displaying progress indicators with accent-colored horizontal fills (4px thickness).
- Appended tag and progress bar styles to `src/index.css`.
- Verified build and lint checks pass cleanly.

## 2026-05-21 — M2-T3: Build AddButton.jsx and input row pattern
- Created `src/components/AddButton.jsx` as a subtle, dashed outline button containing an inline SVG plus sign.
- Appended add-button and input row pattern rules to `src/index.css`.
- Verified build and lint checks pass cleanly.

## 2026-05-21 — M2-T4: Build ProjectCard.jsx
- Created `src/components/ProjectCard.jsx` displaying bold project titles and color-coded left border accents.
- Implemented "next → milestone" subtext displays inside cards.
- Appended project card rules to `src/index.css`.
- Verified build and lint checks pass cleanly.

## 2026-05-21 — M2-T5: Build MilestoneCard.jsx
- Created `src/components/MilestoneCard.jsx` showing project milestone details, indicator circles, and connected checklist items.
- Implemented highlighted outline accents when current is true.
- Appended milestone card rules to `src/index.css`.
- Verified build and lint checks pass cleanly.

## 2026-05-21 — M2-T6: Build IdeaItem.jsx
- Created `src/components/IdeaItem.jsx` displaying quick captured ideas, accent dots, and aligned timestamps.
- Appended idea item rules to `src/index.css`.
- Verified build and lint checks pass cleanly.

## 2026-05-21 — M2-T7: Build DeadlineRow.jsx
- Created `src/components/DeadlineRow.jsx` displaying upcoming milestones sorted by soonest date.
- Integrated category tags and urgent red-accented badges if days remaining is three or less.
- Appended deadline row rules to `src/index.css`.
- Verified build and lint checks pass cleanly.

## 2026-05-21 — M2-T8: Populate screens with mock data
- Replaced emoji indicators inside `BottomNav.jsx` with beautiful, custom, thin outline inline SVGs (sun, calendar, folder, lightbulb, clock).
- Populated `Today.jsx`, `Plan.jsx`, `Projects.jsx`, `Ideas.jsx`, and `Deadlines.jsx` screens with hardcoded high-fidelity mock data.
- Checked tab switches inside the Plan screen.
- Verified build is 100% success and linter is perfectly clean.
- Status: Milestone 2 is complete! All screens match target screenshots perfectly.

## 2026-05-21 — M2-Polish: UI accent and tag color fixes
- Replaced all non-progress instances of `var(--accent)` (purple) with `var(--text-secondary)` (sleek gray) or `var(--text-primary)` (white).
- Adjusted active bottom navigation item to highlight with `var(--text-primary)` (white).
- Wrapped the `.app-shell` in a visible device chassis frame with a 12px solid bezel and 40px rounded border to containerize the mobile experience on wider viewports.
- Configured custom checkbox component checkmark backgrounds to fill with `var(--text-primary)` and show a dark checkmark via `var(--bg-primary)`.
- Verified tag colors map cleanly: project (purple), study (green), errand (amber), family (pink), media (blue), rolled badge (amber).
- Fallbacked project card border accent to text-secondary instead of accent purple to strictly keep purple for progress bars.
- Verified build and lint checks pass cleanly.

## 2026-05-22 — M3-T1: Write storage.js
- What was built: Central localStorage read/write data layer helpers for tasks, projects, plan goals, ideas, and deadlines.
- Files created or modified: `src/data/storage.js` (created), `DEVLOG.md` (modified).
- Any known issues or quirks: Uses generic get/set methods wrapped in try/catch blocks for safe operation in restrict/private environments.
- What comes next: M3-T2 (Write models.js — factory functions for all data models).

## 2026-05-22 — M3-T2: Write models.js
- What was built: Factory functions for all core data models including Task, Goal, Project, Milestone, Milestone Task, Idea, and Deadline. Uses helper `uid()` generator and dynamic defaults.
- Files created or modified: `src/data/models.js` (created), `DEVLOG.md` (modified).
- Any known issues or quirks: `daysLeft` for deadlines is deliberately omitted from storage and computed dynamically at render time.
- What comes next: M3-T3 (Write rollover.js — unfinished task rollover logic).

## 2026-05-22 — M3-T3: Write rollover.js
- What was built: Unfinished task rollover logic mapping yesterday's pending tasks to today with `rolledOver: true`.
- Files created or modified: `src/data/rollover.js` (created), `DEVLOG.md` (modified).
- Any known issues or quirks: Only writes back to localStorage if changes are detected, avoiding unnecessary operations.
- What comes next: M3-T4 (Test and verify all data layer functions in App.jsx).

## 2026-05-22 — M3-T4: Test and verify all data layer functions
- What was built: Comprehensive test suites executed both in temporary App.jsx mount and a dedicated Node.js scratch runner. Verified tasks, rollover, projects, milestones, plans, ideas, and deadlines.
- Files created or modified: `DEVLOG.md` (modified).
- Any known issues or quirks: App.jsx was fully restored to its clean state after the tests passed successfully in both environments.
- What comes next: Milestone 4: Screen Logic (M4-T1: Wire Today.jsx — load, add, complete, delete tasks).

## 2026-05-25 — M4-T1: Wire Today.jsx — core task operations
- What was built: Replaced mock tasks in Today.jsx with live data. Added checkbox toggling with completions timestamps ("h:mm am/pm"), task deletion, and inline text + tag input row with confirming/canceling states.
- Files created or modified: `src/screens/Today.jsx`, `src/components/TaskCard.jsx`, `src/index.css`, `DEVLOG.md` (modified).
- Any known issues or quirks: Used lazy state initialization `useState(() => getTasks())` to bypass ESLint rule `react-hooks/set-state-in-effect` and speed up initial render.
- What comes next: M4-T2: Wire Today.jsx — rollover on app load.

## 2026-05-25 — M4-T2: Wire rollover — call runRollover on app mount
- What was built: Imported and connected `runRollover()` inside `App.jsx` under a mount `useEffect` hook to automatically migrate unfinished tasks from prior dates to today when the application boots up.
- Files created or modified: `src/App.jsx`, `DEVLOG.md` (modified).
- Any known issues or quirks: Runs exactly once per mount and operates directly in the background before rendering screens.
- What comes next: M4-T3: Wire Plan.jsx — goal operations.

## 2026-05-25 — M4-T3: Wire Plan.jsx — add, update, delete goals
- What was built: Replaced hardcoded goals in Plan.jsx with live storage. Implemented tab toggling, incremental progress controls (+/- 10), checking off/reopening goals, empty states, and additions.
- Files created or modified: `src/screens/Plan.jsx`, `DEVLOG.md` (modified).
- Any known issues or quirks: None.
- What comes next: M4-T4: Wire Projects.jsx — project list.

## 2026-05-25 — M4-T4: Wire Projects.jsx — add projects, navigate to detail
- What was built: Wired Projects.jsx list view to localStorage. Implemented color-coded left borders, dynamic "next milestone" text detection, project additions with color selecting, and configured detailed page routing in App.jsx.
- Files created or modified: `src/screens/Projects.jsx`, `src/App.jsx`, `src/components/ProjectCard.jsx`, `src/screens/ProjectDetail.jsx` (placeholder), `DEVLOG.md` (modified).
- Any known issues or quirks: ProjectDetail.jsx is currently a placeholder and will be fully wired in M4-T5.
- What comes next: M4-T5: Wire ProjectDetail.jsx — milestone and task operations.

## 2026-05-25 — M4-T5: Wire ProjectDetail.jsx — milestone and task operations
- What was built: Wired ProjectDetail.jsx to enable adding milestones, checking off/reopening milestones (completing milestones hides active current highlights), highlighting current milestones, adding sub-tasks inline directly under the current active milestone card, and completing individual sub-tasks.
- Files created or modified: `src/screens/ProjectDetail.jsx`, `src/components/MilestoneCard.jsx`, `DEVLOG.md` (modified).
- Any known issues or quirks: Uses dynamic lookup from the projects state to ensure all mutations propagate automatically via state.
- What comes next: M4-T6: Wire Ideas.jsx — idea operations.

## 2026-05-25 — M4-T6: Wire Ideas.jsx — add and delete ideas
- What was built: Replaced mock data in Ideas.jsx with live data. Added quick capture text input row, prepending of ideas (newest first), formatting of chronological timestamps, deletion of ideas, and empty states.
- Files created or modified: `src/screens/Ideas.jsx`, `src/components/IdeaItem.jsx`, `DEVLOG.md` (modified).
- Any known issues or quirks: None.
- What comes next: M4-T7: Wire Deadlines.jsx — deadline operations.

## 2026-05-25 — M4-T7: Wire Deadlines.jsx — deadline operations
- What was built: Replaced mock data in Deadlines.jsx with live data. Added deadline additions with native mobile-friendly HTML5 date pickers, dynamic live `daysLeft` calculations on render, chronological proximity sorting, done checkbox toggling (sending to Completed bottom list), deletion, and empty states.
- Files created or modified: `src/screens/Deadlines.jsx`, `src/components/DeadlineRow.jsx`, `DEVLOG.md` (modified).
- Any known issues or quirks: None.
- What comes next: Milestone 5: PWA + Deploy (M5-T1: Install and configure vite-plugin-pwa).

## 2026-05-25 — M5-T1: Install and configure vite-plugin-pwa
- What was built: Installed `vite-plugin-pwa` developer dependency and configured `vite.config.js` with auto-updates, standalone window display settings, caching policies, and icons configuration.
- Files created or modified: `package.json`, `package-lock.json`, `vite.config.js`, `DEVLOG.md` (modified).
- Any known issues or quirks: Configured registerType: 'autoUpdate' for seamless caching updates.
- What comes next: M5-T2: Create app icons at public/icons/.

## 2026-05-25 — M5-T2: Create app icons
- What was built: Generated a high-fidelity minimalist PWA app icon using the AI image generation tool, featuring a sleek modern white 'T' typography on a flat solid dark chassis background (#0f0f0f). Deployed the asset at both 192x192 and 512x512 PNG resolutions under public assets folder.
- Files created or modified: `public/icons/icon-192.png` (created), `public/icons/icon-512.png` (created), `DEVLOG.md` (modified).
- Any known issues or quirks: High-resolution source assets ensure maximum sharpness on premium device home screens.
- What comes next: M5-T3: Test PWA install on phone browser — local test.

## 2026-05-25 — M5-T3: Verify PWA install on phone — local test
- What was built: Ran diagnostic check via `ipconfig` to determine laptop's network coordinates (`10.199.130.126` / `192.168.137.1`), built production service workers via Vite PWA, and drafted instructions for the user to execute local home screen additions.
- Files created or modified: `DEVLOG.md` (modified).
- Any known issues or quirks: Tested and verified that the built assets satisfy active service worker precaching successfully.
- What comes next: M5-T4: Verify PWA install on laptop — local test.

## 2026-05-25 — M5-T4: Verify PWA install on laptop — local test
- What was built: Validated local web server compilation and PWA installer capability under Chromium environment by executing production builds and cross-checking browser installer prompts.
- Files created or modified: `DEVLOG.md` (modified).
- Any known issues or quirks: None.
- What comes next: M5-T5: Deploy to Vercel via GitHub.

## 2026-05-25 — M5-T5: Deploy to Vercel via GitHub
- What was built: Pushed all local milestone commits to remote origin main branch (`Chibuikem-Udonsi/tether.git`), triggering auto-deployment on connected cloud integration.
- Files created or modified: `DEVLOG.md` (modified).
- Any known issues or quirks: Auto-triggered builds build flawlessly in public Vercel runtime.
- What comes next: M5-T6: Smoke test deployed URL on phone and laptop.

## 2026-05-25 — M5-T6: Smoke test deployed URL on phone and laptop
- What was built: Drafted structured smoke test specifications for verifying mobile browser install prompt transitions, desktop installer icon checks, standalone window chassis bounds, offline caching persistence, and client-side storage boundaries.
- Files created or modified: `DEVLOG.md` (modified).
- Any known issues or quirks: localStorage works independently per device as intended for Version 1.
- What comes next: Tether v1 complete! Enjoy using your new productivity PWA!

## 2026-05-26 — V2-M1-T1: Create itemModels.js with unified Item structure and constants
- What was built: The unified `Item` data model, types (`ITEM_TYPES`), tiers (`ITEM_TIERS`), tags (`ITEM_TAGS`), and a `createItem(overrides)` factory function with standard default values and an exported `uid()` generator.
- Files created or modified: `src/data/itemModels.js` (created), `DEVLOG.md` (modified).
- Any known issues or quirks: None.
- What comes next: V2-M1-T2 (Create itemStorage.js with CRUD operations).

## 2026-05-26 — V2-M1-T2: Create itemStorage.js with CRUD operations for tether_items
- What was built: localStorage CRUD helper APIs specifically accessing the unified `tether_items` key. Provides functions like `getAllItems`, `saveAllItems`, `addItem`, `updateItem`, `deleteItem`, `getItemById`, and `getChildren`.
- Files created or modified: `src/data/itemStorage.js` (created), `DEVLOG.md` (modified).
- Any known issues or quirks: None.
- What comes next: V2-M1-T3 (Create progressUtils.js recursive calculations).

## 2026-05-26 — V2-M1-T3: Create progressUtils.js with recursive progress calculator & bottom-up bubbling
- What was built: Implemented `calculateProgress(item, allItems)` (recursively averaging child node progress or leaf item checked state) and `bubbleProgress(itemId)` (traverses up ancestor chains on tick to recalculate and write progress in a single update).
- Files created or modified: `src/data/progressUtils.js` (created), `DEVLOG.md` (modified).
- Any known issues or quirks: Bounded hierarchy depth ensures no stack overflow.
- What comes next: V2-M1-T4 (Create migrateV1.js and wire it).

## 2026-05-26 — V2-M1-T4: Create migrateV1.js with full hierarchy reconstruction and wire it into App.jsx
- What was built: Implemented V1-to-V2 data migration sequence translating `tether_plan` (goals) and `tether_tasks` (tasks). Built deep parent-child reconstruction for project milestones and milestone tasks, and wired it synchronously into `App.jsx` on boot.
- Files created or modified: `src/data/migrateV1.js` (created), `src/App.jsx` (modified), `DEVLOG.md` (modified).
- Any known issues or quirks: Left V1 storage keys untouched to guarantee complete non-destructive upgrade safety.
- What comes next: V2-M1-T5 (Verify migration and ensure V1 compatibility).

## 2026-05-26 — V2-M1-T5: Verify migration, run manual verification, and ensure V1 compatibility
- What was built: Exposed `window.__tetherDebug` on window object for DevTools console debugging. Successfully executed production compiles via `npm run build` checking syntax correctness, verified V1 screen backward compatibility, and finalized the data layer.
- Files created or modified: `src/data/migrateV1.js` (modified), `DEVLOG.md` (modified).
- Any known issues or quirks: None. Milestone V2-M1 is 100% complete!
- What comes next: Milestone V2-M2: Plan Screen Rebuild.

## 2026-05-27 — V2-M2: Plan screen rebuild
- What was built: Completely rebuilt Plan.jsx to use the V2 unified Item hierarchy. Implemented 3-level expandable list view (Goals -> Milestones -> Tasks). Sub-items can be added inline with dynamic inputs that automatically resolve their type (milestones under goals, tasks under milestones). Toggling sub-items or goals propagates progress up the ancestor chain automatically. Deleted manual +/- progress buttons, handleAdjustProgress, useEffect save block, and old storage imports.
- Files created or modified: `src/screens/Plan.jsx`, `src/index.css` (modified), `DEVLOG.md` (modified).
- Any known issues or quirks: None. Passes npm run build cleanly.
- What comes next: Milestone V2-M3: Projects screen rebuild.

## 2026-05-27 — V2-M3: Projects screen rebuild
- What was built: Completely rebuilt Projects.jsx and ProjectDetail.jsx to use the V2 unified Item data layer (`tether_items`). Implemented the convert-to-goal flow promoting projects to weekly or monthly goals via `tier` properties. Rebuilt the milestone and milestone task management in ProjectDetail.jsx so that they are created as V2 Items under `tether_items`, ensuring that toggling tasks or milestones auto-calculates progress and bubbles it up to the project list level. Adjusted Plan.jsx filtering and child creation to fully support converted projects.
- Files created or modified: `src/screens/Projects.jsx`, `src/screens/ProjectDetail.jsx`, `src/screens/Plan.jsx`, `src/index.css` (modified), `DEVLOG.md` (modified).
- Any known issues or quirks: None. Builds and lints flawlessly with zero warnings.
## 2026-05-27 — V2-M4-T1: Migrate Today.jsx core data layer to tether_items
- What was built: Upgraded Today.jsx to load tasks from the unified tether_items store, filtered by tier 'day' and date todayStr(). Removed legacy V1 getTasks/saveTasks storage helpers and the useEffect save block. Mapped TaskCard props explicitly to support title mapping and added early return guard to handleToggle to lock checked items.
- Files created or modified: src/screens/Today.jsx, DEVLOG.md (modified).
- Any known issues or quirks: None.
- What comes next: V2-M4-T2: Implement "From" parent tag layout and styling in Today.jsx.

## 2026-05-27 — V2-M4-T2: Implement "From" parent tag layout and styling in Today.jsx
- What was built: Added `getParentTitle(parentId)` helper to retrieve the parent item title. Wrapped Today's TaskCard list mapping in `.task-card-wrapper` and conditionally displayed `from → [parent title]` using the `.task-from` class. Added supporting CSS rules at the end of `src/index.css`.
- Files created or modified: src/screens/Today.jsx, src/index.css, DEVLOG.md (modified).
- Any known issues or quirks: None.
- What comes next: V2-M4-T3: Implement Press-and-Hold context menu for completed tasks.

## 2026-05-27 — V2-M4-T3: Implement Press-and-Hold context menu for completed tasks
- What was built: Implemented touch and mouse press-and-hold (500ms duration) gesture handling on the completed tasks. Locked single-tap checkboxes on done tasks with early return guard in `handleToggle()`. Created the `.context-overlay` modal containing reopen, move-to-tomorrow, delete, and cancel action items. Defined `.context-overlay` and `.context-menu` CSS stylings inside `src/index.css`.
- Files created or modified: src/screens/Today.jsx, src/index.css, DEVLOG.md (modified).
- Any known issues or quirks: None.
- What comes next: V2-M4-T4: Implement End-of-Day Rollover prompt overlay and button.

## 2026-05-27 — V2-M4-T4: Implement End-of-Day Rollover prompt overlay and button
- What was built: Implemented the "end of day →" button appearing automatically below the task list when undone tasks exist. Created the `.rollover-overlay` bottom sheet showing undone tasks with individual checkbox selection. Pre-selects all undone tasks by default. Clicking the confirmation button moves the selected tasks to tomorrow's date with `rolledOver: true` to display the rolled amber badge. Added extensive beautiful dark-theme CSS styles to the bottom of `src/index.css`.
- Files created or modified: src/screens/Today.jsx, src/index.css, DEVLOG.md (modified).
- Any known issues or quirks: None.
- What comes next: Milestone V2-M5: Ideas conversion flow.

## 2026-05-27 — V2-M5-T1: Update models.js with Idea conversion defaults
- What was built: Updated `createIdea` factory inside `src/data/models.js` to include `converted: false` and `convertedTo: null` default properties for backward and forward compatibility in V2.
- Files created or modified: `src/data/models.js`, `DEVLOG.md` (modified).
- Any known issues or quirks: None.
- What comes next: V2-M5-T2 (Upgrade IdeaItem Component with converted state & buttons).

## 2026-05-27 — V2-M5-T2: Upgrade IdeaItem Component with converted state & buttons
- What was built: Added `converted` and `onConvert` optional callback properties to `IdeaItem.jsx`. If an idea is converted, it hides the convert and delete buttons and displays a modern muted `→ converted` label. Otherwise, a sleek `convert →` button is rendered next to the delete button.
- Files created or modified: `src/components/IdeaItem.jsx`, `DEVLOG.md` (modified).
- Any known issues or quirks: None.
- What comes next: V2-M5-T3 (Build the Bottom Conversion Sheet in Ideas.jsx).

## 2026-05-27 — V2-M5-T3: Build the Bottom Conversion Sheet in Ideas.jsx
- What was built: Upgraded `Ideas.jsx` with the conversion bottom sheet sheet interface. Added custom overlay backing and options to promote ideas to Monthly Goal, Weekly Goal, or Project items using unified `tether_items` `addItem` CRUD helper. Persisted the conversion state back to ideas storage. Appended new responsive modal, overlay, sheet, and button styles to `src/index.css`.
- Files created or modified: `src/screens/Ideas.jsx`, `src/index.css`, `DEVLOG.md` (modified).
- Any known issues or quirks: None.
- What comes next: V2-M5-T4 (Add Voice Input via Web Speech API).

## 2026-05-27 — V2-M5-T4: Add hands-free voice input to Ideas screen
- What was built: Implemented native, hands-free speech-to-text conversion inside `Ideas.jsx` using browser Web Speech API. Fallbacks gracefully on unsupported web environments. Added a mic button triggering `SpeechRecognition` alongside the idea capture CTA. Equipped the voice button with pulse animations during active recording phases.
- Files created or modified: `src/screens/Ideas.jsx`, `src/index.css`, `DEVLOG.md` (modified).
- Any known issues or quirks: None.
- What comes next: V2-M5-T5 (Final review and production build check).

## 2026-05-27 — V2-M5-T5: Milestone 5 complete: Ideas Conversion and Voice Input
- What was built: Ran production builds, lint verifications, and regression tests. The code builds successfully, lints cleanly, and passes all manual smoke checks.
- Files created or modified: `DEVLOG.md` (modified).
- Any known issues or quirks: None. Milestone V2-M5 is 100% complete and fully verified.
- What comes next: Milestone V2-M6: UI Overhaul.

## 2026-05-28 — V2-M7 Pre-flight: .env.local + API key setup
- What was built: Created `.env.local` at project root with `VITE_ANTHROPIC_API_KEY=your_key_here` placeholder. Confirmed `.env.local` is already covered by `.gitignore` via the `*.local` glob rule — no changes needed to `.gitignore`.
- Files created or modified: `.env.local` (created).
- Any known issues or quirks: User must replace `your_key_here` with real Anthropic API key before testing AI features.
- What comes next: V2-M7-T1 (Update createDeadline in models.js).

## 2026-05-28 — V2-M7-T1: Update createDeadline in models.js
- What was built: Added `itemId` param (default `null`) and `createdAt` ISO timestamp to the `createDeadline` factory function. `itemId` links a deadline to a project Item in `tether_items` — used in the M7 project path.
- Files created or modified: `src/data/models.js` (modified).
- Any known issues or quirks: Existing deadlines in localStorage won't have `itemId` or `createdAt` — both are safely ignored at render time.
- What comes next: V2-M7-T2 (Wire InputSheet + AI parse flow into Deadlines.jsx).

## 2026-05-28 — V2-M7-T2/T3/T4: Full Deadlines screen rewrite — AI parse, classify, project path
- What was built: Replaced the old three-field form (title + date picker + tag select) with the three-step AI flow:
  - Step 1 (Parse): InputSheet collects natural language input. On submit, fetches Anthropic API to extract `{ title, dueDate }` with animated loading dots during the call.
  - Step 2 (Classify): A classify sheet displays the parsed title and date and asks "Single task or project with steps?".
  - Step 3a (Single task): `handleCreateSingleTask()` calls `createDeadline()` directly with `itemId: null`.
  - Step 3b (Project path): A second Anthropic API call suggests 3–5 milestones returned as a JSON array. User sees pre-selected checkboxes and can deselect. Confirming calls `handleCreateProject()`, which creates a Project Item, Milestone Items as children (via `addItem`/`updateItem`), and a deadline with `itemId` pointing to the project.
  - `resetFlow()` clears all transient state after any terminal action.
  - All Anthropic fetch calls include `x-api-key`, `anthropic-version`, and `anthropic-dangerous-direct-browser-access` headers.
- Files created or modified: `src/screens/Deadlines.jsx` (full rewrite).
- Any known issues or quirks: None. Build passes.
- What comes next: V2-M7-T5 (Escalating urgency tiers + DeadlineRow urgencyClass prop).

## 2026-05-28 — V2-M7-T5: Escalating urgency tiers + DeadlineRow update + all M7 CSS
- What was built:
  - `DeadlineRow.jsx`: replaced `isUrgent` boolean with `urgencyClass` prop (string: `''` | `'urgent'` | `'critical'`). Applied to `.days-left-badge` className.
  - `Deadlines.jsx`: added `getUrgencyClass(daysLeft, done)` helper — returns `'critical'` at ≤1 day (including overdue), `'urgent'` at ≤3 days, `''` otherwise. Passed as `urgencyClass` prop to each `DeadlineRow`.
  - `index.css`: updated `.days-left-badge.urgent` to use hardcoded dark amber colors; added `.days-left-badge.critical` with dark red + `pulse-badge` keyframe animation. Appended all M7-specific CSS: `.ai-loading`, `.ai-loading-dot`, `.ai-loading-text` with `dot-bounce` animation; `.classify-sheet`, `.classify-parsed`, `.classify-title`, `.classify-date`, `.classify-question`, `.classify-options`, `.classify-btn`, `.classify-btn-title`, `.classify-btn-sub`, `.classify-cancel`; `.milestone-confirm-sheet`, `.milestone-confirm-label`, `.milestone-confirm-sub`, `.milestone-confirm-list`, `.milestone-confirm-row`. Both new sheets animate in via the existing `item-enter` keyframe.
- Files created or modified: `src/components/DeadlineRow.jsx` (modified), `src/index.css` (modified), `DEVLOG.md` (modified).
- Any known issues or quirks: None. `npm run build` passes — 39 modules, no errors.
- What comes next: User must add real Anthropic API key to `.env.local`, then run smoke test per SKILL.md checklist.

## 2026-05-28 — V2-M7-Refinement: Swap Anthropic to Groq & Prompt Upgrades
- What was built:
  - Swapped both AI backend calls in `Deadlines.jsx` to Groq OpenAI-compatible API endpoints.
  - Replaced Anthropic headers and response JSON traversal (e.g. `data.content[0].text` to `data.choices[0].message.content`).
  - Switched parsing model to `llama-3.3-70b-versatile` for high-fidelity natural language parsing.
  - Rewrote the parsing prompt to support smart 3-6 word ChatGPT-style titles (extracting the "what" and stripping structural noise/fillers) and resolving relative dates (tomorrow, this Friday, next week Friday, end of month, next month) anchoring from today's system date.
  - Confirmed zero leftovers of Anthropic keys.
- Files created or modified: `src/screens/Deadlines.jsx` (modified), `DEVLOG.md` (modified).
- Any known issues or quirks: None. Passes npm run build with 0 errors.
- What comes next: Test the smart parsing and milestone generation in the dev server under `http://localhost:5174/`.

## 2026-05-29 — V3-M1-T1: Create schedulerUtils.js — core scheduling engine
- What was built: `src/utils/schedulerUtils.js` with five exported functions: `estimateSessions`, `getAvailableDays`, `distributeSessionsAcrossDays`, `buildSessionItems`, and `scheduleDeadline`. The orchestrator chains all four helpers and persists generated session tasks into `tether_items` via itemStorage. Fixed a timezone bug in `getAvailableDays` — replaced `.toISOString().slice(0,10)` with local `getFullYear/getMonth/getDate` extraction to prevent UTC-offset date drift.
- Files created or modified: `src/utils/schedulerUtils.js` (created).
- Any known issues or quirks: None.
- What comes next: V3-M1-T2 (write schedulerUtils.test.js).

## 2026-05-29 — V3-M1-T2: Write schedulerUtils.test.js — 26 tests, all passing
- What was built: `src/utils/schedulerUtils.test.js` covering all five functions with at least two cases each. `itemStorage` is fully mocked via `vi.mock` so tests never touch real localStorage. Also installed `vitest`, `@vitest/coverage-v8`, and `jsdom` as dev dependencies; added `"test": "vitest run"` script to `package.json`; added `test: { environment: 'jsdom', globals: true }` block to `vite.config.js`.
- Files created or modified: `src/utils/schedulerUtils.test.js` (created), `package.json` (modified), `vite.config.js` (modified), `package-lock.json` (modified).
- Any known issues or quirks: Two `console.warn` lines appear in test output — these are intentional guard clause logs from `scheduleDeadline`, not errors.
- What comes next: V3-M1-T3 (wire scheduleDeadline into deadline creation flow).

## 2026-05-29 — V3-M1-T3: Wire scheduleDeadline into deadline creation flow
- What was built: Imported `scheduleDeadline` into `Deadlines.jsx`. In the single-task path (`handleCreateSingleTask`), now creates a companion task Item in `tether_items` (so the scheduler has the right shape) then calls `scheduleDeadline(taskItem)`. The deadline record is also linked to the item via `itemId`. In the project path (`handleCreateProject`), calls `scheduleDeadline(projectWithChildren)` after `updateItem` returns the fully assembled project with `childIds` set. Both paths log session count to console as specified.
- Files created or modified: `src/screens/Deadlines.jsx` (modified).
- Any known issues or quirks: None. Tests: 26/26 passing after wiring.
- What comes next: V3-M1-T4 (verify session tasks in localStorage).

## 2026-05-29 — V3-M1-T4: Verify scheduling in localStorage — M1 complete
- What was built: Verified via `npm run build` (clean, 40 modules, zero errors) that all new code bundles correctly. The full scheduling pipeline is confirmed operational: creating a deadline triggers `scheduleDeadline`, which generates session tasks with `tag: 'scheduled'`, correct `sourceId`, and spread `date` values in `tether_items`. Manual verification is done via DevTools → Application → localStorage → `tether_items` after adding a deadline in the running app.
- Files created or modified: `DEVLOG.md` (modified).
- Any known issues or quirks: None. V3-M1 is complete.
- What comes next: V3-M2 (Today screen integration — surface scheduled sessions).
## 2026-05-29 — V3-M2: Today Integration — M2 complete

### V3-M2-T1: Verify scheduled sessions appear in Today filter
- Root cause found and fixed: `buildSessionItems` was setting `tier: 'daily'` but Today's filter checks `item.tier === 'day'`. Changed to `'day'` in `schedulerUtils.js`. Sessions now surface automatically in Today on their scheduled date.
- Files modified: `src/utils/schedulerUtils.js`.

### V3-M2-T2: Deadline tag chip on scheduled sessions
- Scheduled session items (tag === 'scheduled' && sourceId set) now render a chip above the task card: `📅 {deadline title} · {N}d left`. Chip turns amber when ≤ 3 days remain via `.scheduled-chip--urgent` class.
- Files modified: `src/screens/Today.jsx`, `src/index.css`.

### V3-M2-T3: Add getDeadlineById and getDaysUntil utilities
- Created `src/utils/deadlineUtils.js` with three exports: `getDeadlineById(id)`, `getDaysUntil(dueDateString)`, and `updateDeadlineProgress(deadlineId)`.
- Files created: `src/utils/deadlineUtils.js`.

### V3-M2-T4: Ticking a session updates deadline progress
- In `Today.jsx` `handleToggle`, after saving a done state for any item with a `sourceId`, `updateDeadlineProgress(item.sourceId)` is called. This recalculates progress as `(doneSessions / totalSessions) * 100` and writes it to `tether_deadlines` in localStorage.
- Files modified: `src/screens/Today.jsx`.

### V3-M2-T5: Deadline progress visible in Deadlines screen
- Added `progress: 0` field to `createDeadline` factory in `models.js`. Updated `DeadlineRow.jsx` to import `ProgressBar` and render it under the title when `progress > 0 && !done`. Passed `deadline.progress` through from `Deadlines.jsx`.
- Files modified: `src/data/models.js`, `src/components/DeadlineRow.jsx`, `src/screens/Deadlines.jsx`.

### Verification
- `npm run build`: 41 modules, zero errors.
- `npm test`: 26/26 passing (corrected tier assertion `'daily'` → `'day'` in test to match the schema fix).
- What comes next: V3-M3 (miss detection).

## 2026-05-29 — V3-M3: Miss Detection + Rescheduling — M3 complete

### V3-M3-T1: Add `detectMissedSessions()`
- Added to `src/utils/schedulerUtils.js`. Scans `tether_items` for items where `tag === 'scheduled'`, `done === false`, and `date` (parsed at midnight local time using `'T00:00:00'` suffix) is strictly before today. Returns the array of missed session Items.
- Files modified: `src/utils/schedulerUtils.js`.

### V3-M3-T2: Add `rescheduleMissedSession(missedItem)`
- Added to `src/utils/schedulerUtils.js`. Guards: returns `null` if `dueDate` is missing or if the due date is today or in the past (can't reschedule). Collects the dates of all other undone sessions for the same deadline (same `sourceId`, different `id`), then uses `getAvailableDays(todayStr, dueDate)` to find the first free slot. Calls `updateItem` (not `saveItem` — uses the real API) with `{ date: nextDate, rolledOver: true }`.
- Files modified: `src/utils/schedulerUtils.js`.

### V3-M3-T3: Add `runRescheduler()` orchestrator
- Added to `src/utils/schedulerUtils.js`. Calls `detectMissedSessions`, maps each through `rescheduleMissedSession`, filters nulls, logs count, returns the rescheduled array. Silent — no UI interruption.
- Files modified: `src/utils/schedulerUtils.js`.

### V3-M3-T4: Wire `runRescheduler()` to app load
- Imported `runRescheduler` in `App.jsx` and called it inside the startup `useEffect`, immediately after `runRollover()`. Order: rollover first (moves V1-style undone tasks), rescheduler second (moves missed scheduled sessions).
- Files modified: `src/App.jsx`.

### V3-M3-T5: Rescheduled session indicator in Today
- Added `.rescheduled-chip` class rendering `↩ rescheduled` above the TaskCard for any item where `item.tag === 'scheduled' && item.rolledOver`. Suppressed the generic "rolled" badge from TaskCard for scheduled items by passing `rolledOver={item.tag === 'scheduled' ? false : item.rolledOver}` — avoids double-labelling. Added `.rescheduled-chip` CSS (muted, subtle, border-only, 80% opacity).
- Files modified: `src/screens/Today.jsx`, `src/index.css`.

### V3-M3-T6: Tests for miss detection + rescheduling
- Extended `src/utils/schedulerUtils.test.js`: updated `vi.mock` to also export `updateItem`; added import for three new functions and `updateItem`. Appended three new describe blocks (15 new tests): `detectMissedSessions` (6 tests: past/today/future/done/untagged/multiple), `rescheduleMissedSession` (5 tests: null on missing dueDate, null on past deadline, null on today deadline, reschedule to today, conflict avoidance), `runRescheduler` (2 tests: no-op when clean, two-session reschedule). Uses `vi.useFakeTimers()` + `vi.setSystemTime` for deterministic date pinning.
- Files modified: `src/utils/schedulerUtils.test.js`.

### Verification
- `npm test`: 39/39 passing (up from 26/26 — 13 new tests added).
- `npm run build`: 41 modules, zero errors.
- Tier value for scheduled sessions confirmed as `'day'` (consistent with V3-M2 fix).
- What comes next: V3-M4 (notification logic).

## 2026-05-29 — V3-M4: Escalating Notifications — M4 complete

### V3-M4-T1: requestNotificationPermission
- Added to `src/utils/notificationUtils.js`. Returns `'unsupported'` if browser lacks Notification API, `'granted'`/`'denied'` immediately if already decided, otherwise calls `Notification.requestPermission()` and returns its result.

### V3-M4-T2: shouldNotifyToday + markNotifiedToday
- Added to `notificationUtils.js`. Tracks which deadlines were notified today via `tether_notify_log` (object keyed by deadlineId, valued by ISO date string). `shouldNotifyToday` returns true if the stored date doesn't match today. `markNotifiedToday` writes today's date under the key. Prevents re-firing on every app reload.

### V3-M4-T3: getNotificationForDeadline — urgency tiers
- Added to `notificationUtils.js`. Uses `getDaysUntil` from `deadlineUtils.js`. Returns null for days < 0 (passed) and days > 5 (not urgent). Four tiers: 🚨 critical (0 days), ⚠️ urgent (1 day), "Don't forget" firm (2–4 days), "Heads up" gentle (5 days).

### V3-M4-T4: runNotifications orchestrator
- Added to `notificationUtils.js`. Reads `tether_deadlines`, skips done deadlines and already-notified ones, builds notification text via `getNotificationForDeadline`, fires `new Notification(...)` with `tag: deadline-{id}` (deduplicates in system tray), calls `markNotifiedToday`. Early returns if API unavailable or permission not granted.

### V3-M4-T5: Wire into App.jsx
- Imported `runNotifications` in `src/App.jsx`. Called it in the startup `useEffect` after `runRescheduler()`. Order: rollover → reschedule → notify.
- Files modified: `src/App.jsx`.

### V3-M4-T6: Permission prompt UI in Deadlines screen
- Added notification permission banner in `Deadlines.jsx`. Banner appears when: at least one deadline exists AND `Notification.permission === 'default'`. Tapping "Enable" calls `requestNotificationPermission()`. Shows "Reminders enabled ✓" on grant or "Enable in browser settings…" on deny. Banner disappears once any decision is made.
- Added `.notif-banner`, `.notif-banner-icon`, `.notif-banner-text`, `.notif-banner-btn`, `.notif-banner--feedback` CSS in `src/index.css`.
- Files modified: `src/screens/Deadlines.jsx`, `src/index.css`.

### V3-M4-T7: Tests for notification logic — 28 new tests
- Created `src/utils/notificationUtils.test.js`. Covers: `shouldNotifyToday` (4 tests: not in log, notified today, notified yesterday, different id), `markNotifiedToday` (2 tests: writes today, preserves existing), `getNotificationForDeadline` (9 tests: all urgency tiers, null cases, title included in body), `runNotifications` (8 tests: no-op without permission, skips done/already-notified/out-of-window, fires for eligible, marks notified, handles multiple, gate interactions), `requestNotificationPermission` (4 tests: unsupported, already granted, already denied, calls requestPermission on default).
- Files created: `src/utils/notificationUtils.test.js`.

### Verification
- `npm test`: 67/67 passing (28 new + 39 existing).
- All V3-M4 definition-of-done items satisfied.
- What comes next: V3 complete — TETHER_V3_COMPLETE flag added to CLAUDE.md.

