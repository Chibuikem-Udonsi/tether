import ProjectCard from '../components/ProjectCard.jsx';
import AddButton from '../components/AddButton.jsx';

export default function Projects() {
  const projects = [
    { name: "Heimdal", color: "project", nextMilestone: "Launch beta test environment" },
    { name: "HAPS", color: "study", nextMilestone: "Complete wind tunnel data analysis" },
    { name: "Kamsi app", color: "media", nextMilestone: "Integrate dashboard screens" },
    { name: "Mum's design", color: "family", nextMilestone: "Review kitchen layout designs" }
  ];

  return (
    <div className="screen-pad">
      <h1 className="screen-title">Projects</h1>

      <div style={{ marginBottom: 'var(--space-lg)' }}>
        {projects.map((project, idx) => (
          <ProjectCard key={idx} {...project} />
        ))}
      </div>

      <AddButton label="add project" />
    </div>
  );
}
