export default function IdeaItem({ text, createdAt }) {
  return (
    <div className="idea-item">
      <div className="idea-left">
        <span className="idea-dot" />
        <span className="idea-text">{text}</span>
      </div>
      {createdAt && <span className="idea-date">{createdAt}</span>}
    </div>
  );
}
