import TaskCard from '../components/TaskCard.jsx';
import AddButton from '../components/AddButton.jsx';

const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

export default function Today() {
  const tasks = [
    { text: "Draft weekly project report", done: true, doneAt: "2:34 pm", tag: "project" },
    { text: "Review Heimdal milestones", done: false, tag: "project" },
    { text: "Read research paper", done: false, tag: "study" },
    { text: "Buy groceries for dinner", done: false, tag: "errand", rolledOver: true },
    { text: "Clean office desk", done: false }
  ];

  return (
    <div>
      <div className="screen-header">
        <div className="screen-title">Today</div>
        <div className="screen-subtitle">{today}</div>
      </div>

      <div className="screen-pad">
        {tasks.map((task, idx) => (
          <TaskCard key={idx} {...task} />
        ))}
        <AddButton label="add task" />
      </div>
    </div>
  );
}
