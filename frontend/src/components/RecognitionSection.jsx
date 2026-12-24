import TimelineItem from './TimelineItem';
import { awards, certifications } from '../data/recognitionData';

const RecognitionSection = () => (
  <section id="awards">
    <div className="container">
      <div className="recognition-grid">
        <div>
          <div className="section-label">Recognition</div>
          <h2 className="section-title">Awards</h2>
          <div className="timeline">
            {awards.map((award) => (
              <TimelineItem
                key={`${award.organization}-${award.title}`}
                date={award.date}
                role={award.title}
                company={award.organization}
              />
            ))}
          </div>
        </div>
        <div>
          <div className="section-label">Expertise</div>
          <h2 className="section-title">Certifications</h2>
          <div className="timeline">
            {certifications.map((cert) => (
              <TimelineItem
                key={cert.title}
                role={cert.title}
                company={cert.issuer}
                credentialMeta={cert.exam}
                credentialId={cert.credentialId}
                credentialUrl={cert.verificationUrl}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default RecognitionSection;
