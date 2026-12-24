import TimelineItem from './TimelineItem';
import { experience } from '../data/experienceData';

const ExperienceSection = () => (
  <section id="experience">
    <div className="container">
      <div className="section-label">Experience</div>
      <h2 className="section-title">Professional Journey</h2>
      <div className="timeline">
        {experience.map((exp) => (
          <TimelineItem
            key={`${exp.company}-${exp.role}-${exp.date_range}`}
            date={exp.date_range}
            role={exp.role}
            company={exp.company}
            description={exp.description}
            logo_url={exp.logo_url}
          />
        ))}
      </div>
    </div>
  </section>
);

export default ExperienceSection;
