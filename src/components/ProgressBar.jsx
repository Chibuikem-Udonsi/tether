export default function ProgressBar({ value }) {
  // Ensure value is bounded between 0 and 100
  const percentage = Math.min(Math.max(value || 0, 0), 100);

  return (
    <div className="progress-bar">
      <div 
        className="progress-fill" 
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
