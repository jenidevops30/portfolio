import ProjectCard from './ProjectCard';
import { projects } from '../data/portfolioData';

const publicProjects = projects.filter((project) => project.category.startsWith('Public project'));
const professionalCaseStudies = projects.filter((project) => project.category === 'Professional case study');
const learningLabs = projects.filter((project) => project.category === 'Learning lab');

const ProjectGroup = ({ eyebrow, title, description, items }) => (
  <div className="project-group">
    <div className="section-label">{eyebrow}</div>
    <h3 className="section-title">{title}</h3>
    <p className="section-intro">{description}</p>
    <div className="projects-grid">
      {items.map((project) => <ProjectCard key={project.title} {...project} />)}
    </div>
  </div>
);

const ProjectsSection = () => (
  <section id="projects" style={{ background: 'var(--surface)' }}>
    <div className="container">
      <div className="section-label">Engineering Portfolio</div>
      <h2 className="section-title">Projects &amp; Case Studies</h2>
      <p className="section-intro">
        Explore public repositories, anonymized professional work and hands-on learning labs.
        Professional case studies omit employer identifiers, proprietary configuration and confidential metrics.
      </p>
      <ProjectGroup
        eyebrow="Open source & independent work"
        title="Public Projects"
        description="Repositories you can inspect, clone and explore."
        items={publicProjects}
      />
      <ProjectGroup
        eyebrow="Production experience"
        title="Professional Case Studies"
        description="Anonymized examples of infrastructure operations and delivery work completed in professional environments."
        items={professionalCaseStudies}
      />
      <ProjectGroup
        eyebrow="Hands-on practice"
        title="Learning Labs"
        description="Practical environments used to build and validate technical skills."
        items={learningLabs}
      />
    </div>
  </section>
);

export default ProjectsSection;
