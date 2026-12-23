import { contact } from '../data/portfolioData';

const About = () => (
  <section id="about" className="about-section">
    <div className="container">
      <div className="section-label">A little about me</div>
      <div className="about-intro-grid">
        <h2 className="section-title">A career built on infrastructure, operations and continuous learning.</h2>
        <div>
          <p className="about-text">
            I'm an AWS Cloud &amp; DevOps Engineer with 9+ years of overall IT experience across
            networking, Linux administration, server infrastructure and cloud operations. My career
            has progressed from network engineering and infrastructure support into AWS operations,
            CI/CD automation and DevOps engineering.
          </p>
          <p className="about-text">
            My professional work includes operating AWS infrastructure, administering Linux
            application servers, supporting EC2 and RDS environments, configuring load balancing and
            Auto Scaling, and building delivery workflows with Jenkins, GitLab CI/CD and GitHub Actions.
            I have also worked with Docker and Docker Compose in client projects and supported
            Kubernetes-based client workloads.
          </p>
          <p className="about-text">
            I use hands-on labs and independent projects to deepen my skills in Kubernetes,
            Infrastructure as Code, observability, reliability engineering and system design.
            I enjoy investigating how systems behave, troubleshooting operational issues and making
            infrastructure and application delivery more consistent.
          </p>
          <div className="highlight-chips">
            <span className="chip">AWS &amp; Cloud Operations</span>
            <span className="chip">Linux &amp; Networking</span>
            <span className="chip">CI/CD Automation</span>
            <span className="chip">Infrastructure as Code</span>
          </div>
          <a href={contact.resume} download className="btn-outline about-resume">Download Resume</a>
        </div>
      </div>
      <div className="about-principles">
        <article><span>01</span><h3>Understand the system</h3><p>Start with the application, infrastructure and network dependencies.</p></article>
        <article><span>02</span><h3>Automate the repeatable</h3><p>Build dependable pipelines and infrastructure workflows.</p></article>
        <article><span>03</span><h3>Operate responsibly</h3><p>Prioritize observability, security and maintainable operations.</p></article>
      </div>
    </div>
  </section>
);

export default About;