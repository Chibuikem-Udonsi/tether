import TaskCard from '../components/TaskCard.jsx';
import AddButton from '../components/AddButton.jsx';

export default function Today() {
  const tasks = [
    { text: "Draft weekly project report", done: true, doneAt: "2:34 pm", tag: "project" },
    { text: "Review Heimdal milestones", done: false, tag: "project" },
    { text: "Read research paper", done: false, tag: "study" },
    { text: "Buy groceries for dinner", done: false, tag: "errand", rolledOver: true },
    { text: "Clean office desk", done: false }
  ];

  return (
    <div className="screen-pad">
      <h1 className="screen-title">Today</h1>
      
      <div style={{ marginBottom: 'var(--space-lg)' }}>
        {tasks.map((task, idx) => (
          <TaskCard key={idx} {...task} />
        ))}
      </div>

      <AddButton label="add task" />
    </div>
  );
}
