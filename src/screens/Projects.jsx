import ProjectCard from '../components/ProjectCard.jsx';
import AddButton from '../components/AddButton.jsx';

export default function Projects() {
  const projects = [
    { name: "Heimdal", color: "project", nextMilestone: "finalize CAD model" },
    { name: "HAPS", color: "study", nextMilestone: "submit form" },
    { name: "Kamsi app", color: "media", nextMilestone: "M3 backend wiring" },
    { name: "Mum's design", color: "family", nextMilestone: "get brief from her" }
  ];

  return (
    <div>
      <div className="screen-header">
        <div className="screen-title">Projects</div>
        <div className="screen-subtitle">{projects.length} active</div>
      </div>

      <div className="screen-pad">
        {projects.map((project, idx) => (
          <ProjectCard key={idx} {...project} />
        ))}
        <AddButton label="add project" />
      </div>
    </div>
  );
}