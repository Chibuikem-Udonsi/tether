import { useState, useEffect } from 'react';
import IdeaItem from '../components/IdeaItem.jsx';
import AddButton from '../components/AddButton.jsx';
import { getIdeas, saveIdeas } from '../data/storage.js';
import { createIdea } from '../data/models.js';

export default function Ideas() {
  const [ideas, setIdeas] = useState(() => getIdeas());
  const [showInput, setShowInput] = useState(false);
  const [inputText, setInputText] = useState('');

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
    </div>
  );
}
