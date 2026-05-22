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
    <div>
      <div className="screen-header">
        <div className="screen-title">Ideas</div>
        <div className="screen-subtitle">dump everything here</div>
      </div>

      <div className="screen-pad">
        {ideas.map((idea, idx) => (
          <IdeaItem key={idx} {...idea} />
        ))}
        <AddButton label="capture idea" />
      </div>
    </div>
  );
}
