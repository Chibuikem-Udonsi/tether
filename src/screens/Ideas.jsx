import IdeaItem from '../components/IdeaItem.jsx';
import AddButton from '../components/AddButton.jsx';

export default function Ideas() {
  const ideas = [
    { text: "A decentralized task management tool for individuals with ADHD", createdAt: "May 21" },
    { text: "Smart water bottle with integrated LED tracking of sips", createdAt: "May 19" },
    { text: "Solar powered mini greenhouse for balcony plants", createdAt: "May 15" },
    { text: "Write a sci-fi short story about an AI that learns to paint", createdAt: "May 10" }
  ];

  return (
    <div className="screen-pad">
      <h1 className="screen-title">Ideas</h1>

      <div style={{ marginBottom: 'var(--space-lg)' }}>
        {ideas.map((idea, idx) => (
          <IdeaItem key={idx} {...idea} />
        ))}
      </div>

      <AddButton label="add idea" />
    </div>
  );
}
