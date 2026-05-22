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
    <div>
      <div className="screen-header">
        <div className="screen-title">Deadlines</div>
        <div className="screen-subtitle">coming up soonest</div>
      </div>

      <div className="screen-pad">
        {deadlines.map((deadline, idx) => (
          <DeadlineRow key={idx} {...deadline} />
        ))}
        <AddButton label="add deadline" />
      </div>
    </div>
  );
}
