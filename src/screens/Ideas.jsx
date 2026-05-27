import { useState, useEffect } from 'react';
import IdeaItem from '../components/IdeaItem.jsx';
import AddButton from '../components/AddButton.jsx';
import { getIdeas, saveIdeas } from '../data/storage.js';
import { createIdea } from '../data/models.js';
import { createItem, ITEM_TYPES, ITEM_TIERS } from '../data/itemModels.js';
import { addItem } from '../data/itemStorage.js';

export default function Ideas() {
  const [ideas, setIdeas] = useState(() => getIdeas());
  const [showInput, setShowInput] = useState(false);
  const [inputText, setInputText] = useState('');
  const [convertingIdea, setConvertingIdea] = useState(null);

  // Save to storage whenever ideas list changes
  useEffect(() => {
    if (ideas.length >= 0) {
      saveIdeas(ideas);
    }
  }, [ideas]);

  // Add idea handler
  function handleAdd() {
    if (!inputText.trim()) return;
    const newIdea = createIdea({
      text: inputText.trim()
    });
    // Ideas are shown newest first — prepend to the front of the array
    setIdeas(prev => [newIdea, ...prev]);
    setInputText('');
    setShowInput(false);
  }

  // Delete idea
  function handleDelete(id) {
    setIdeas(prev => prev.filter(idea => idea.id !== id));
  }

  // Convert idea handler
  function handleConvert(idea, type) {
    const tier = type === 'monthly' ? ITEM_TIERS.MONTH
               : type === 'weekly'  ? ITEM_TIERS.WEEK
               : null; // project

    const itemType = type === 'project' ? ITEM_TYPES.PROJECT : ITEM_TYPES.GOAL;

    const newItem = createItem({
      title: idea.text,
      type: itemType,
      tier,
      parentId: null,
      sourceId: idea.id,
    });

    addItem(newItem);

    // Mark idea as converted
    setIdeas(prev =>
      prev.map(i =>
        i.id === idea.id
          ? { ...i, converted: true, convertedTo: newItem.id }
          : i
      )
    );

    setConvertingIdea(null);
  }

  return (
    <div>
      <div className="screen-header">
        <div className="screen-title">Ideas</div>
        <div className="screen-subtitle">dump everything here</div>
      </div>

      <div className="screen-pad">
        {ideas.length === 0 ? (
          <div className="empty-state">
            <p>No ideas captured yet</p>
          </div>
        ) : (
          ideas.map(idea => (
            <IdeaItem
              key={idea.id}
              text={idea.text}
              createdAt={idea.createdAt}
              converted={idea.converted ?? false}
              onConvert={() => setConvertingIdea(idea)}
              onDelete={() => handleDelete(idea.id)}
            />
          ))
        )}

        {showInput ? (
          <div className="input-row" style={{ marginTop: 'var(--space-md)' }}>
            <input
              className="text-input"
              placeholder="Your spark of genius..."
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
          <AddButton label="capture idea" onClick={() => setShowInput(true)} />
        )}
      </div>

      {convertingIdea && (
        <div className="convert-overlay" onClick={() => setConvertingIdea(null)}>
          <div className="convert-sheet" onClick={e => e.stopPropagation()}>
            <div className="convert-sheet-header">
              <span className="convert-sheet-label">Convert idea to</span>
              <p className="convert-sheet-idea">"{convertingIdea.text}"</p>
            </div>
            <div className="convert-options">
              <button
                className="convert-option-btn"
                onClick={() => handleConvert(convertingIdea, 'monthly')}
              >
                <span className="convert-option-title">Monthly Goal</span>
                <span className="convert-option-sub">Appears in Plan → month tab</span>
              </button>
              <button
                className="convert-option-btn"
                onClick={() => handleConvert(convertingIdea, 'weekly')}
              >
                <span className="convert-option-title">Weekly Goal</span>
                <span className="convert-option-sub">Appears in Plan → week tab</span>
              </button>
              <button
                className="convert-option-btn"
                onClick={() => handleConvert(convertingIdea, 'project')}
              >
                <span className="convert-option-title">Project</span>
                <span className="convert-option-sub">Appears in Projects screen</span>
              </button>
            </div>
            <button
              className="convert-cancel"
              onClick={() => setConvertingIdea(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
