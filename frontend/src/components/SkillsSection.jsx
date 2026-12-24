import { skillGroups } from '../data/skillGroups';

const SkillsSection = () => (
  <section id="skills">
    <div className="container">
      <div className="section-label">Tech Stack</div>
      <h2 className="section-title">Skills &amp; Expertise</h2>
      <div className="skill-groups">
        {skillGroups.map((group) => (
          <div className="skill-group" key={group.title}>
            <div className="skill-group-heading">
              <h3>{group.title}</h3>
              <span>{group.context}</span>
            </div>
            <div className="skill-pills">
              {group.skills.map((skill) => <span className="skill-pill" key={skill}>{skill}</span>)}
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default SkillsSection;
