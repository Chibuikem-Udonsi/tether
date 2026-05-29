import { useState, useEffect } from 'react';
import DeadlineRow from '../components/DeadlineRow.jsx';
import AddButton from '../components/AddButton.jsx';
import InputSheet from '../components/InputSheet.jsx';
import { getDeadlines, saveDeadlines } from '../data/storage.js';
import { createDeadline } from '../data/models.js';
import { addItem, getAllItems, updateItem } from '../data/itemStorage.js';
import { createItem, ITEM_TYPES } from '../data/itemModels.js';
import { scheduleDeadline } from '../utils/schedulerUtils.js';
import { requestNotificationPermission } from '../utils/notificationUtils.js';

// Calculate days remaining dynamically
function computeDaysLeft(dueDateStr) {
  if (!dueDateStr) return 0;
  const parts = dueDateStr.split('-');
  if (parts.length !== 3) return 0;
  const due = new Date(parts[0], parts[1] - 1, parts[2]);
  const now = new Date();
  due.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  const diff = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
  return diff;
}

function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
}

function getUrgencyClass(daysLeft, done) {
  if (done || daysLeft === null || daysLeft === undefined) return '';
  if (daysLeft <= 1) return 'critical';
  if (daysLeft <= 3) return 'urgent';
  return '';
}

async function parseDeadlineInput(text) {
  const today = new Date().toISOString().split('T')[0];

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 200,
      messages: [{
        role: 'user',
        content: `Today is ${today} (YYYY-MM-DD). Parse the user's deadline note and return ONLY a JSON object — no markdown, no explanation, no extra text:
{ "title": string, "dueDate": "YYYY-MM-DD" | null }

TITLE RULES — generate a smart, concise title (3–6 words):
- Extract the WHAT, not the how or when.
- Never repeat the full sentence. Never start with "I need to", "I have to", or similar filler.
- Use title case. Use an em dash for notable context (e.g. "Heimdal Prototype — NEXTGEN").
- Examples:
  "i need to submit my math assignment before friday" → "Math Assignment Submission"
  "my mom wants me to clean the house this weekend" → "Clean House for Mom"
  "i have to finish the heimdal prototype for the nextgen challenge" → "Heimdal Prototype — NEXTGEN"
  "submit haps report by june 10" → "HAPS Report Submission"

DATE RULES — resolve relative dates using today (${today}):
- "tomorrow" = today + 1 day.
- "this Friday" = the coming Friday of the current week.
- "next week Friday" = the Friday of next week (7+ days away).
- "end of month" = last day of the current month.
- "next month" = first day of next month.
- If a specific date like "June 10" is given, resolve to the correct year.
- Return null ONLY if there is absolutely no date reference in the text.

Text: "${text}"`,
      }],
    }),
  });

  const data = await response.json();
  const raw = data.choices?.[0]?.message?.content || '';

  try {
    return JSON.parse(raw.trim());
  } catch {
    return { title: text.trim(), dueDate: null };
  }
}

async function suggestMilestones(parsed) {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 400,
      messages: [{
        role: 'user',
        content: `Suggest 3-5 milestones for this project deadline.
Return ONLY a JSON array of strings with no extra text, no markdown:
["Milestone 1", "Milestone 2", "Milestone 3"]

Keep each milestone short (under 8 words), actionable, and ordered logically.

Project: "${parsed.title}"
Due: ${parsed.dueDate || 'no date set'}`,
      }],
    }),
  });

  const data = await response.json();
  const raw = data.choices?.[0]?.message?.content || '[]';

  try {
    return JSON.parse(raw.trim());
  } catch {
    return [];
  }
}

function resetFlow(setters) {
  setters.setNaturalInput('');
  setters.setParsed(null);
  setters.setClassifyStep(false);
  setters.setMilestones([]);
  setters.setIsSuggesting(false);
  setters.setShowInput(false);
  setters.setIsParsing(false);
}

export default function Deadlines() {
  const [deadlines, setDeadlines]       = useState(() => getDeadlines());
  const [showInput, setShowInput]       = useState(false);
  const [naturalInput, setNaturalInput] = useState('');
  const [isParsing, setIsParsing]       = useState(false);
  const [parsed, setParsed]             = useState(null);
  const [classifyStep, setClassifyStep] = useState(false);
  const [milestones, setMilestones]     = useState([]);
  const [isSuggesting, setIsSuggesting] = useState(false);

  // Notification permission banner state
  const [notifPermission, setNotifPermission] = useState(
    () => ('Notification' in window ? Notification.permission : 'unsupported')
  );
  const [notifBannerMsg, setNotifBannerMsg] = useState(null);

  const setters = {
    setNaturalInput, setParsed, setClassifyStep,
    setMilestones, setIsSuggesting, setShowInput, setIsParsing,
  };

  // Save to storage whenever deadlines change
  useEffect(() => {
    if (deadlines.length >= 0) {
      saveDeadlines(deadlines);
    }
  }, [deadlines]);

  // Show notification banner the first time there is at least one deadline
  // and permission hasn't been decided yet
  const showNotifBanner =
    deadlines.length > 0 &&
    notifPermission === 'default' &&
    notifBannerMsg === null;

  async function handleEnableNotifications() {
    const result = await requestNotificationPermission();
    setNotifPermission(result);
    if (result === 'granted') {
      setNotifBannerMsg('Reminders enabled ✓');
    } else if (result === 'denied') {
      setNotifBannerMsg('Enable in browser settings to get deadline reminders.');
    }
  }

  // Step 1 — AI parse submitted text
  async function handleNaturalSubmit(text) {
    if (!text.trim()) return;
    setNaturalInput(text);
    setShowInput(false);
    setIsParsing(true);
    try {
      const result = await parseDeadlineInput(text);
      setParsed(result);
      setClassifyStep(true);
    } catch {
      setParsed({ title: text.trim(), dueDate: null });
      setClassifyStep(true);
    } finally {
      setIsParsing(false);
    }
  }

  // Step 3a — Single task path
  function handleCreateSingleTask() {
    if (!parsed) return;

    // Create a task Item in tether_items so scheduleDeadline has the right shape
    const taskItem = createItem({
      title: parsed.title,
      type: ITEM_TYPES.TASK,
      tier: 'day',
      dueDate: parsed.dueDate,
      parentId: null,
    });
    addItem(taskItem);

    // Create the deadline record linked to this Item
    const newDeadline = createDeadline({
      title: parsed.title,
      dueDate: parsed.dueDate,
      tag: null,
      itemId: taskItem.id,
    });
    setDeadlines(prev => [...prev, newDeadline]);

    // Schedule work sessions for this deadline
    const sessions = scheduleDeadline(taskItem);
    console.log(`Scheduled ${sessions.length} sessions for: ${taskItem.title}`);

    resetFlow(setters);
  }

  // Step 3b — Project path: request milestone suggestions
  async function handleSuggestMilestones() {
    if (!parsed) return;
    setIsSuggesting(true);
    setClassifyStep(false);
    try {
      const suggestions = await suggestMilestones(parsed);
      setMilestones(suggestions.map((text, i) => ({
        id: i,
        text,
        selected: true,
      })));
    } catch {
      setMilestones([]);
    } finally {
      setIsSuggesting(false);
    }
  }

  // Step 3b — Confirm: create project Item + milestones + linked deadline
  function handleCreateProject() {
    if (!parsed) return;

    // Create project Item in tether_items
    const project = createItem({
      title: parsed.title,
      type: ITEM_TYPES.PROJECT,
      tier: null,
      dueDate: parsed.dueDate,
      parentId: null,
    });
    addItem(project);

    // Create selected milestone Items as children
    const selectedMilestones = milestones.filter(m => m.selected);
    const childIds = [];
    selectedMilestones.forEach(m => {
      const milestone = createItem({
        title: m.text,
        type: ITEM_TYPES.MILESTONE,
        tier: null,
        parentId: project.id,
      });
      addItem(milestone);
      childIds.push(milestone.id);
    });

    // Update project with childIds so estimateSessions sees the milestones
    const updatedProject = updateItem(project.id, { childIds });

    // Create deadline linked to the project
    const newDeadline = createDeadline({
      title: parsed.title,
      dueDate: parsed.dueDate,
      tag: null,
      itemId: project.id,
    });
    setDeadlines(prev => [...prev, newDeadline]);

    // Schedule work sessions using the fully assembled project Item
    const projectWithChildren = updatedProject || { ...project, childIds };
    const sessions = scheduleDeadline(projectWithChildren);
    console.log(`Scheduled ${sessions.length} sessions for: ${projectWithChildren.title}`);

    resetFlow(setters);
  }

  // Toggle done status
  function handleToggle(id) {
    setDeadlines(prev =>
      prev.map(d => (d.id === id ? { ...d, done: !d.done } : d))
    );
  }

  // Delete deadline
  function handleDelete(id) {
    setDeadlines(prev => prev.filter(d => d.id !== id));
  }

  // Active deadlines sorted by soonest date
  const activeDeadlines = deadlines
    .filter(d => !d.done)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  // Completed deadlines
  const completedDeadlines = deadlines
    .filter(d => d.done)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  const isFlowActive = isParsing || classifyStep || isSuggesting || milestones.length > 0;

  return (
    <div>
      <div className="screen-header">
        <div className="screen-title">Deadlines</div>
        <div className="screen-subtitle">coming up soonest</div>
      </div>

      <div className="screen-pad">
        {/* Notification permission banner */}
        {showNotifBanner && (
          <div className="notif-banner">
            <span className="notif-banner-icon">🔔</span>
            <span className="notif-banner-text">Deadline reminders</span>
            <button
              id="enable-notifications-btn"
              className="notif-banner-btn"
              onClick={handleEnableNotifications}
            >
              Enable
            </button>
          </div>
        )}
        {notifBannerMsg && (
          <div className="notif-banner notif-banner--feedback">
            <span className="notif-banner-text">{notifBannerMsg}</span>
          </div>
        )}

        {activeDeadlines.length === 0 && completedDeadlines.length === 0 && !isFlowActive ? (
          <div className="empty-state">
            <span className="empty-state-icon">⧗</span>
            <span className="empty-state-text">Nothing coming up.</span>
          </div>
        ) : (
          <div>
            {/* Active deadlines */}
            {activeDeadlines.map(deadline => {
              const daysLeft = computeDaysLeft(deadline.dueDate);
              return (
                <DeadlineRow
                  key={deadline.id}
                  title={deadline.title}
                  dueDate={deadline.dueDate}
                  daysLeft={daysLeft}
                  tag={deadline.tag}
                  done={deadline.done}
                  urgencyClass={getUrgencyClass(daysLeft, deadline.done)}
                  progress={deadline.progress || 0}
                  onToggle={() => handleToggle(deadline.id)}
                  onDelete={() => handleDelete(deadline.id)}
                />
              );
            })}

            {/* Completed section label */}
            {completedDeadlines.length > 0 && (
              <div className="section-label" style={{ marginTop: 'var(--space-lg)', marginBottom: 'var(--space-sm)' }}>
                Completed
              </div>
            )}

            {/* Completed deadlines */}
            {completedDeadlines.map(deadline => (
              <DeadlineRow
                key={deadline.id}
                title={deadline.title}
                dueDate={deadline.dueDate}
                daysLeft={null}
                tag={deadline.tag}
                done={deadline.done}
                urgencyClass=""
                onToggle={() => handleToggle(deadline.id)}
                onDelete={() => handleDelete(deadline.id)}
              />
            ))}
          </div>
        )}

        {/* AI parsing loading state */}
        {isParsing && (
          <div className="ai-loading">
            <span className="ai-loading-dot" />
            <span className="ai-loading-dot" />
            <span className="ai-loading-dot" />
            <span className="ai-loading-text">Reading your deadline...</span>
          </div>
        )}

        {/* Milestone suggestion loading state */}
        {isSuggesting && (
          <div className="ai-loading">
            <span className="ai-loading-dot" />
            <span className="ai-loading-dot" />
            <span className="ai-loading-dot" />
            <span className="ai-loading-text">Suggesting milestones...</span>
          </div>
        )}

        {/* Step 2 — Classify sheet */}
        {classifyStep && parsed && (
          <div className="classify-sheet">
            <div className="classify-parsed">
              <span className="classify-title">"{parsed.title}"</span>
              {parsed.dueDate && (
                <span className="classify-date">
                  due {formatDisplayDate(parsed.dueDate)}
                </span>
              )}
            </div>

            <p className="classify-question">Is this a single task or a project?</p>

            <div className="classify-options">
              <button
                className="classify-btn"
                onClick={handleCreateSingleTask}
              >
                <span className="classify-btn-title">Single task</span>
                <span className="classify-btn-sub">Just add the deadline</span>
              </button>
              <button
                className="classify-btn"
                onClick={handleSuggestMilestones}
              >
                <span className="classify-btn-title">Project with steps</span>
                <span className="classify-btn-sub">Break it into milestones</span>
              </button>
            </div>

            <button
              className="classify-cancel"
              onClick={() => resetFlow(setters)}
            >
              Cancel
            </button>
          </div>
        )}

        {/* Step 3b — Milestone confirmation sheet */}
        {milestones.length > 0 && (
          <div className="milestone-confirm-sheet">
            <p className="milestone-confirm-label">Suggested milestones</p>
            <p className="milestone-confirm-sub">Deselect any you don't want</p>

            <div className="milestone-confirm-list">
              {milestones.map(m => (
                <div key={m.id} className="milestone-confirm-row">
                  <input
                    type="checkbox"
                    checked={m.selected}
                    onChange={() => setMilestones(prev =>
                      prev.map(x => x.id === m.id ? { ...x, selected: !x.selected } : x)
                    )}
                  />
                  <span>{m.text}</span>
                </div>
              ))}
            </div>

            <div className="classify-options">
              <button
                className="sheet-submit-btn"
                onClick={handleCreateProject}
              >
                Create project + deadline
              </button>
              <button
                className="classify-cancel"
                onClick={() => {
                  setMilestones([]);
                  setClassifyStep(true);
                }}
              >
                Back
              </button>
            </div>
          </div>
        )}

        {/* Add button — hidden during active flow */}
        {!isFlowActive && (
          <AddButton label="add deadline" onClick={() => setShowInput(true)} />
        )}
      </div>

      {/* InputSheet — plain text, no tags, voice enabled */}
      <InputSheet
        open={showInput}
        onClose={() => {
          setShowInput(false);
          setNaturalInput('');
        }}
        onSubmit={handleNaturalSubmit}
        label="NEW DEADLINE"
        placeholder={`"Submit report by June 10" or "finish project before Friday..."`}
        submitLabel={isParsing ? 'Parsing...' : 'Parse'}
        showTags={false}
        showVoice={true}
      />
    </div>
  );
}
