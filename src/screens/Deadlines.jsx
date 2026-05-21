import DeadlineRow from '../components/DeadlineRow.jsx';
import AddButton from '../components/AddButton.jsx';

export default function Deadlines() {
  const deadlines = [
    { title: "Submit draft paper to HAPS review team", dueDate: "May 24", daysLeft: 3, tag: "study" },
    { title: "Heimdal project client proposal deadline", dueDate: "May 27", daysLeft: 6, tag: "project" },
    { title: "Family dinner and mum's design review", dueDate: "May 30", daysLeft: 9, tag: "family" },
    { title: "Return borrowed camera to Media Lab", dueDate: "Jun 02", daysLeft: 12, tag: "media" }
  ];

  return (
    <div className="screen-pad">
      <h1 className="screen-title">Deadlines</h1>

      <div style={{ marginBottom: 'var(--space-lg)' }}>
        {deadlines.map((deadline, idx) => (
          <DeadlineRow key={idx} {...deadline} />
        ))}
      </div>

      <AddButton label="add deadline" />
    </div>
  );
}
