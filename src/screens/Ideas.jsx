import { useState, useEffect } from 'react';
import IdeaItem from '../components/IdeaItem.jsx';
import AddButton from '../components/AddButton.jsx';
import InputSheet from '../components/InputSheet.jsx';
import { getIdeas, saveIdeas } from '../data/storage.js';
import { createIdea } from '../data/models.js';
import { createItem, ITEM_TYPES, ITEM_TIERS } from '../data/itemModels.js';
import { addItem } from '../data/itemStorage.js';

export default function Ideas() {
  const [ideas, setIdeas] = useState(() => getIdeas());
  const [showInput, setShowInput] = useState(false);
  const [newIdeaId, setNewIdeaId] = useState(null);
  const [convertingIdea, setConvertingIdea] = useState(null);

  // Save to storage whenever ideas list changes
  useEffect(() => {
    if (ideas.length >= 0) {
      saveIdeas(ideas);
    }
  }, [ideas]);

  // Delete idea
  function handleDelete(id) {
    setIdeas(prev => prev.filter(idea => idea.id !== id));
  }

  // Convert idea handler
  function handleConvert(idea, type) {
    const tier = type === 'monthly' ? ITEM_TIERS.MONTH
               : type === 'weekly'  ? ITEM_TIERS.WEEK
               : null;

    const itemType = type === 'project' ? ITEM_TYPES.PROJECT : ITEM_TYPES.GOAL;

    const newItem = createItem({
      title: idea.text,
      type: itemType,
      tier,
      parentId: null,
      sourceId: idea.id,
    });

    addItem(newItem);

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
            <span className="empty-state-icon">·</span>
            <span className="empty-state-text">No ideas captured yet.</span>
          </div>
        ) : (
          ideas.map(idea => (
            <div
              key={idea.id}
              data-new={idea.id === newIdeaId ? 'true' : undefined}
              onAnimationEnd={() => { if (idea.id === newIdeaId) setNewIdeaId(null) }}
            >
              <IdeaItem
                text={idea.text}
                createdAt={idea.createdAt}
                converted={idea.converted ?? false}
                onConvert={() => setConvertingIdea(idea)}
                onDelete={() => handleDelete(idea.id)}
              />
            </div>
          ))
        )}

        <AddButton label="capture idea" onClick={() => setShowInput(true)} />

        <InputSheet
          open={showInput}
          onClose={() => setShowInput(false)}
          onSubmit={(text) => {
            const newIdea = createIdea({ text });
            setIdeas(prev => [newIdea, ...prev]);
            setNewIdeaId(newIdea.id);
          }}
          label="CAPTURE IDEA"
          placeholder="What's the spark..."
          submitLabel="Capture"
          showTags={false}
          multiline={true}
          showVoice={true}
        />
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
